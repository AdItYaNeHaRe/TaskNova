#!/usr/bin/env python
import os
os.environ['DJANGO_SETTINGS_MODULE'] = 'TaskNova.settings'
import django
django.setup()

from django.urls import get_resolver, resolve
from django.http import HttpRequest
from django.test import RequestFactory
from rest_framework.test import APIRequestFactory

print('='*70)
print('Testing URL Resolution Methods')
print('='*70)

# Method 1: Direct resolve()
print('\n1. Using django.urls.resolve():')
try:
    match = resolve('/api/tasks/export/')
    print(f'   SUCCESS: Resolves to {match.func}')
except Exception as e:
    print(f'   FAILED: {e}')

# Method 2: Get resolver and manually resolve
print('\n2. Using get_resolver().resolve():')
try:
    resolver = get_resolver()
    match = resolver.resolve('/api/tasks/export/')
    print(f'   SUCCESS: Resolves to {match.func}')
except Exception as e:
    print(f'   FAILED: {e}')

# Method 3: Using Django test RequestFactory
print('\n3. Using Django RequestFactory:')
from django.test import RequestFactory as DjangoRequestFactory
factory = DjangoRequestFactory()
from django.urls.middleware import LocaleRegexURLResolver
from django.urls import get_wsgi_application

request = factory.get('/api/tasks/export/')
try:
    match = resolve('/api/tasks/export/')
    print(f'   SUCCESS: Resolves to {match.func}')
except Exception as e:
    print(f'   FAILED: {e}')

# Method 4: Check the main URL patterns
print('\n4. Main URL patterns:')
resolver = get_resolver()
from django.urls.resolvers import URLResolver, URLPattern
for i, pattern in enumerate(resolver.url_patterns):
    if isinstance(pattern, URLResolver):
        print(f'   {pattern.pattern} -> {pattern.app_names}')

print('\n' + '='*70)
