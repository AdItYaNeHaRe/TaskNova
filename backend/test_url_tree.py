#!/usr/bin/env python
import os
os.environ['DJANGO_SETTINGS_MODULE'] = 'TaskNova.settings'
import django
django.setup()

from django.urls import get_resolver
from django.urls.resolvers import URLPattern, URLResolver

def print_url_tree(patterns, indent=0):
    """Recursively print URL patterns"""
    for pattern in patterns:
        prefix = "  " * indent
        if isinstance(pattern, URLResolver):
            app = getattr(pattern, 'app_name', 'no app')
            print(f"{prefix}{pattern.pattern} [RESOLVER] -> {app}")
            # Try to get sub patterns
            try:
                if hasattr(pattern, 'url_patterns'):
                    print_url_tree(pattern.url_patterns, indent + 1)
            except Exception as e:
                print(f"{prefix}  (error getting patterns: {e})")
        elif isinstance(pattern, URLPattern):
            view_name = pattern.callback.__name__ if hasattr(pattern.callback, '__name__') else str(pattern.callback)[:50]
            print(f"{prefix}{pattern.pattern} -> {view_name} ({pattern.name})")

resolver = get_resolver()
print("="*70)
print("Complete URL Tree")
print("="*70)
print_url_tree(resolver.url_patterns)
