#!/usr/bin/env python3
"""Check complete lesson translations, accessibility text and canonical exercise links."""
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
LESSONS = ('einstieg', 'ki-grundlagen', 'ki-tools', 'ki-alltag', 'ki-chancen')
class Page(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.text = []
        self.tags = []
        self.feed(source)
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))
    def handle_data(self, text):
        if text.strip():
            self.text.append(text.strip())

def assignment(file):
    return json.JSONDecoder().raw_decode((ROOT/file).read_text().split('=', 1)[1].lstrip())[0]

translations = json.loads((ROOT/'assets/page-translations.json').read_text())
translations.update(json.loads((ROOT/'assets/lesson-translations.en.json').read_text()))
labels = {'Deutsch':'German', 'Englisch':'English', 'Sprachauswahl':'Language selection',
          'Calvyn Startseite':'Calvyn home', 'Hauptnavigation':'Main navigation',
          'Brotkrumennavigation':'Breadcrumb navigation', 'Lernbereiche':'Learning areas',
          'Inhalt dieses Lernbereichs':'Contents of this learning area', 'Fußnavigation':'Footer navigation'}
prompts = assignment('assets/lesson-prompts-en.js')
checks = assignment('assets/exercise-checks-en.js')
for name in LESSONS:
    de = Page((ROOT/f'{name}.html').read_text())
    en_source = (ROOT/f'{name}-en.html').read_text()
    en = Page(en_source)
    # Detect omitted paragraphs and fragments, including mixed-content paragraphs.
    for text in de.text:
        assert text in translations or text in ('DE', 'EN'), f'Missing translation in {name}: {text}'
        assert translations.get(text, text) in en.text, f'Missing English text in {name}: {text}'
    for tag, attrs in de.tags:
        for attribute in ('alt', 'aria-label', 'title'):
            if attribute in attrs:
                value = attrs[attribute]
                target = labels.get(value, translations.get(value, value))
                assert target in [a.get(attribute) for _, a in en.tags], (name, attribute, value)
    assert en.tags[0][1]['lang'] == 'en'
    assert '<h2 id="uebungsueberschrift">Five practical exercises</h2>' in en_source
    for css in ('course-map.css', 'fixed-world-map.css', 'language-switch.css'):
        assert any(css in a.get('href', '') for _, a in en.tags)
    for cls, count in [('course-lesson', 6), ('course-exercise', 5), ('course-solution', 5), ('course-diagram', 1)]:
        assert sum(a.get('class') == cls for _, a in en.tags) == count, (name, cls)
    assert [a['id'] for _, a in de.tags if 'id' in a] == [a['id'] for _, a in en.tags if 'id' in a]
    for language, target in [('de', f'{name}.html'), ('en', f'{name}-en.html')]:
        assert any(tag == 'a' and a.get('lang') == language and a.get('href') == target for tag, a in en.tags)
    for i in range(1, 6):
        key = f'{name}-{i}'
        assert prompts[key]['prompt'] in en.text, f'Displayed and transferred instructions differ: {key}'
        assert checks[key]['criterion'] in en.text, f'Displayed and playground criteria differ: {key}'
        assert checks[key]['source'] == f'{name}-en.html#uebung-{i}'
        assert not any('spielwiese' in a.get('href', '') for _, a in en.tags), f'Hidden playground linked in {key}'
    for lesson in LESSONS:
        assert any(a.get('href') == f'{lesson}-en.html' for _, a in en.tags), (name, lesson)
for page in ('lernpfad', 'plattform', 'wissenstests', 'abschlussprojekt'):
    source = (ROOT/f'{page}-en.html').read_text()
    parsed = Page(source)
    links = [a for tag, a in parsed.tags if tag == 'a' and any(a.get('href', '').startswith(name) for name in LESSONS)]
    assert links, f'Lessons not reachable from {page}'
    assert all(any(a['href'].startswith(f'{name}-en.html') for name in LESSONS) and a.get('lang') != 'de' for a in links)
    assert all('(German)' not in text for text in re.findall(r'<a[^>]*href="(?:einstieg|ki-[a-z]+)-en\.html[^"]*"[^>]*>(.*?)</a>', source, re.S))
for test in assignment('assets/knowledge-data-en.js'):
    for question in test['questions']:
        assert question['chapter'].startswith(f"{test['id']}-en.html#kapitel-")
# Confirm generation is deterministic and all finished pages are up to date.
files = list(ROOT.glob('*-en.html')) + [ROOT/'assets/knowledge-data-en.js', ROOT/'assets/exercise-checks-en.js']
before = {f: f.read_bytes() for f in files}
subprocess.run(['python3', str(ROOT/'scripts/build-language-pages.py')], check=True)
assert all(f.read_bytes() == data for f, data in before.items()), 'Generated content is stale'
with tempfile.TemporaryDirectory(prefix='ki-start-lesson-language-') as temporary:
    package = Path(temporary)/'bundle'
    subprocess.run(['python3', str(ROOT/'scripts/build-server.py'), '--output', str(package)], check=True)
    for name in LESSONS:
        assert (package/f'private/pages/{name}-en.html').read_bytes() == (ROOT/f'{name}-en.html').read_bytes()
        assert not (package/f'public/{name}-en.html').exists()
        assert f'{name}-en.html' in (package/'private/manifest.php').read_text()
    assert (package/'private/assets/lesson-translations.en.json').is_file()
    assert not (package/'public/assets/lesson-translations.en.json').exists()
print('Passed: 30 complete English chapters, 25 exercises and solutions, alt/ARIA text, canonical prompts and criteria, English chapter links, reproducible generation and private hosting placement.')
