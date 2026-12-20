#!/usr/bin/env python3
"""Build a fresh deployment with public files separated from protected content."""
import argparse
import json
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
PUBLIC_PAGES = {'registrieren.html','registrieren-en.html','login-en.html','index-en.html','index.html','ueber-uns.html','rechtliches.html','impressum.html','datenschutz.html','login.html'}
# Seiten, die im Server-Paket (noch) nicht ausgeliefert werden. Zum Wiedereinschalten hier entfernen und die Verweise in den Seiten ergänzen.
HIDDEN_PAGES = {'uebungen.html','uebungen-en.html','spielwiese.html','spielwiese-en.html'}
PUBLIC_ASSETS = {'site.css','typography.css','portal.css','earth.css','earth-3d.js','language-switch.css','main-map.css','fixed-world-map.css','course-map.css','profile.css','home.css','header.css','footer.css'}

def build(output: Path):
    output = output.resolve()
    if output.exists():
        raise SystemExit('Choose a new, empty output path; existing directories are never overwritten.')
    pages = sorted(p for p in ROOT.glob('*.html') if p.name not in HIDDEN_PAGES)
    if not (ROOT/'plattform.html').is_file():
        raise SystemExit('plattform.html is required')
    public = output/'public'
    private = output/'private'
    public.mkdir(parents=True)
    (private/'pages').mkdir(parents=True)
    for page in pages:
        shutil.copy2(page, private/'pages'/page.name)
    protected_assets = []
    for source in sorted((ROOT/'assets').rglob('*')):
        if not source.is_file():
            continue
        relative = source.relative_to(ROOT/'assets')
        static = str(relative) in PUBLIC_ASSETS or relative.parts[0] in {'fonts','vendor'} or (str(relative).startswith('images/earth-') or str(relative) in {'images/world-network.webp','images/world-network-soft.webp','images/calvyn-logo.png','images/calvyn-logo-frei.png'})
        target = (public if static else private)/'assets'/relative
        target.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(source,target)
        if not static:
            protected_assets.append('assets/'+relative.as_posix())
    shutil.copy2(ROOT/'server/index.php',public/'index.php')
    shutil.copy2(ROOT/'server/auth.php',private/'auth.php')
    shutil.copy2(ROOT/'server/create-user.php',private/'create-user.php')
    shutil.copy2(ROOT/'server/profile.php',private/'profile.php')
    manifest = {'public':sorted(PUBLIC_PAGES),'protected':sorted(p.name for p in pages if p.name not in PUBLIC_PAGES),'protected_assets':protected_assets}
    encoded = json.dumps(manifest,ensure_ascii=True).replace('\\','\\\\').replace("'","\\'")
    (private/'manifest.php').write_text("<?php\nreturn json_decode('"+encoded+"',true,512,JSON_THROW_ON_ERROR);\n")
    (public/'.htaccess').write_text('Options -Indexes\nDirectoryIndex index.php\nRewriteEngine On\nRewriteCond %{REQUEST_FILENAME} !-f\nRewriteCond %{REQUEST_FILENAME} !-d\nRewriteRule ^ index.php [QSA,L]\n')
    shutil.copy2(ROOT/'SERVER-LOGIN.md',output/'SERVER-LOGIN.md')
    print('Server package prepared. Only the public/ directory is a web root.')

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--output',type=Path,required=True)
    build(parser.parse_args().output)
