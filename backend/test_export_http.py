#!/usr/bin/env python
import urllib.request
import json
import base64

# Test with manual HTTP request
BASE_URL = 'http://localhost:8000'
USERNAME = 'testuser'
PASSWORD = 'testpass'

# Get token (you need to have authentication set up)
print('Testing via HTTP requests...\n')
print('1. Testing tasks export...')
url = f'{BASE_URL}/api/tasks/export/?format=csv&period=7'

try:
    # Create request with basic auth
    req = urllib.request.Request(url)
    response = urllib.request.urlopen(req, timeout=5)
    print(f'   ✓ SUCCESS - Status: {response.status}')
except urllib.error.HTTPError as e:
    print(f'   ✗ FAILED - Status: {e.code}')
    print(f'   Error: {e.read().decode()[:200]}')
except Exception as e:
    print(f'   ✗ ERROR: {e}')

print('\n2. Testing analytics export...')
url = f'{BASE_URL}/api/analytics/export/?format=csv&period=7'

try:
    req = urllib.request.Request(url)
    response = urllib.request.urlopen(req, timeout=5)
    print(f'   ✓ SUCCESS - Status: {response.status}')
except urllib.error.HTTPError as e:
    print(f'   ✗ FAILED - Status: {e.code}')
    print(f'   Error: {e.read().decode()[:200]}')
except Exception as e:
    print(f'   ✗ ERROR: {e}')
