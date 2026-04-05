#!/usr/bin/env python
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'TaskNova.settings')
django.setup()

from django.urls import get_resolver
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
import traceback

User = get_user_model()

# Get resolver
resolver = get_resolver()

print('=' * 70)
print('Django URLconf Resolver Analysis')
print('=' * 70)

# Test URL resolution directly
from django.urls import resolve

print('\nDirect URL Resolver Test:')
try:
    match = resolve('/api/tasks/export/')
    print(f'[OK] /api/tasks/export/ resolves to:')
    print(f'  - View: {match.func}')
    print(f'  - Name: {match.url_name}')
except Exception as e:
    print(f'[ERROR] {e}')

try:
    match = resolve('/api/analytics/export/')
    print(f'[OK] /api/analytics/export/ resolves to:')
    print(f'  - View: {match.func}')
    print(f'  - Name: {match.url_name}')
except Exception as e:
    print(f'[ERROR] {e}')

# Test with APIClient
print('\n' + '=' * 70)
print('APIClient Test (Test Framework)')
print('=' * 70)

user, _ = User.objects.get_or_create(
    username='testuser',
    defaults={'email': 'test@example.com', 'password': 'test'}
)

client = APIClient()
client.force_authenticate(user=user)

print('\n1. GET /api/tasks/export/?format=csv')
response = client.get('/api/tasks/export/?format=csv&period=7')
print(f'   Status: {response.status_code}')
if response.status_code != 200:
    try:
        print(f'   Response: {response.data}')
    except:
        print(f'   Response: {response.content[:200]}')

print('\n2. GET /api/analytics/export/?format=csv')
response = client.get('/api/analytics/export/?format=csv&period=7')
print(f'   Status: {response.status_code}')
if response.status_code != 200:
    try:
        print(f'   Response: {response.data}')
    except:
        print(f'   Response: {response.content[:200]}')

print('\n' + '=' * 70)
print('URL Patterns in Registry:')
print('=' * 70)

from django.urls import get_URLconf
urlconf = get_URLconf()
print(f'Using URLconf: {urlconf}')

# List all patterns
from django.urls.resolvers import URLPattern, URLResolver

def print_patterns(patterns, prefix=''):
    for pattern in patterns:
        if isinstance(pattern, URLResolver):
            print(f'{prefix}{pattern.pattern} -> include()')
            # Recursively print sub-patterns
            if hasattr(pattern, 'url_patterns'):
                print_patterns(pattern.url_patterns, prefix + '  ')
        elif isinstance(pattern, URLPattern):
            name = pattern.callback.__name__ if hasattr(pattern.callback, '__name__') else str(pattern.callback)
            print(f'{prefix}{pattern.pattern} -> {name}')

patterns = resolver.url_patterns
print('\nMain URL patterns:')
print_patterns(patterns)
