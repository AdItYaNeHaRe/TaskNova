#!/usr/bin/env python
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'TaskNova.settings')
django.setup()

# Clear URL resolver caches
from django.urls import clear_url_caches
clear_url_caches()

from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

User = get_user_model()

# After clearing caches, test again
user, _ = User.objects.get_or_create(
    username='testuser',
    defaults={' email': 'test@example.com'}
)

client = APIClient()
client.force_authenticate(user=user)

print('Testing after clearing URL caches...\n')

print('1. GET /api/tasks/export/?format=csv')
response = client.get('/api/tasks/export/?format=csv&period=7')
print(f'   Status: {response.status_code}')
if response.status_code == 200:
    print('   SUCCESS!')
else:
    print(f'   Error: {response.data}')

print('\n2. GET /api/analytics/export/?format=csv')
response = client.get('/api/analytics/export/?format=csv&period=7')
print(f'   Status: {response.status_code}')
if response.status_code == 200:
    print('   SUCCESS!')
else:
    print(f'   Error: {response.data}')
