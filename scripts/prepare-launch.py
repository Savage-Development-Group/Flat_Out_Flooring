#!/usr/bin/env python3
"""Build a separate launch candidate. Never enable indexing in the preview by accident.

Usage: python3 scripts/prepare-launch.py --base-url https://example.com/ --output /tmp/fof-launch
Review the output, activate/test the owner's form recipient, and deploy only after approval.
"""

import argparse
import html
import json
from pathlib import Path
import re
import shutil
from urllib.parse import urlsplit

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', required=True, help='Approved canonical HTTPS origin/path')
parser.add_argument('--output', required=True, type=Path, help='New directory outside docs')
args = parser.parse_args()
base = args.base_url.rstrip('/') + '/'
url = urlsplit(base)
if url.scheme != 'https' or not url.netloc or url.query or url.fragment or url.username:
    parser.error('Use an HTTPS site URL without credentials, query, or fragment.')
source = Path(__file__).resolve().parents[1] / 'docs'
output = args.output.resolve()
if output.exists() or output == source or source in output.parents:
    parser.error(
        'Output must be a new directory outside docs; existing files are never overwritten.'
    )
shutil.copytree(source, output)
urls = []
for page in sorted(output.glob('*.html')):
    # The gallery entry duplicates the LVP/LVT gallery. Consolidate its indexing signals.
    canonical_path = 'gallery-lvp-lvt.html' if page.name == 'gallery.html' else page.name
    canonical = base + ('' if canonical_path == 'index.html' else canonical_path)
    text = page.read_text()
    text = re.sub(
        r'<meta\s+content="noindex,nofollow"\s+name="robots"\s*/?>',
        '<meta name="robots" content="index,follow" />',
        text,
    )
    text = re.sub(r'<link\b[^>]*rel="canonical"[^>]*>\s*', '', text)
    title = html.unescape(re.search(r'<title>(.*?)</title>', text, re.S)[1])
    description = html.unescape(
        re.search(r'<meta\s+content="([^"]*)"\s+name="description"', text, re.S)[1]
    )
    metadata = '\n'.join(
        [
            f'<link rel="canonical" href="{html.escape(canonical, quote=True)}" />',
            '<meta property="og:type" content="website" />',
            f'<meta property="og:title" content="{html.escape(title, quote=True)}" />',
            f'<meta property="og:description" content="{html.escape(description, quote=True)}" />',
            f'<meta property="og:url" content="{html.escape(canonical, quote=True)}" />',
            f'<meta property="og:image" content="{html.escape(base, quote=True)}assets/brand-original.jpg" />',
        ]
    )
    if page.name == 'index.html':
        # Only verified public business details; no invented address, hours, prices or ratings.
        business = {
            '@context': 'https://schema.org',
            '@type': 'HomeAndConstructionBusiness',
            '@id': base + '#business',
            'name': 'Flatout Flooring',
            'url': base,
            'telephone': '+1-262-719-0348',
            'email': 'Flatoutflooringllc@gmail.com',
            'areaServed': ['Sussex, Wisconsin', 'Waukesha County, Wisconsin'],
            'sameAs': [
                'https://www.facebook.com/p/Flatout-Flooring-100088875858699/',
                'https://www.instagram.com/flatout_flooring21/',
            ],
        }
        metadata += (
            '\n<script type="application/ld+json">'
            + json.dumps(business).replace('<', '\\u003c')
            + '</script>'
        )
    page.write_text(text.replace('</head>', metadata + '\n</head>'))
    if page.name != 'gallery.html':
        urls.append(canonical)
(output / 'sitemap.xml').write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n'
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join('<url><loc>' + html.escape(u) + '</loc></url>\n' for u in urls)
    + '</urlset>\n'
)
(output / 'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: ' + base + 'sitemap.xml\n')
# Preserve the configured recipient; switching and activation remain explicit launch tasks.
js = output / 'js/estimate.js'
js.write_text(
    js.read_text().replace('https://savage-development-group.github.io/Flat_Out_Flooring/', base)
)
# Refresh the changed asset's cache key in this candidate only.
import hashlib

version = hashlib.sha256(js.read_bytes()).hexdigest()[:12]
for page in output.glob('*.html'):
    page.write_text(
        re.sub(r'js/estimate.js\?v=[^"\s]+', 'js/estimate.js?v=' + version, page.read_text())
    )
print(f'Created {output} with {len(urls)} canonical sitemap URLs. Preview source remains noindex.')
print(
    'Before deployment: verify domain/redirects/HTTPS, set and test form recipient, and review metadata.'
)
print(
    'robots.txt must be hosted at the origin root; a GitHub project subpath is not the origin root.'
)
