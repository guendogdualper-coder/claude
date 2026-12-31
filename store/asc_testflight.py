#!/usr/bin/env python3
"""TestFlight: put the owner in an internal tester group with access to every
build and (re)send the invitation e-mail.

The tester's name and e-mail come from the encrypted store/review_contact.enc.json
(see asc_store.review_contact), so nothing personal is in the repository or the log.
Environment: KEY_ID, ISSUER_ID, KEY_DATEI, BUNDLE_ID, REPO.
"""
import base64
import json
import os
import pathlib
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'wateroo', 'ios', 'ci'))
from asc_signatur import api  # noqa: E402

from cryptography.hazmat.primitives import hashes, serialization  # noqa: E402
from cryptography.hazmat.primitives.asymmetric import ec  # noqa: E402
from cryptography.hazmat.primitives.ciphers.aead import AESGCM  # noqa: E402
from cryptography.hazmat.primitives.kdf.hkdf import HKDF  # noqa: E402

BUNDLE_ID = os.environ.get('BUNDLE_ID', 'com.wateroo.wateroo')
REPO = pathlib.Path(os.environ.get('REPO', '.')).resolve()


def contact():
    box = json.loads((REPO / 'store' / 'review_contact.enc.json').read_text())
    key = serialization.load_pem_private_key(pathlib.Path(os.environ['KEY_DATEI']).read_bytes(), None)
    shared = key.exchange(ec.ECDH(), serialization.load_pem_public_key(box['epk'].encode()))
    aes = HKDF(hashes.SHA256(), 32, None, b'wateroo-review-contact').derive(shared)
    return json.loads(AESGCM(aes).decrypt(base64.b64decode(box['nonce']), base64.b64decode(box['ct']), None))


def need(r, what):
    s, b = r
    if s >= 300:
        print(f'::error::{what}: HTTP {s} {b.get("fehler", "")[:800]}')
        sys.exit(1)
    return b


c = contact()
app = need(api('GET', f'/apps?filter[bundleId]={BUNDLE_ID}'), 'App')['data'][0]['id']

groups = need(api('GET', f'/apps/{app}/betaGroups?limit=50'), 'Testgruppen')['data']
group = next((g for g in groups if g['attributes'].get('isInternalGroup')), None)
if group is None:
    group = need(api('POST', '/betaGroups', {'data': {'type': 'betaGroups', 'attributes': {
        'name': 'Wateroo intern', 'isInternalGroup': True, 'hasAccessToAllBuilds': True},
        'relationships': {'app': {'data': {'type': 'apps', 'id': app}}}}}), 'Interne Gruppe anlegen')['data']
    print('Interne Testgruppe angelegt:', group['attributes']['name'])
else:
    print('Interne Testgruppe:', group['attributes']['name'])
gid = group['id']

if not group['attributes'].get('hasAccessToAllBuilds'):
    builds = need(api('GET', f'/builds?filter[app]={app}&sort=-uploadedDate&limit=5'), 'Builds')['data']
    valid = [b for b in builds if b['attributes'].get('processingState') == 'VALID']
    if valid:
        s, b = api('POST', f'/betaGroups/{gid}/relationships/builds', {'data': [{'type': 'builds', 'id': valid[0]['id']}]})
        print('Build', valid[0]['attributes']['version'], 'der Gruppe zugeordnet' if s < 300 else f'(HTTP {s})')

testers = need(api('GET', f'/betaTesters?filter[email]={c["email"]}&limit=5'), 'Tester suchen')['data']
if testers:
    tid = testers[0]['id']
    s, b = api('POST', f'/betaGroups/{gid}/relationships/betaTesters', {'data': [{'type': 'betaTesters', 'id': tid}]})
    print('Tester ist in der Gruppe' if s < 300 else f'::warning::Tester zur Gruppe: HTTP {s} {b.get("fehler", "")[:400]}')
else:
    tid = need(api('POST', '/betaTesters', {'data': {'type': 'betaTesters', 'attributes': {
        'email': c['email'], 'firstName': c['firstName'], 'lastName': c['lastName']},
        'relationships': {'betaGroups': {'data': [{'type': 'betaGroups', 'id': gid}]}}}}), 'Tester anlegen')['data']['id']
    print('Tester angelegt und zur Gruppe hinzugefügt')

s, b = api('POST', '/betaTesterInvitations', {'data': {'type': 'betaTesterInvitations', 'relationships': {
    'app': {'data': {'type': 'apps', 'id': app}}, 'betaTester': {'data': {'type': 'betaTesters', 'id': tid}}}}})
if s < 300:
    print('Einladung per E-Mail verschickt')
else:
    print(f'::warning::Einladung: HTTP {s} {b.get("fehler", "")[:800]}')
