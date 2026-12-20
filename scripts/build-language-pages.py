#!/usr/bin/env python3
"""Generate English pages from German sources and reviewed translation catalogues."""
from html.parser import HTMLParser
from html import escape
from pathlib import Path
import json
import re
ROOT = Path(__file__).resolve().parents[1]
translations = json.loads((ROOT/'assets/page-translations.json').read_text())
lesson_translations = json.loads((ROOT/'assets/lesson-translations.en.json').read_text())
translations.update(lesson_translations)
TRANSLATED_LESSONS = ('einstieg','ki-grundlagen','ki-tools','ki-alltag','ki-chancen')
def english_target(target):
    page, separator, tail = target.partition('.html')
    return page+'-en.html'+tail if separator and page in BILINGUAL_PAGES else target

class Translate(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.source = source
        self.lines = source.splitlines(keepends=True)
        self.edits = []
        self.ignored = 0
        self.missing = set()
    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style'): self.ignored += 1
    def handle_endtag(self, tag):
        if tag in ('script', 'style'): self.ignored -= 1
    def handle_data(self, text):
        key = text.strip()
        if not self.ignored and key and key not in translations and key not in ('DE', 'EN'):
            self.missing.add(key)
        if not self.ignored and key in translations:
            line, column = self.getpos()
            start = sum(map(len, self.lines[:line-1])) + column
            self.edits.append((start, self.source.find("<", start), text.replace(key, escape(translations[key]))))
    def result(self):
        self.feed(self.source)
        result = self.source
        for start,end,text in reversed(self.edits): result = result[:start]+text+result[end:]
        return result
BILINGUAL_PAGES = ('index','plattform','login','lernpfad','wissenstests','abschlussprojekt','spielwiese','registrieren','uebungen') + TRANSLATED_LESSONS

# Preserve canonical IDs, answer indices and chapter links in both languages.
source_tests = json.loads((ROOT/'assets/knowledge-data.js').read_text().split('=',1)[1].strip().rstrip(';'))
translated_tests = json.loads((ROOT/'assets/knowledge-translations.en.json').read_text())
if len(source_tests) != len(translated_tests): raise ValueError('Test translation count mismatch')
for original, translated in zip(source_tests, translated_tests):
    translated['id'] = original['id']
    if len(original['questions']) != len(translated['questions']): raise ValueError('Question translation count mismatch')
    for question, local in zip(original['questions'], translated['questions']):
        if len(question['options']) != len(local['options']): raise ValueError('Option translation count mismatch')
        local.update(answer=question['answer'], chapter=english_target(question['chapter']))
(ROOT/'assets/knowledge-data-en.js').write_text('"use strict";\nwindow.KI_START_KNOWLEDGE_TESTS='+json.dumps(translated_tests,ensure_ascii=False,indent=2)+';\n')

for name in BILINGUAL_PAGES:
    source = (ROOT/(name+'.html')).read_text()
    translator = Translate(source)
    result = translator.result().replace('lang="de" data-theme','lang="en" data-theme')
    if name in TRANSLATED_LESSONS and translator.missing:
        raise ValueError(f'Missing lesson translations for {name}: {sorted(translator.missing)}')
    for de,en in {'Deutsch':'German','Englisch':'English','Sprachauswahl':'Language selection','Hauptnavigation':'Main navigation','Fußnavigation':'Footer navigation','Calvyn Startseite':'Calvyn home','Schematische Weltkugel als Ersatzdarstellung':'Schematic globe fallback','Registrierungsformular (Vorschau)':'Registration form (preview)','Brotkrumennavigation':'Breadcrumb navigation','Lernbereiche':'Learning areas','Inhalt dieses Lernbereichs':'Contents of this learning area'}.items():
        result = result.replace('aria-label="'+de+'"','aria-label="'+en+'"').replace('title="'+de+'"','title="'+en+'"')
    result = result.replace('hreflang="de" aria-current="page"','hreflang="de"').replace('lang="en" hreflang="en"','lang="en" hreflang="en" aria-current="page"')
    # Preserve language between all available translated pages.
    result = re.sub(r'href="([^"]+)"', lambda m: 'href="'+english_target(m[1])+'"', result)
    # Remove obsolete German labels only for links whose targets are translated.
    def label_link(match):
        opening, text, closing = match.groups()
        target = re.search(r'href="([^"]+)"', opening).group(1)
        if target.split('.html',1)[0].removesuffix('-en') in BILINGUAL_PAGES:
            text = text.replace(' (German)', '')
        return opening+text+closing
    result = re.sub(r'(<a\b[^>]*href="[^"]+"[^>]*>)(.*?)(</a>)', label_link, result, flags=re.S)
    # Restore the German language link and alternate metadata.
    result = result.replace('href="'+name+'-en.html" lang="de"','href="'+name+'.html" lang="de"')
    result = result.replace('hreflang="de" href="'+name+'-en.html"','hreflang="de" href="'+name+'.html"')
    result = result.replace('<main id="inhalt">','<main id="inhalt"><p class="language-note" lang="en">All 30 learning chapters, 25 exercises and their solution hints are available in English. Library pages and legal pages are currently in German.</p>')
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
    result = re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="Learn how to use AI with Calvyn: learning chapters, prompt templates and practical exercises. All learning chapters, exercises and solution hints are available in English.">',result)
    if name == "abschlussprojekt":
        result = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Plan a fictional club information day: practise clear AI instructions, check facts and download your English project worksheet.">', result)
    if name == "spielwiese":
        result = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Practise English AI prompts with 80 templates, local feedback, 25 exercise self-checks and a result comparison.">', result)
    if name in TRANSLATED_LESSONS:
        result = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Learn to use AI with six chapters, five practical exercises, worked examples and solution hints in English.">', result)
        for original, translated in lesson_translations.items():
            for attribute in ('alt', 'aria-label'):
                result = result.replace(attribute+'="'+escape(original,quote=True)+'"', attribute+'="'+escape(translated,quote=True)+'"')
        result = result.replace('spielwiese.html?lektion=', 'spielwiese-en.html?lektion=')
    # Foreign-language chapter links stay honest about the untranslated source.
    result = re.sub(r'<a((?![^>]*\blang=)[^>]*href="(?:einstieg|ki-grundlagen|ki-tools|ki-alltag|ki-chancen)\.html[^"]*"[^>]*)>', r'<a lang="de"\1>', result)
    (ROOT/(name+'-en.html')).write_text(result.rstrip()+'\n')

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
write_assignment('assets/exercise-checks-en.js','KI_START_EXERCISE_CHECKS',{id:dict(source=english_target(original_checks[id]['source']),criterion=x['criterion']) for id,x in content['lessons'].items()})
ui = json.loads((ROOT/'assets/playground-ui.en.json').read_text())
(ROOT/'assets/playground-i18n.js').write_text('"use strict";\n(function(){\nconst english=document.documentElement.lang==="en";\nconst messages='+json.dumps(ui,ensure_ascii=False,indent=2)+';\nwindow.KI_START_PLAYGROUND={english,text:value=>english&&Object.prototype.hasOwnProperty.call(messages,value)?messages[value]:value};\n})();\n')
