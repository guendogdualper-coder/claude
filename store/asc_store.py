#!/usr/bin/env python3
"""Fill in Wateroo's App Store page through the App Store Connect API.

Takes everything from the repository, so the store page always matches it:
  - texts per language from store/listing_<lang>.md (name, subtitle, promotional
    text, keywords, description) plus support, marketing and privacy URLs
  - screenshots from store/screenshots/ios/<lang>/*.png (iPhone 6.9")
  - category, content rights, copyright, manual release
  - price 0.99 € (base country Germany), all countries except mainland China
  - review notes from store/APP_STORE.md and the newest processed build

The review contact comes encrypted from store/review_contact.enc.json (see
review_contact). Left for the web page: the app privacy answers and pressing
"Add for Review".

Safe to run again: existing values are overwritten, screenshots replaced.
Same JWT helpers as asc_signatur.py (standard library + openssl only).

Environment: KEY_ID, ISSUER_ID, KEY_DATEI (path to the .p8), BUNDLE_ID,
REPO (repository root), optional BUILD (build number to attach).
"""
import hashlib
import json
import os
import pathlib
import re
import sys
import urllib.error
import urllib.request

# Reuses the JWT/API helpers of the build (wateroo/ios/ci/asc_signatur.py).
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'wateroo', 'ios', 'ci'))
from asc_signatur import api, jwt  # noqa: E402

BUNDLE_ID = os.environ.get('BUNDLE_ID', 'com.wateroo.wateroo')
REPO = pathlib.Path(os.environ.get('REPO', '.')).resolve()
STORE = REPO / 'store'
SITE = 'https://guendogdualper-coder.github.io/wateroo/'
LOCALES = {'en': 'en-US', 'de': 'de-DE', 'es': 'es-ES', 'fr': 'fr-FR', 'it': 'it', 'pt': 'pt-BR', 'tr': 'tr'}
SUPPORT_PAGE = {'de': 'support.html'}  # all languages use the English support page for now

problems = []


def step(title):
    print(f'\n=== {title}', flush=True)


def ok(status, body, what, fatal=False):
    if status < 300:
        return True
    msg = f'{what}: HTTP {status} {body.get("fehler", "")[:600]}'
    print('::warning::' + msg if not fatal else '::error::' + msg, flush=True)
    problems.append(msg)
    if fatal:
        sys.exit(1)
    return False


def get_all(path):
    items, url = [], path
    while url:
        s, b = api('GET', url)
        if not ok(s, b, 'GET ' + path):
            return items
        items += b.get('data', [])
        url = b.get('links', {}).get('next')
    return items


def listing(lang):
    """name, subtitle, promo, keywords, description from listing_<lang>.md (by position)."""
    text = (STORE / f'listing_{lang}.md').read_text(encoding='utf-8')
    parts = re.split(r'^## .*$', text, flags=re.M)[1:]
    sec = [p.strip() for p in parts]
    return {'name': sec[0], 'subtitle': sec[1], 'promo': sec[3], 'keywords': sec[4], 'description': sec[5]}


def review_contact():
    """Contact for App Review from store/review_contact.enc.json.

    The file is encrypted to the public half of the App Store Connect API key
    (ECDH P-256 + HKDF-SHA256 + AES-256-GCM), so only whoever holds that key –
    the build machine – can read it. Nothing personal is readable in the repo.
    """
    f = STORE / 'review_contact.enc.json'
    if not f.exists():
        return {}
    import base64
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import ec
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    from cryptography.hazmat.primitives.kdf.hkdf import HKDF
    box = json.loads(f.read_text())
    key = serialization.load_pem_private_key(pathlib.Path(os.environ['KEY_DATEI']).read_bytes(), None)
    peer = serialization.load_pem_public_key(box['epk'].encode())
    shared = key.exchange(ec.ECDH(), peer)
    aes = HKDF(hashes.SHA256(), 32, None, b'wateroo-review-contact').derive(shared)
    plain = AESGCM(aes).decrypt(base64.b64decode(box['nonce']), base64.b64decode(box['ct']), None)
    c = json.loads(plain)
    return {'contactFirstName': c['firstName'], 'contactLastName': c['lastName'],
            'contactPhone': c['phone'], 'contactEmail': c['email']}


