#!/usr/bin/env python
import os
os.environ['DJANGO_SETTINGS_MODULE'] = 'TaskNova.settings'
import django
django.setup()

from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from django.test.client import Client as DjangoTestClient

User = get_user_model()

# Create test user
user, _ = User.objects.get_or_create(
    username='testuser',
    defaults={'email': 'test@example.com', 'password': 'test'}
)

# Test 1: Regular Django Test Client
print('1. Django Test Client (unauthenticated):')
client = DjangoTestClient()
try:
    response = client.get('/api/tasks/export/?format=csv')
    print(f'   Status: {response.status_code}')
    print(f'   Response: {response.content[:100]}')
except Exception as e:
    print(f'   Error: {e}')

# Test 2: DRF APIClient without authentication
print('\n2. DRF APIClient (unauthenticated):')
api_client = APIClient()
try:
    response = api_client.get('/api/tasks/export/?format=csv')
    print(f'   Status: {response.status_code}')
    print(f'   Response: {response.data if hasattr(response, "data") else response.content[:100]}')
except Exception as e:
    print(f'   Error: {e}')

# Test 3: DRF APIClient with authentication
print('\n3. DRF APIClient (authenticated):')
api_client.force_authenticate(user=user)
try:
    response = api_client.get('/api/tasks/export/?format=csv')
    print(f'   Status: {response.status_code}')
    if response.status_code == 200:
        print(f'   SUCCESS! Got CSV data')
    else:
        print(f'   Response: {response.data if hasattr(response, "data") else response.content[:100]}')
except Exception as e:
    print(f'   Error: {e}')
