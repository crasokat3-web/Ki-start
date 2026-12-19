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
BILINGUAL_PAGES = ('index','plattform','login','lernpfad','wissenstests','abschlussprojekt','spielwiese','registrieren','uebungen')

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
    for de,en in {'Deutsch':'German','Englisch':'English','Sprachauswahl':'Language selection','Hauptnavigation':'Main navigation','Fußnavigation':'Footer navigation','KI START Startseite':'KI START home','Schematische Weltkugel als Ersatzdarstellung':'Schematic globe fallback','Registrierungsformular (Vorschau)':'Registration form (preview)'}.items():
        result = result.replace('aria-label="'+de+'"','aria-label="'+en+'"')
    result = result.replace('hreflang="de" aria-current="page"','hreflang="de"').replace('lang="en" hreflang="en"','lang="en" hreflang="en" aria-current="page"')
    # Preserve language between all available translated pages.
    for page in BILINGUAL_PAGES:
        result = result.replace('href="'+page+'.html"', 'href="'+page+'-en.html"')
    # Restore the German language link and alternate metadata.
    result = result.replace('href="'+name+'-en.html" lang="de"','href="'+name+'.html" lang="de"')
    result = result.replace('hreflang="de" href="'+name+'-en.html"','hreflang="de" href="'+name+'.html"')
    result = result.replace('<main id="inhalt">','<main id="inhalt"><p class="language-note" lang="en">English is available for the main page, login, registration, learning home, learning path, knowledge tests, final project, playground and exercise overview. The full lessons, library pages and legal pages are currently in German.</p>')
    result = result.replace('placeholder="Nach Freischaltung verfügbar"','placeholder="Available once access is enabled"').replace('placeholder="Noch nicht verfügbar"','placeholder="Not available yet"')
    if name == "uebungen":
        result = result.replace("spielwiese.html?vorlage=", "spielwiese-en.html?vorlage=")
        result = result.replace('src="assets/templates.js"', 'src="assets/templates-en.js"')
    if name == "wissenstests":
        result = result.replace('src="assets/knowledge-data.js"','src="assets/knowledge-data-en.js"')
    if name == "abschlussprojekt":
        result = result.replace("spielwiese.html?projekt=vereins-infotag", "spielwiese-en.html?projekt=vereins-infotag")
    if name == "spielwiese":
        for de,en in {"Beschreibe deine Aufgabe oder übernimm eine Vorlage.":"Describe your task or choose a template.","Begründe deine Einschätzung mit mindestens einer konkreten Textstelle.":"Justify your assessment with at least one specific passage."}.items():
            result = result.replace('placeholder="'+de+'"','placeholder="'+en+'"')
        for asset in ("templates", "lesson-prompts", "exercise-checks"):
            result = result.replace('src="assets/'+asset+'.js"','src="assets/'+asset+'-en.js"')
        result = result.replace('<script src="assets/app.js"', '<script src="assets/playground-i18n.js" defer></script><script src="assets/playground-analysis.js" defer></script><script src="assets/app.js"')
    import re
    result = re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="Learn how to use AI with KI START: learning chapters, prompt templates and practical exercises. English overview; course content currently in German.">',result)
    if name == "abschlussprojekt":
        result = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Plan a fictional club information day: practise clear AI instructions, check facts and download your English project worksheet.">', result)
    if name == "spielwiese":
        result = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Practise English AI prompts with 80 templates, local feedback, 25 exercise self-checks and a result comparison.">', result)
    # Foreign-language chapter links stay honest about the untranslated source.
    result = re.sub(r'<a([^>]*href="(?:einstieg|ki-grundlagen|ki-tools|ki-alltag|ki-chancen)\.html[^"]*"[^>]*)>', r'<a lang="de"\1>', result)
    (ROOT/(name+'-en.html')).write_text(result)

# Keep canonical identifiers and original German source links aligned.
content = json.loads((ROOT/'assets/playground-content.en.json').read_text())
def load_assignment(path):
    return json.JSONDecoder().raw_decode((ROOT/path).read_text().split('=',1)[1].lstrip())[0]
def write_assignment(path, name, data, tail=''):
    (ROOT/path).write_text('"use strict";\nwindow.'+name+'='+json.dumps(data,ensure_ascii=False,indent=2)+';\n'+tail)
original_templates = load_assignment('assets/templates.js')
assert set(content['templates']) == {x['id'] for x in original_templates}, 'Template translation IDs differ'
assert set(content['categories']) == {x['category'] for x in original_templates}, 'Category translation mismatch'
translated_templates = [dict(id=x['id'], category=content['categories'][x['category']], **content['templates'][x['id']]) for x in original_templates]
write_assignment('assets/templates-en.js','KI_START_TEMPLATES',translated_templates)
original_lessons = load_assignment('assets/lesson-prompts.js')
original_checks = load_assignment('assets/exercise-checks.js')
assert set(content['lessons']) == set(original_lessons) == set(original_checks), 'Exercise translation IDs differ'
for x in content['templates'].values(): assert x['title'] and x['prompt'] and '[' in x['prompt']
for x in content['lessons'].values(): assert x['title'] and x['prompt'] and x['criterion']
loader = (ROOT/'assets/lesson-prompts.js').read_text().split('(function(){',1)[1]
write_assignment('assets/lesson-prompts-en.js','KI_START_LESSON_PROMPTS',{id:dict(title=x['title'],prompt=x['prompt']) for id,x in content['lessons'].items()},'(function(){'+loader)
write_assignment('assets/exercise-checks-en.js','KI_START_EXERCISE_CHECKS',{id:dict(source=original_checks[id]['source'],criterion=x['criterion']) for id,x in content['lessons'].items()})
ui = json.loads((ROOT/'assets/playground-ui.en.json').read_text())
(ROOT/'assets/playground-i18n.js').write_text('"use strict";\n(function(){\nconst english=document.documentElement.lang==="en";\nconst messages='+json.dumps(ui,ensure_ascii=False,indent=2)+';\nwindow.KI_START_PLAYGROUND={english,text:value=>english&&Object.prototype.hasOwnProperty.call(messages,value)?messages[value]:value};\n})();\n')
