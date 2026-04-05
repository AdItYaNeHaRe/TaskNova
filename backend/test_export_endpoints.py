#!/usr/bin/env python
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'TaskNova.settings')
django.setup()

from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

User = get_user_model()

# Create test user
user, created = User.objects.get_or_create(
    username='testuser',
    defaults={'email': 'test@example.com'}
)

# Test endpoints
client = APIClient()
client.force_authenticate(user=user)

print('=' * 60)
print('Testing Export Endpoints')
print('=' * 60)

print('\n1. Testing /api/tasks/export/?format=csv')
try:
    response = client.get('/api/tasks/export/?format=csv&period=7')
    print(f'   Status: {response.status_code}')
    if response.status_code == 200:
        print(f'   ✓ SUCCESS - Got CSV response')
    else:
        error_msg = response.data if hasattr(response, 'data') else str(response.content[:200])
        print(f'   ✗ FAILED - Error: {error_msg}')
except Exception as e:
    print(f'   ✗ EXCEPTION: {e}')

print('\n2. Testing /api/analytics/export/?format=csv')
try:
    response = client.get('/api/analytics/export/?format=csv&period=7')
    print(f'   Status: {response.status_code}')
    if response.status_code == 200:
        print(f'   ✓ SUCCESS - Got CSV response')
    else:
        error_msg = response.data if hasattr(response, 'data') else str(response.content[:200])
        print(f'   ✗ FAILED - Error: {error_msg}')
except Exception as e:
    print(f'   ✗ EXCEPTION: {e}')

print('\n' + '=' * 60)