def review_notes():
    text = (STORE / 'APP_STORE.md').read_text(encoding='utf-8')
    m = re.search(r'\*\*Notizen\*\*.*?```\n(.*?)```', text, flags=re.S)
    return m.group(1).strip() if m else ''


# ---------------------------------------------------------------------------
step('App')
s, b = api('GET', f'/apps?filter[bundleId]={BUNDLE_ID}')
ok(s, b, 'App suchen', fatal=True)
if not b['data']:
    print(f'::error::Keine App mit Bundle-ID {BUNDLE_ID} in App Store Connect.')
    sys.exit(1)
APP = b['data'][0]['id']
print('App', APP, b['data'][0]['attributes']['name'])

# ---------------------------------------------------------------------------
# A version that waits for review is locked. To change the page, take it back
# out of the queue first (it is submitted again at the end, see submit_for_review).
step('Laufende Einreichung')
subs = get_all(f'/reviewSubmissions?filter[app]={APP}&filter[platform]=IOS')
if any(x['attributes'].get('state') == 'IN_REVIEW' for x in subs):
    print('::error::Apple prüft die App gerade – Änderungen gehen erst nach der Prüfung.')
    sys.exit(1)
waiting = [x for x in subs if x['attributes'].get('state') == 'WAITING_FOR_REVIEW']
for x in waiting:
    ok(*api('PATCH', f'/reviewSubmissions/{x["id"]}', {'data': {'type': 'reviewSubmissions', 'id': x['id'],
       'attributes': {'canceled': True}}}), 'Einreichung zurückziehen')
    print('  Einreichung zurückgezogen, um Änderungen einzutragen')
if waiting:
    import time
    for _ in range(40):  # wait until the version can be edited again
        vs = get_all(f'/apps/{APP}/appStoreVersions?filter[platform]=IOS')
        if any(v['attributes'].get('appStoreState') in ('DEVELOPER_REJECTED', 'PREPARE_FOR_SUBMISSION') for v in vs):
            break
        time.sleep(6)
else:
    print('  keine wartende Einreichung')

ok(*api('PATCH', f'/apps/{APP}', {'data': {'type': 'apps', 'id': APP, 'attributes': {
    'contentRightsDeclaration': 'DOES_NOT_USE_THIRD_PARTY_CONTENT'}}}), 'Inhaltsrechte')

# ---------------------------------------------------------------------------
step('App-Informationen: Kategorie, Name, Untertitel, Datenschutz-URL')
infos = get_all(f'/apps/{APP}/appInfos')
live = ('READY_FOR_DISTRIBUTION', 'READY_FOR_SALE', 'ACCEPTED')
info = next((i for i in infos if i['attributes'].get('state') not in live
             and i['attributes'].get('appStoreState') not in live), infos[0])
INFO = info['id']
ok(*api('PATCH', f'/appInfos/{INFO}', {'data': {'type': 'appInfos', 'id': INFO, 'relationships': {
    'primaryCategory': {'data': {'type': 'appCategories', 'id': 'HEALTH_AND_FITNESS'}},
    'secondaryCategory': {'data': {'type': 'appCategories', 'id': 'LIFESTYLE'}}}}}), 'Kategorie')

existing = {l['attributes']['locale']: l['id'] for l in get_all(f'/appInfos/{INFO}/appInfoLocalizations')}
for lang, loc in LOCALES.items():
    t = listing(lang)
    attrs = {'name': t['name'], 'subtitle': t['subtitle'], 'privacyPolicyUrl': SITE + 'privacy.html'}
    if loc in existing:
        r = api('PATCH', f'/appInfoLocalizations/{existing[loc]}',
                {'data': {'type': 'appInfoLocalizations', 'id': existing[loc], 'attributes': attrs}})
    else:
        r = api('POST', '/appInfoLocalizations', {'data': {'type': 'appInfoLocalizations',
                'attributes': {'locale': loc, **attrs},
                'relationships': {'appInfo': {'data': {'type': 'appInfos', 'id': INFO}}}}})
    if ok(*r, f'Name/Untertitel {loc}'):
        print(f'  {loc}: {t["name"]} – {t["subtitle"]}')

