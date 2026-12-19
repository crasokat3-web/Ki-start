#!/usr/bin/env python3
"""Generate English overview pages from the German source and reviewed translations."""
from html.parser import HTMLParser
from html import escape
from pathlib import Path
import json
ROOT = Path(__file__).resolve().parents[1]
translations = json.loads((ROOT/'assets/page-translations.json').read_text())
class Translate(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.source = source
        self.lines = source.splitlines(keepends=True)
        self.edits = []
        self.ignored = 0
    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style'): self.ignored += 1
    def handle_endtag(self, tag):
        if tag in ('script', 'style'): self.ignored -= 1
    def handle_data(self, text):
        key = text.strip()
        if not self.ignored and key in translations:
            line, column = self.getpos()
            start = sum(map(len, self.lines[:line-1])) + column
            self.edits.append((start, self.source.find("<", start), text.replace(key, escape(translations[key]))))
    def result(self):
        self.feed(self.source)
        result = self.source
        for start,end,text in reversed(self.edits): result = result[:start]+text+result[end:]
        return result
BILINGUAL_PAGES = ('index','plattform','login','lernpfad','wissenstests','abschlussprojekt')

# Preserve canonical IDs, answer indices and chapter links in both languages.
source_tests = json.loads((ROOT/'assets/knowledge-data.js').read_text().split('=',1)[1].strip().rstrip(';'))
translated_tests = json.loads((ROOT/'assets/knowledge-translations.en.json').read_text())
if len(source_tests) != len(translated_tests): raise ValueError('Test translation count mismatch')
for original, translated in zip(source_tests, translated_tests):
    translated['id'] = original['id']
    if len(original['questions']) != len(translated['questions']): raise ValueError('Question translation count mismatch')
    for question, local in zip(original['questions'], translated['questions']):
        if len(question['options']) != len(local['options']): raise ValueError('Option translation count mismatch')
        local.update(answer=question['answer'], chapter=question['chapter'])
(ROOT/'assets/knowledge-data-en.js').write_text('"use strict";\nwindow.KI_START_KNOWLEDGE_TESTS='+json.dumps(translated_tests,ensure_ascii=False,indent=2)+';\n')

for name in BILINGUAL_PAGES:
    source = (ROOT/(name+'.html')).read_text()
    result = Translate(source).result().replace('lang="de" data-theme','lang="en" data-theme')
    for de,en in {'Deutsch':'German','Englisch':'English','Sprachauswahl':'Language selection','Hauptnavigation':'Main navigation','Fußnavigation':'Footer navigation','KI START Startseite':'KI START home','Schematische Weltkugel als Ersatzdarstellung':'Schematic globe fallback'}.items():
        result = result.replace('aria-label="'+de+'"','aria-label="'+en+'"')
    result = result.replace('hreflang="de" aria-current="page"','hreflang="de"').replace('lang="en" hreflang="en"','lang="en" hreflang="en" aria-current="page"')
    # Preserve the selected language between the two overview pages only.
    for page in BILINGUAL_PAGES:
        result = result.replace('href="'+page+'.html"', 'href="'+page+'-en.html"')
    # Restore the German language link and alternate metadata.
    result = result.replace('href="'+name+'-en.html" lang="de"','href="'+name+'.html" lang="de"')
    result = result.replace('hreflang="de" href="'+name+'-en.html"','hreflang="de" href="'+name+'.html"')
    result = result.replace('<main id="inhalt">','<main id="inhalt"><p class="language-note" lang="en">English is available for the main page, login, learning home, learning path, knowledge tests and final project. Other lessons, exercises, the playground interface and legal pages are currently in German.</p>')
    result = result.replace('placeholder="Nach Freischaltung verfügbar"','placeholder="Available once access is enabled"').replace('placeholder="Noch nicht verfügbar"','placeholder="Not available yet"')
    if name == "wissenstests":
        result = result.replace('src="assets/knowledge-data.js"','src="assets/knowledge-data-en.js"')
    if name == "abschlussprojekt":
        result = result.replace("spielwiese.html?projekt=vereins-infotag", "spielwiese.html?projekt=vereins-infotag&amp;sprache=en")
    import re
    result = re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="Learn how to use AI with KI START: learning chapters, prompt templates and practical exercises. English overview; course content currently in German.">',result)
    if name == "abschlussprojekt":
        result = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Plan a fictional club information day: practise clear AI instructions, check facts and download your English project worksheet.">', result)
    # Foreign-language chapter links stay honest about the untranslated source.
    result = re.sub(r'<a([^>]*href="(?:einstieg|ki-grundlagen|ki-tools|ki-alltag|ki-chancen)\.html[^"]*"[^>]*)>', r'<a lang="de"\1>', result)
    (ROOT/(name+'-en.html')).write_text(result)
