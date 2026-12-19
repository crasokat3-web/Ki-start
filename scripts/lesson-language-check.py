#!/usr/bin/env python3
"""Check complete introductory lesson translations and their canonical exercise links."""
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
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
de = Page((ROOT/'einstieg.html').read_text())
en_source = (ROOT/'einstieg-en.html').read_text()
en = Page(en_source)
# Catch omissions, including mixed paragraphs, rather than looking for a few German words.
for text in de.text:
    assert text in translations or text in ('DE', 'EN'), f'Missing translation: {text}'
    assert translations.get(text, text) in en.text, f'Missing English text: {text}'
for tag, attrs in de.tags:
    if 'alt' in attrs:
        assert translations[attrs['alt']] in [a.get('alt') for _, a in en.tags]
assert dict(en.tags[0][1])['lang'] == 'en'
assert '<h2 id="uebungsueberschrift">Five practical exercises</h2>' in en_source
for css in ('course-map.css', 'fixed-world-map.css', 'language-switch.css'):
    assert any(css in a.get('href', '') for _, a in en.tags)
for cls, count in [('course-lesson', 6), ('course-exercise', 5), ('course-solution', 5), ('course-diagram', 1)]:
    assert sum(a.get('class') == cls for _, a in en.tags) == count
assert [a['id'] for _, a in de.tags if 'id' in a] == [a['id'] for _, a in en.tags if 'id' in a]
for label in ('Breadcrumb navigation', 'Learning areas', 'Contents of this learning area'):
    assert any(a.get('aria-label') == label for _, a in en.tags)
for language, target in [('de', 'einstieg.html'), ('en', 'einstieg-en.html')]:
    assert any(tag == 'a' and a.get('lang') == language and a.get('href') == target for tag, a in en.tags)

prompts = assignment('assets/lesson-prompts-en.js')
checks = assignment('assets/exercise-checks-en.js')
for i in range(1, 6):
    key = f'einstieg-{i}'
    assert prompts[key]['prompt'] in en.text, f'Displayed and transferred instructions differ: {key}'
    assert checks[key]['criterion'] in en.text, f'Displayed and playground criteria differ: {key}'
    assert checks[key]['source'] == f'einstieg-en.html#uebung-{i}'
    assert any(a.get('href') == f'spielwiese-en.html?lektion={key}' for _, a in en.tags)
for page in ('lernpfad', 'plattform', 'uebungen', 'wissenstests', 'abschlussprojekt'):
    parsed = Page((ROOT/f'{page}-en.html').read_text())
    introductory_links = [a for tag, a in parsed.tags if tag == 'a' and a.get('href', '').startswith('einstieg')]
    assert introductory_links, f'Introduction not reachable from {page}'
    assert all(a['href'].startswith('einstieg-en.html') and a.get('lang') != 'de' for a in introductory_links)
    assert all('(German)' not in text for text in re.findall(r'<a[^>]*href="einstieg-en\.html[^"]*"[^>]*>(.*?)</a>', (ROOT/f'{page}-en.html').read_text(), re.S))
for test in assignment('assets/knowledge-data-en.js'):
    for question in test['questions']:
        if test['id'] == 'einstieg':
            assert question['chapter'].startswith('einstieg-en.html#kapitel-')
# A generated page must stay reproducible from its source and reviewed catalogue.
files = list(ROOT.glob('*-en.html')) + [ROOT/'assets/knowledge-data-en.js', ROOT/'assets/exercise-checks-en.js']
before = {f: f.read_bytes() for f in files}
subprocess.run(['python3', str(ROOT/'scripts/build-language-pages.py')], check=True)
assert all(f.read_bytes() == data for f, data in before.items()), 'Generated content is stale'
with tempfile.TemporaryDirectory(prefix='ki-start-lesson-language-') as temporary:
    package = Path(temporary)/'bundle'
    subprocess.run(['python3', str(ROOT/'scripts/build-server.py'), '--output', str(package)], check=True)
    assert (package/'private/pages/einstieg-en.html').read_bytes() == (ROOT/'einstieg-en.html').read_bytes()
    assert not (package/'public/einstieg-en.html').exists()
    assert (package/'private/assets/lesson-translations.en.json').is_file()
    assert not (package/'public/assets/lesson-translations.en.json').exists()
    assert 'einstieg-en.html' in (package/'private/manifest.php').read_text()
print('Passed: six complete English chapters, five exercises and solutions, alt/ARIA text, canonical prompts and criteria, English chapter links, reproducible generation and private hosting placement.')