# ---------------------------------------------------------------------------
step('Version 1.0: Copyright, Freigabe, Texte')
versions = get_all(f'/apps/{APP}/appStoreVersions?filter[platform]=IOS')
open_states = ('PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED')
editable = [v for v in versions if v['attributes'].get('appStoreState') in open_states
            or v['attributes'].get('appVersionState') in open_states]
if not editable:
    print('::error::Keine bearbeitbare Version gefunden:',
          [(v['attributes']['versionString'], v['attributes'].get('appStoreState')) for v in versions])
    sys.exit(1)
VER = editable[0]['id']
print('Version', editable[0]['attributes']['versionString'], VER)
ok(*api('PATCH', f'/appStoreVersions/{VER}', {'data': {'type': 'appStoreVersions', 'id': VER, 'attributes': {
    'copyright': '2026 Alper Gündogdu', 'releaseType': 'MANUAL'}}}), 'Copyright/Freigabe')

vlocs = {l['attributes']['locale']: l['id'] for l in get_all(f'/appStoreVersions/{VER}/appStoreVersionLocalizations')}
for lang, loc in LOCALES.items():
    t = listing(lang)
    attrs = {'description': t['description'], 'keywords': t['keywords'], 'promotionalText': t['promo'],
             'supportUrl': SITE + SUPPORT_PAGE.get(lang, 'support.html'),
             'marketingUrl': SITE + ('de.html' if lang == 'de' else '')}
    if loc in vlocs:
        r = api('PATCH', f'/appStoreVersionLocalizations/{vlocs[loc]}',
                {'data': {'type': 'appStoreVersionLocalizations', 'id': vlocs[loc], 'attributes': attrs}})
    else:
        r = api('POST', '/appStoreVersionLocalizations', {'data': {'type': 'appStoreVersionLocalizations',
                'attributes': {'locale': loc, **attrs},
                'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': VER}}}}})
        if r[0] < 300:
            vlocs[loc] = r[1]['data']['id']
    if ok(*r, f'Texte {loc}'):
        print(f'  {loc}: Beschreibung {len(t["description"])} Zeichen, Keywords {len(t["keywords"])}')

# ---------------------------------------------------------------------------
step('Screenshots (iPhone 6,9")')


def upload_screenshot(set_id, path):
    data = path.read_bytes()
    s, b = api('POST', '/appScreenshots', {'data': {'type': 'appScreenshots',
               'attributes': {'fileName': path.name, 'fileSize': len(data)},
               'relationships': {'appScreenshotSet': {'data': {'type': 'appScreenshotSets', 'id': set_id}}}}})
    if not ok(s, b, f'Screenshot anlegen {path}'):
        return
    shot = b['data']
    for op in shot['attributes']['uploadOperations']:
        part = data[op['offset']:op['offset'] + op['length']]
        req = urllib.request.Request(op['url'], data=part, method=op['method'])
        for h in op.get('requestHeaders', []):
            req.add_header(h['name'], h['value'])
        try:
            urllib.request.urlopen(req, timeout=120).read()
        except urllib.error.HTTPError as e:
            ok(e.code, {'fehler': e.read().decode(errors='replace')}, f'Screenshot hochladen {path}')
            return
    ok(*api('PATCH', f'/appScreenshots/{shot["id"]}', {'data': {'type': 'appScreenshots', 'id': shot['id'],
       'attributes': {'uploaded': True, 'sourceFileChecksum': hashlib.md5(data).hexdigest()}}}),
       f'Screenshot bestätigen {path}')


