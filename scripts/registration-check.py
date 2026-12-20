#!/usr/bin/env python3
"""Registration and login against an isolated real PHP/SQLite deployment."""
from pathlib import Path
import http.cookiejar
import os
import re
import secrets
import socket
import sqlite3
import subprocess
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT=Path(__file__).resolve().parents[1]
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None

with tempfile.TemporaryDirectory(prefix='ki-start-registration-') as temporary:
    temporary=Path(temporary);bundle=temporary/'bundle';data=temporary/'data';data.mkdir()
    subprocess.run(['python3',str(ROOT/'scripts/build-server.py'),'--output',str(bundle)],check=True)
    # Seed the old schema and confirm that the migration preserves existing users.
    db=sqlite3.connect(data/'users.sqlite')
    db.execute('CREATE TABLE users (id INTEGER PRIMARY KEY,email TEXT NOT NULL UNIQUE,password_hash TEXT NOT NULL,active INTEGER NOT NULL DEFAULT 1)')
    db.execute('INSERT INTO users(email,password_hash) VALUES (?,?)',('legacy@example.test','legacy-marker'));db.commit()
    env=os.environ.copy();env.update(KI_START_AUTH_SECRET=secrets.token_hex(32),KI_START_DATA_DIR=str(data),KI_START_DEV_HTTP='1')
    env.pop('KI_START_REGISTRATION_ENABLED',None)
    log=open(temporary/'php.log','w+');process=None
    with socket.socket() as sock:
        sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
    base=f'http://127.0.0.1:{port}';jar=http.cookiejar.CookieJar()
    client=urllib.request.build_opener(NoRedirect(),urllib.request.HTTPCookieProcessor(jar))
    def request(path,payload=None):
        encoded=urllib.parse.urlencode(payload).encode() if payload is not None else None
        try:r=client.open(base+path,encoded,timeout=10)
        except urllib.error.HTTPError as error:r=error
        return r.status,r.headers,r.read().decode('utf-8',errors='replace')
    def start(enabled=False):
        global process
        if enabled:env['KI_START_REGISTRATION_ENABLED']='1'
        process=subprocess.Popen(['php','-S',f'127.0.0.1:{port}','-t',str(bundle/'public'),str(bundle/'public/index.php')],env=env,stdout=log,stderr=log)
        for attempt in range(60):
            try:
                if request('/registrieren.html')[0]==200:return
            except OSError:pass
            time.sleep(.1)
        raise AssertionError('PHP did not start')
    def csrf(html):
        m=re.search(r'name="csrf" value="([a-f0-9]{64})"',html);assert m,'CSRF missing';return m[1]
    def reset_limits():db.execute('DELETE FROM limits');db.commit()
    def submission(**changes):
        result={'csrf':csrf(request('/registrieren.html')[2]),'name':'Test Learner','email':'new@example.test','password':password,'password_confirm':password}
        result.update(changes);return result
    password=secrets.token_urlsafe(24)
    try:
        start()
        for path in ['/registrieren.html','/registrieren-en.html']:
            status,headers,html=request(path);assert status==200 and '<fieldset disabled>' in html and 'action="/register"' not in html
        assert request('/register',{})[0]==503
        assert db.execute('SELECT password_hash FROM users WHERE email=?',('legacy@example.test',)).fetchone()[0]=='legacy-marker'
        assert {'display_name','created_at'} <= {r[1] for r in db.execute('PRAGMA table_info(users)')}
        process.terminate();process.wait(timeout=10);start(True)
        for path in ['/registrieren.html','/registrieren-en.html']:
            status,headers,html=request(path);assert status==200 and 'action="/register"' in html and '<fieldset disabled>' not in html
            assert 'no-store' in headers['Cache-Control']
            assert all('name="'+name+'"' in html for name in ['name','email','password','password_confirm','csrf'])
        assert request('/register',{'name':'Test','email':'csrf@example.test','password':password,'password_confirm':password})[0]==403
        invalid=[{'name':''},{'name':'a'*101},{'email':'invalid'},{'password':'short','password_confirm':'short'}, {'password_confirm':'different'}, {'password':'ä'*40,'password_confirm':'ä'*40}, {'password':'a'*12+'\x00','password_confirm':'a'*12+'\x00'}, {'name':'bad\nname'}, {'email[]':'array','email':''}]
        for changes in invalid:
            reset_limits();status,headers,html=request('/register',submission(**changes));assert status==422,(changes,status)
            assert password not in html,'Never echo passwords'
            assert db.execute('SELECT count(*) FROM users').fetchone()[0]==1
        reset_limits();status,headers,html=request('/register',submission(name='<script>test</script>',password_confirm='wrong'))
        assert status==422 and '&lt;script&gt;' in html and '<script>test</script>' not in html
        reset_limits()
        status,headers,html=request('/register',submission(name='  Test Learner  ',email='  NEW@EXAMPLE.TEST  '))
        assert status==303 and headers['Location']=='/login.html'
        assert request('/plattform.html')[0]==303,'Registration does not bypass login'
        status,headers,html=request('/login.html');assert 'Dein Konto wurde angelegt' in html
        assert 'Dein Konto wurde angelegt' not in request('/login.html')[2],'Success notice is shown once'
        user=db.execute('SELECT display_name,email,password_hash,created_at FROM users WHERE email=?',('new@example.test',)).fetchone()
        assert user[0]=='Test Learner' and user[1]=='new@example.test' and user[2]!=password and user[3]>0
        assert password.encode() not in (data/'users.sqlite').read_bytes()
        reset_limits();before=user[2]
        status,headers,html=request('/register',submission(password=secrets.token_urlsafe(24)))
        # Mismatched confirmation is rejected before any account update.
        assert status==422
        status,headers,html=request('/register',submission())
        assert status==422 and 'nicht angelegt' in html
        assert db.execute('SELECT password_hash FROM users WHERE email=?',('new@example.test',)).fetchone()[0]==before
        token=csrf(request('/login.html')[2]);status,headers,html=request('/login',{'csrf':token,'email':'new@example.test','password':password})
        assert status==303 and headers['Location']=='/plattform.html'
        for path in ['/lernpfad.html','/bibliothek.html']:
            assert request(path)[0]==200
        for path in ['/uebungen.html','/spielwiese.html','/spielwiese-en.html','/uebungen-en.html']:
            assert request(path)[0]==404,path
        for page in ROOT.glob('*.html'):
            if page.name not in ['login.html','login-en.html','registrieren.html','registrieren-en.html'] and not page.name.startswith(('uebungen','spielwiese')):
                assert request('/'+page.name)[0]==200,page.name
        assert request('/registrieren.html')[0]==303
        assert request('/logout',{'csrf':csrf(request('/plattform.html')[2])})[0]==303
        reset_limits()
        payload=submission(email='second@example.test',ui_lang='en',password_confirm='wrong')
        status,headers,html=request('/register',payload);assert status==422 and 'Passwords must match' in html and 'lang="en"' in html
        reset_limits();payload=submission(email='second@example.test',ui_lang='en')
        assert request('/register',payload)[1]['Location']=='/login-en.html'
        html=request('/login-en.html')[2];assert 'Your account has been created' in html
        assert request('/login',{'csrf':csrf(html),'ui_lang':'en','email':'second@example.test','password':password})[1]['Location']=='/plattform-en.html'
        assert request('/logout',{'csrf':csrf(request('/plattform-en.html')[2]),'ui_lang':'en'})[0]==303
        reset_limits()
        for i in range(5):assert request('/register',submission(email=f'rate{i}@example.test',password_confirm='wrong'))[0]==422
        assert request('/register',submission(email='rate-new@example.test'))[0]==429
        reset_limits()
        for i in range(3):assert request('/register',submission(email='rate-same@example.test',password_confirm='wrong'))[0]==422
        assert request('/register',submission(email='rate-same@example.test',ui_lang='en'))[0]==429
        assert request('/register')[0]==404
        assert request('/register',{'anything':'x'*9000})[0]==413
        assert request('/private/users.sqlite')[0]==404
        print('Passed: registration disabled by default, legacy migration, DE/EN forms, validation, escaped names, CSRF, password hashing, duplicate protection, rate limits and registration → login → protected content → logout.')
    finally:
        if process:process.terminate();process.wait(timeout=10)
        db.close();log.close()
