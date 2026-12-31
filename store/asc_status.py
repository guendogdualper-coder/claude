#!/usr/bin/env python3
"""Read-only: print the review state of Wateroo (submissions, items, version)."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'wateroo', 'ios', 'ci'))
from asc_signatur import api  # noqa: E402

BUNDLE_ID = os.environ.get('BUNDLE_ID', 'com.wateroo.wateroo')
s, b = api('GET', f'/apps?filter[bundleId]={BUNDLE_ID}')
app = b['data'][0]['id']
s, b = api('GET', f'/apps/{app}/appStoreVersions?limit=5')
for v in b.get('data', []):
    a = v['attributes']
    print('Version', a.get('versionString'), '->', a.get('appStoreState'), '/', a.get('appVersionState'))
s, b = api('GET', f'/reviewSubmissions?filter[app]={app}&filter[platform]=IOS&limit=10')
for x in b.get('data', []):
    a = x['attributes']
    print('Einreichung', x['id'][:8], '->', a.get('state'), '| eingereicht:', a.get('submittedDate'))
    s2, b2 = api('GET', f'/reviewSubmissions/{x["id"]}/items')
    for it in b2.get('data', []):
        print('   Objekt ->', it['attributes'].get('state'))