for lang, loc in LOCALES.items():
    if loc not in vlocs:
        continue
    files = sorted((STORE / 'screenshots' / 'ios' / lang).glob('*.png'))
    sets = get_all(f'/appStoreVersionLocalizations/{vlocs[loc]}/appScreenshotSets')
    shot_set = next((x for x in sets if x['attributes']['screenshotDisplayType'] == 'APP_IPHONE_67'), None)
    if shot_set is None:
        s, b = api('POST', '/appScreenshotSets', {'data': {'type': 'appScreenshotSets',
                   'attributes': {'screenshotDisplayType': 'APP_IPHONE_67'},
                   'relationships': {'appStoreVersionLocalization': {
                       'data': {'type': 'appStoreVersionLocalizations', 'id': vlocs[loc]}}}}})
        if not ok(s, b, f'Screenshot-Satz {loc}'):
            continue
        set_id = b['data']['id']
    else:
        set_id = shot_set['id']
        old = get_all(f'/appScreenshotSets/{set_id}/appScreenshots')
        if [o['attributes'].get('sourceFileChecksum') for o in old] == \
                [hashlib.md5(f.read_bytes()).hexdigest() for f in files]:
            print(f'  {loc}: unverändert')
            continue
        for o in old:
            ok(*api('DELETE', f'/appScreenshots/{o["id"]}'), f'alten Screenshot löschen {loc}')
    for f in files:
        upload_screenshot(set_id, f)
    print(f'  {loc}: {len(files)} Bilder')

# ---------------------------------------------------------------------------
step('Preis 0,99 € (Basisland Deutschland)')
points = get_all(f'/apps/{APP}/appPricePoints?filter[territory]=DEU&limit=200')
point = next((p for p in points if p['attributes'].get('customerPrice') in ('0.99', '0.990')), None)
if point is None:
    ok(500, {'fehler': 'Preispunkt 0,99 € nicht gefunden'}, 'Preis')
else:
    ok(*api('POST', '/appPriceSchedules', {
        'data': {'type': 'appPriceSchedules', 'relationships': {
            'app': {'data': {'type': 'apps', 'id': APP}},
            'baseTerritory': {'data': {'type': 'territories', 'id': 'DEU'}},
            'manualPrices': {'data': [{'type': 'appPrices', 'id': '${preis}'}]}}},
        'included': [{'type': 'appPrices', 'id': '${preis}', 'attributes': {'startDate': None},
                      'relationships': {'appPricePoint': {'data': {'type': 'appPricePoints', 'id': point['id']}}}}]}),
       'Preis')
    print('  0,99 € gesetzt')

# ---------------------------------------------------------------------------
step('Verfügbarkeit: alle Länder außer China (Festland)')
territories = [t['id'] for t in get_all('/territories?limit=200')]
s, b = api('GET', f'/apps/{APP}/appAvailabilityV2')
if s < 300 and b.get('data'):
    avail_id = b['data']['id']
    changed = 0
    for ta in get_all(f'https://api.appstoreconnect.apple.com/v2/appAvailabilities/{avail_id}/territoryAvailabilities'
                      '?include=territory&limit=200'):
        terr = ta['relationships']['territory']['data']['id']
        want = terr != 'CHN'
        if ta['attributes'].get('available') != want:
            changed += ok(*api('PATCH', f'/territoryAvailabilities/{ta["id"]}', {'data': {
                'type': 'territoryAvailabilities', 'id': ta['id'], 'attributes': {'available': want}}}),
                f'Verfügbarkeit {terr}')
    print(f'  bestehende Verfügbarkeit angepasst ({changed} Änderungen)')
else:
    ok(*api('POST', 'https://api.appstoreconnect.apple.com/v2/appAvailabilities', {
        'data': {'type': 'appAvailabilities', 'attributes': {'availableInNewTerritories': True}, 'relationships': {
            'app': {'data': {'type': 'apps', 'id': APP}},
            'territoryAvailabilities': {'data': [{'type': 'territoryAvailabilities', 'id': f'${{{t}}}'}
                                                 for t in territories]}}},
        'included': [{'type': 'territoryAvailabilities', 'id': f'${{{t}}}', 'attributes': {'available': t != 'CHN'},
                      'relationships': {'territory': {'data': {'type': 'territories', 'id': t}}}}
                     for t in territories]}), 'Verfügbarkeit')
    print(f'  {len(territories) - 1} Länder')

# ---------------------------------------------------------------------------
step('Informationen für die App-Prüfung')
attrs = {'demoAccountRequired': False, 'notes': review_notes()}
try:
    contact = review_contact()
except Exception as e:  # noqa: BLE001
    contact = {}
    ok(500, {'fehler': f'Kontakt nicht lesbar: {e}'}, 'Prüfungskontakt')
