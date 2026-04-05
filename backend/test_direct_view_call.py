#!/usr/bin/env python
import os
os.environ['DJANGO_SETTINGS_MODULE'] = 'TaskNova.settings'
import django
django.setup()

from django.test import RequestFactory
from django.contrib.auth import get_user_model

# Get the view
from tasks.views import TaskExportView

User = get_user_model()
user, _ = User.objects.get_or_create(username='testuser', defaults={'email': 'test@example.com'})

# Create a request
factory = RequestFactory()
request = factory.get('/api/tasks/export/?format=csv&period=7')
request.user = user

# Call the view directly
view = TaskExportView.as_view()
try:
    response = view(request)
    print(f'View returned: {response.status_code}')
    headers = dict(response.items())
    print(f'Content-Type: {headers.get("Content-Type", "unknown")}')
    if response.status_code == 200:
        print('SUCCESS! View works when called directly!')
    else:
        # Print the response content to see what the error is
        try:
            content = response.content.decode()
            print(f'Response content: {content[:500]}')
        except:
            print(f'Response content (raw): {response.content[:500]}')
except Exception as e:
    print(f'Error calling view: {e}')
    import traceback
    traceback.print_exc()
