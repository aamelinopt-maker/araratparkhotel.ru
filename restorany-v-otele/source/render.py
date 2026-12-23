#!/usr/bin/env python3
"""Render the standalone page from local sources using Python 3 only."""
import json
from pathlib import Path


def script_json(value):
    # Keep data inside its script element even if future copy contains HTML.
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')


def render():
    root = Path(__file__).resolve().parents[1]
    source = root / 'source'
    page = (source / 'page-template.html').read_text(encoding='utf-8')
    for token, filename in (
        ('STRUCTURED_DATA', 'structured-data.json'),
        ('RESTAURANT_DATA', 'restaurant-data.json'),
    ):
        placeholder = '{{' + token + '}}'
        if page.count(placeholder) != 1:
            raise ValueError(f'Expected exactly one {placeholder} in the template')
        data = json.loads((source / filename).read_text(encoding='utf-8'))
        page = page.replace(placeholder, script_json(data))
    (root / 'index.html').write_text(page, encoding='utf-8')
    print(root / 'index.html')


if __name__ == '__main__':
    render()