attrs.update(contact)
s, b = api('GET', f'/appStoreVersions/{VER}/appStoreReviewDetail')
if s < 300 and b.get('data'):
    rid = b['data']['id']
    ok(*api('PATCH', f'/appStoreReviewDetails/{rid}', {'data': {'type': 'appStoreReviewDetails', 'id': rid,
       'attributes': attrs}}), 'Prüfungsinfos')
else:
    ok(*api('POST', '/appStoreReviewDetails', {'data': {'type': 'appStoreReviewDetails', 'attributes': attrs,
       'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': VER}}}}}), 'Prüfungsinfos')
print('  Notizen eingetragen' + (', Kontakt eingetragen' if contact else ' (kein Kontakt hinterlegt)'))

# ---------------------------------------------------------------------------
step('Build auswählen')
builds = get_all(f'/builds?filter[app]={APP}&sort=-uploadedDate&limit=20')
wanted = os.environ.get('BUILD')
valid = [x for x in builds if x['attributes'].get('processingState') == 'VALID'
         and (not wanted or x['attributes']['version'] == wanted)]
if not valid:
    ok(500, {'fehler': 'kein fertig verarbeiteter Build: ' +
             str([(x['attributes']['version'], x['attributes'].get('processingState')) for x in builds])}, 'Build')
else:
    build = valid[0]
    ok(*api('PATCH', f'/appStoreVersions/{VER}/relationships/build',
            {'data': {'type': 'builds', 'id': build['id']}}), 'Build zuordnen')
    print('  Build', build['attributes']['version'])

# ---------------------------------------------------------------------------
# Submit for review when store/submit_for_review names this version.
flag = STORE / 'submit_for_review'
version_string = editable[0]['attributes']['versionString']
if flag.exists() and flag.read_text().strip() == version_string and not problems:
    step(f'Zur Prüfung einreichen ({version_string})')
    subs = get_all(f'/reviewSubmissions?filter[app]={APP}&filter[platform]=IOS')
    busy = [x for x in subs if x['attributes'].get('state') in ('WAITING_FOR_REVIEW', 'IN_REVIEW')]
    if busy:
        print('  schon eingereicht:', busy[0]['attributes'].get('state'))
    else:
        open_sub = next((x for x in subs if x['attributes'].get('state') in ('READY_FOR_REVIEW', 'UNRESOLVED_ISSUES')), None)
        if open_sub is None:
            s, b = api('POST', '/reviewSubmissions', {'data': {'type': 'reviewSubmissions',
                       'attributes': {'platform': 'IOS'},
                       'relationships': {'app': {'data': {'type': 'apps', 'id': APP}}}}})
            open_sub = b['data'] if ok(s, b, 'Einreichung anlegen') else None
        if open_sub:
            sid = open_sub['id']
            items = get_all(f'/reviewSubmissions/{sid}/items')
            for it in items:
                st = it['attributes'].get('state')
                print('  Objekt in der Einreichung:', st)
                if st in ('REJECTED', 'UNRESOLVED_ISSUES'):
                    # App Review's questions are answered: mark the item as resolved
                    ok(*api('PATCH', f'/reviewSubmissionItems/{it["id"]}', {'data': {
                        'type': 'reviewSubmissionItems', 'id': it['id'], 'attributes': {'resolved': True}}}),
                       'Als gelöst markieren')
            if not items:
                ok(*api('POST', '/reviewSubmissionItems', {'data': {'type': 'reviewSubmissionItems', 'relationships': {
                    'reviewSubmission': {'data': {'type': 'reviewSubmissions', 'id': sid}},
                    'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': VER}}}}}), 'Version zur Einreichung')
            if not problems and ok(*api('PATCH', f'/reviewSubmissions/{sid}', {'data': {'type': 'reviewSubmissions',
                                    'id': sid, 'attributes': {'submitted': True}}}), 'Einreichen'):
                print('  eingereicht – Apple prüft jetzt')

# ---------------------------------------------------------------------------
print('\n=== Fertig' + (f' mit {len(problems)} Problem(en):' if problems else ' ohne Probleme.'))
for p in problems:
    print('  -', p)
sys.exit(1 if problems else 0)
