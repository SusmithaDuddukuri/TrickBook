#!/usr/bin/env python3
"""Check that every link, script, stylesheet and in-page anchor in the site resolves."""
import os, re, sys
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))

class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.ids = [], set()
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a: self.ids.add(a['id'])
        for key in ('href', 'src', 'action'):
            if key in a and a[key] is not None:
                self.refs.append((tag, key, a[key]))

pages, ids = {}, {}
for d, _, files in os.walk(ROOT):
    for f in files:
        if f.endswith('.html'):
            path = os.path.join(d, f)
            p = P()
            p.feed(open(path, encoding='utf-8').read())
            pages[path] = p.refs
            ids[path] = p.ids

bad, checked = [], 0
for path, refs in pages.items():
    base = os.path.dirname(path)
    for tag, key, ref in refs:
        if re.match(r'^(https?:|mailto:|tel:|data:|javascript:)', ref):
            continue
        u = urlsplit(ref)
        target = path if u.path == '' else os.path.normpath(os.path.join(base, unquote(u.path)))
        checked += 1
        if not os.path.isfile(target):
            bad.append((os.path.relpath(path, ROOT), ref, 'missing file'))
            continue
        if u.fragment and target.endswith('.html') and u.fragment not in ids.get(target, set()):
            bad.append((os.path.relpath(path, ROOT), ref, 'missing anchor'))

print('pages:', len(pages), 'references checked:', checked)
if bad:
    for b in bad[:40]: print('BROKEN', b)
    print('broken:', len(bad))
    sys.exit(1)
print('All links, scripts, styles and anchors resolve.')
