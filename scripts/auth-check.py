#!/usr/bin/env python3
"""Exercise the actual PHP router and SQLite sessions in a throwaway deployment."""
import http.cookiejar
import os
from pathlib import Path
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

with tempfile.TemporaryDirectory(prefix='ki-start-auth-') as temporary:
    temporary=Path(temporary)
    bundle=temporary/'bundle'
    subprocess.run(['python3',str(ROOT/'scripts/build-server.py'),'--output',str(bundle)],check=True)
    assert not list((bundle/'public').glob('*.html'))
    assert not (bundle/'public/assets/templates.js').exists()
    assert (bundle/'private/assets/templates.js').is_file()
    env=os.environ.copy()
    env.update(KI_START_AUTH_SECRET=secrets.token_hex(32),KI_START_DATA_DIR=str(temporary/'data'),KI_START_DEV_HTTP='1')
    password=secrets.token_urlsafe(24)
    subprocess.run(['php',str(bundle/'private/create-user.php'),'learner@example.test'],input=password+'\n',text=True,env=env,check=True)
    db=sqlite3.connect(temporary/'data/users.sqlite')
    saved=db.execute('SELECT password_hash FROM users').fetchone()[0]
    assert password not in saved and saved.startswith('$')
    with socket.socket() as sock:
        sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
    log=open(temporary/'php.log','w+')
    process=subprocess.Popen(['php','-S',f'127.0.0.1:{port}','-t',str(bundle/'public'),str(bundle/'public/index.php')],env=env,stdout=log,stderr=log)
    jar=http.cookiejar.CookieJar()
    client=urllib.request.build_opener(NoRedirect(),urllib.request.HTTPCookieProcessor(jar))
    base=f'http://127.0.0.1:{port}'
    def request(path,data=None):
        payload=urllib.parse.urlencode(data).encode() if data is not None else None
        try: response=client.open(base+path,payload,timeout=10)
        except urllib.error.HTTPError as error: response=error
        return response.status,response.headers,response.read().decode('utf-8',errors='replace')
    def csrf(html):
        token=re.search(r'name="csrf" value="([a-f0-9]{64})"',html)
        assert token,'Expected a server-side CSRF token'
        return token.group(1)
    try:
        for attempt in range(60):
            try:
                if request('/')[0]==200: break
            except OSError: pass
            time.sleep(.1)
        else: raise AssertionError('PHP server did not start')
        status,headers,html=request('/plattform.html')
        assert status==303 and headers['Location']=='/login.html' and 'Dein Wissen' not in html
        assert request('/assets/templates.js')[0]==401
        assert request('/wissenstests.html')[0]==303 and request('/abschlussprojekt.html')[0]==303
        assert request('/lernpfad-en.html')[0]==303 and request('/wissenstests-en.html')[1]['Location']=='/login-en.html'
        assert request('/abschlussprojekt-en.html')[0]==303 and request('/abschlussprojekt-en.html')[1]['Location']=='/login-en.html'
        assert request('/ki-grundlagen-en.html')[0]==303 and request('/ki-grundlagen-en.html')[1]['Location']=='/login-en.html'
        assert request('/spielwiese-en.html')[0]==404 and request('/uebungen.html')[0]==404
        for asset in ['templates-en.js','lesson-prompts-en.js','exercise-checks-en.js','playground-content.en.json','playground-ui.en.json','playground-analysis.js','playground-i18n.js']:
            assert request('/assets/'+asset)[0]==401
        assert request('/assets/knowledge-data-en.js')[0]==401
        assert request('/assets/knowledge-data.js')[0]==401 and request('/assets/project-prompt.js')[0]==401
        assert request('/private/pages/ki-grundlagen.html')[0]==404
        assert request('/private/users.sqlite')[0]==404
        assert request('/index.html')[0]==200
        status,headers,html=request('/login-en.html')
        assert status==200 and 'Sign in to Calvyn' in html and 'name="ui_lang" value="en"' in html
        assert '<fieldset disabled>' not in html and 'action="/login"' in html
        assert request('/plattform-en.html')[0]==303 and request('/plattform-en.html')[1]['Location']=='/login-en.html'
        status,headers,html=request('/index-en.html')
        assert status==200 and 'login-en.html' in html and 'View public preview' not in html

        status,headers,html=request('/login.html')
        assert status==200 and 'action="/login"' in html and '<fieldset disabled>' not in html
        token=csrf(html)
        cookie=next(iter(jar))
        attributes={key.lower():value for key,value in cookie._rest.items()}
        assert 'httponly' in attributes and attributes.get('samesite')=='Lax'
        old_session=cookie.value
        assert request('/login',{'email':'learner@example.test','password':password})[0]==403
        status,headers,html=request('/login',{'csrf':token,'email':'learner@example.test','password':'not-the-password'})
        assert status==200 and 'nicht korrekt' in html
        status,headers,html=request('/login',{'csrf':token,'email':'learner@example.test','password':password})
        assert status==303 and headers['Location']=='/plattform.html'
        assert next(iter(jar)).value!=old_session,'Session ID must rotate at login'
        status,headers,html=request('/plattform.html')
        assert status==200 and 'Abmelden' in html and 'Dein Wissen' in html
        assert 'no-store' in headers['Cache-Control']
        logout_token=csrf(html)
        assert request('/ki-grundlagen.html')[0]==200
        assert request('/wissenstests.html')[0]==200 and request('/abschlussprojekt.html')[0]==200
        assert request('/assets/knowledge-data.js')[0]==200 and request('/assets/project-prompt.js')[0]==200
        assert request('/assets/templates.js')[0]==200
        assert request('/logout',{'csrf':'0'*64})[0]==403
        assert request('/plattform.html')[0]==200
        status,headers,html=request('/logout',{'csrf':logout_token})
        assert status==303 and headers['Location']=='/login.html'
        assert request('/plattform.html')[0]==303 and request('/assets/templates.js')[0]==401
        token_en=csrf(request('/login-en.html')[2])
        status,headers,html=request('/login',{'csrf':token_en,'ui_lang':'en','email':'learner@example.test','password':'wrong-password'})
        assert status==200 and 'The email address or password is incorrect.' in html and 'lang="en"' in html
        token_en=csrf(html)
        status,headers,html=request('/login',{'csrf':token_en,'ui_lang':'en','email':'learner@example.test','password':password})
        assert status==303 and headers['Location']=='/plattform-en.html'
        status,headers,html=request('/plattform-en.html')
        assert status==200 and 'Your learning area' in html and 'Sign out' in html
        assert request('/wissenstests-en.html')[0]==200 and request('/lernpfad-en.html')[0]==200
        assert request('/assets/knowledge-data-en.js')[0]==200
        status,headers,html=request('/logout',{'csrf':csrf(html),'ui_lang':'en'})
        assert status==303 and headers['Location']=='/login-en.html'
        token=csrf(request('/login.html')[2])
        for attempt in range(8):
            assert request('/login',{'csrf':token,'email':'rate@example.test','password':'wrong-password'})[0]==200
        assert request('/login',{'csrf':token,'email':'rate@example.test','password':'wrong-password'})[0]==429
        db.execute('DELETE FROM limits');db.commit()
        assert request('/login',{'csrf':token,'email':'learner@example.test','password':password})[0]==303
        db.execute('UPDATE users SET active=0');db.commit()
        assert request('/plattform.html')[0]==303,'Revoked accounts must lose access'
        print('Passed: deployment separation, password hashes, real login/logout, CSRF, session rotation, protected assets, limits and account revocation.')
    finally:
        process.terminate();process.wait(timeout=10);db.close();log.close()


subprocess.run(["python3", str(ROOT/"scripts/registration-check.py")], check=True)
