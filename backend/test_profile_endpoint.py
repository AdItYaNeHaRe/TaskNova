#!/usr/bin/env python
import os
import django
import sys

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'TaskNova.settings')
django.setup()

from users.models import User
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.test import APIClient
from django.test import Client as DjangoClient

# Get the first user
users = User.objects.all()[:1]
if not users:
    print("ERROR: No users found in database")
    print("Creating a test user...")
    user = User.objects.create_user(
        email='test@example.com',
        username='testuser',
        password='testpass123',
        first_name='Test',
        last_name='User'
    )
else:
    user = users[0]

# Generate token
refresh = RefreshToken.for_user(user)
access_token = str(refresh.access_token)

print(f"Testing endpoint with user: {user.email}")
print(f"Access Token: {access_token[:50]}...")

# Test the endpoint
client = APIClient()
client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')

try:
    response = client.get('/api/auth/profile/')
    print(f"\nResponse Status: {response.status_code}")
    print(f"Response Data: {response.json()}")
except Exception as e:
    print(f"ERROR: {e}")
    import traceback
    traceback.print_exc()
