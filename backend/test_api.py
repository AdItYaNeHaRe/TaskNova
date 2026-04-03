#!/usr/bin/env python
"""
TaskNova API Test Suite
This script tests all authentication endpoints to ensure everything is working correctly.
Run it from the backend directory: python test_api.py
"""

import requests
import json
import sys
from datetime import datetime

API_BASE_URL = "http://127.0.0.1:8000/api/auth"
TIMEOUT = 5

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'
    BOLD = '\033[1m'

def log_header(text):
    print(f"\n{Colors.BOLD}{Colors.BLUE}{'=' * 70}{Colors.END}")
    print(f"{Colors.BOLD}{Colors.BLUE}{text.center(70)}{Colors.END}")
    print(f"{Colors.BOLD}{Colors.BLUE}{'=' * 70}{Colors.END}\n")

def log_test(number, name):
    print(f"{Colors.BOLD}{Colors.BLUE}[TEST {number}]{Colors.END} {name}")

def log_success(message):
    print(f"  {Colors.GREEN}✓ SUCCESS:{Colors.END} {message}")

def log_error(message):
    print(f"  {Colors.RED}✗ ERROR:{Colors.END} {message}")

def log_info(message):
    print(f"  {Colors.YELLOW}ℹ INFO:{Colors.END} {message}")

def test_1_connectivity():
    """Test if backend server is running"""
    log_test(1, "Server Connectivity")
    try:
        response = requests.get(f"{API_BASE_URL}/login/", timeout=TIMEOUT)
        log_success("Backend server is running")
        return True
    except requests.exceptions.ConnectionError:
        log_error("Backend server is NOT running!")
        log_error("Start it with: python manage.py runserver")
        return False
    except Exception as e:
        log_error(f"Connection failed: {e}")
        return False

def test_2_registration():
    """Test user registration"""
    log_test(2, "User Registration")

    test_email = f"test_{datetime.now().timestamp()}@example.com"
    reg_data = {
        "first_name": "Test",
        "last_name": "User",
        "email": test_email,
        "password": "TestPass123!",
        "confirm_password": "TestPass123!"
    }

    try:
        response = requests.post(f"{API_BASE_URL}/register/", json=reg_data, timeout=TIMEOUT)

        if response.status_code == 201:
            resp = response.json()
            log_success(f"Registration successful")
            log_info(f"User ID: {resp['user']['id']}")
            log_info(f"Email: {resp['user']['email']}")
            log_info(f"Tokens issued: {bool(resp.get('access') and resp.get('refresh'))}")
            return True, test_email, reg_data['password'], resp.get('access'), resp.get('refresh')
        else:
            log_error(f"Registration failed with status {response.status_code}")
            log_error(f"Response: {response.json()}")
            return False, test_email, reg_data['password'], None, None
    except Exception as e:
        log_error(f"Registration error: {e}")
        return False, test_email, reg_data['password'], None, None

def test_3_login(email, password):
    """Test user login"""
    log_test(3, "User Login")

    login_data = {
        "email": email,
        "password": password
    }

    try:
        response = requests.post(f"{API_BASE_URL}/login/", json=login_data, timeout=TIMEOUT)

        if response.status_code == 200:
            resp = response.json()
            log_success("Login successful")
            log_info(f"Email: {resp['user']['email']}")
            log_info(f"Tokens issued: {bool(resp.get('access') and resp.get('refresh'))}")
            return True, resp.get('access'), resp.get('refresh')
        else:
            log_error(f"Login failed with status {response.status_code}")
            log_error(f"Response: {response.json()}")
            return False, None, None
    except Exception as e:
        log_error(f"Login error: {e}")
        return False, None, None

def test_4_invalid_registration():
    """Test registration with missing email"""
    log_test(4, "Invalid Registration (Missing Email)")

    invalid_data = {
        "password": "TestPass123!",
        "confirm_password": "TestPass123!",
        "first_name": "Test"
    }

    try:
        response = requests.post(f"{API_BASE_URL}/register/", json=invalid_data, timeout=TIMEOUT)

        if response.status_code == 400:
            log_success("Correctly rejected invalid data")
            log_info(f"Error message: {response.json()}")
            return True
        else:
            log_error(f"Expected 400 but got {response.status_code}")
            return False
    except Exception as e:
        log_error(f"Test error: {e}")
        return False

def test_5_invalid_login():
    """Test login with wrong password"""
    log_test(5, "Invalid Login (Wrong Password)")

    # Use a non-existent user
    login_data = {
        "email": "nonexistent@example.com",
        "password": "WrongPassword123!"
    }

    try:
        response = requests.post(f"{API_BASE_URL}/login/", json=login_data, timeout=TIMEOUT)

        if response.status_code == 400:
            log_success("Correctly rejected invalid credentials")
            log_info(f"Error message: {response.json()}")
            return True
        else:
            log_error(f"Expected 400 but got {response.status_code}")
            return False
    except Exception as e:
        log_error(f"Test error: {e}")
        return False

def test_6_profile(access_token):
    """Test getting user profile"""
    log_test(6, "Get User Profile")

    if not access_token:
        log_error("No access token available")
        return False

    headers = {"Authorization": f"Bearer {access_token}"}

    try:
        response = requests.get(f"{API_BASE_URL}/profile/", headers=headers, timeout=TIMEOUT)

        if response.status_code == 200:
            resp = response.json()
            log_success("Profile retrieval successful")
            log_info(f"Timezone: {resp.get('timezone')}")
            log_info(f"Daily task goal: {resp.get('daily_task_goal')}")
            log_info(f"Productivity score: {resp.get('productivity_score')}")
            return True
        else:
            log_error(f"Profile request failed with status {response.status_code}")
            log_error(f"Response: {response.json()}")
            return False
    except Exception as e:
        log_error(f"Profile request error: {e}")
        return False

def test_7_unauthorized_access():
    """Test unauthorized access without token"""
    log_test(7, "Unauthorized Access Protection")

    try:
        response = requests.get(f"{API_BASE_URL}/profile/", timeout=TIMEOUT)

        if response.status_code in [401, 403]:
            log_success("Correctly blocked unauthorized access")
            return True
        else:
            log_error(f"Expected 401/403 but got {response.status_code}")
            return False
    except Exception as e:
        log_error(f"Test error: {e}")
        return False

def main():
    log_header("TaskNova API Test Suite")

    results = []

    # Test 1: Connectivity
    if not test_1_connectivity():
        sys.exit(1)
    results.append(("Server Connectivity", True))

    # Test 2: Registration
    success, email, password, access, refresh = test_2_registration()
    results.append(("User Registration", success))

    # Test 3: Login
    if success:
        success, new_access, new_refresh = test_3_login(email, password)
        results.append(("User Login", success))
        access_token = new_access
    else:
        log_info("Skipping login test due to registration failure")
        results.append(("User Login", False))
        access_token = None

    # Test 4: Invalid Registration
    success = test_4_invalid_registration()
    results.append(("Invalid Registration Handling", success))

    # Test 5: Invalid Login
    success = test_5_invalid_login()
    results.append(("Invalid Login Handling", success))

    # Test 6: Profile (requires token)
    if access_token:
        success = test_6_profile(access_token)
        results.append(("User Profile Access", success))
    else:
        log_info("Skipping profile test due to missing access token")
        results.append(("User Profile Access", False))

    # Test 7: Unauthorized Access
    success = test_7_unauthorized_access()
    results.append(("Unauthorized Access Protection", success))

    # Summary
    log_header("Test Summary")
    print(f"{'Test Name':<40} {'Status':<20}")
    print(f"{'-' * 60}")

    passed = 0
    failed = 0

    for test_name, success in results:
        status = f"{Colors.GREEN}PASSED{Colors.END}" if success else f"{Colors.RED}FAILED{Colors.END}"
        print(f"{test_name:<40} {status}")
        if success:
            passed += 1
        else:
            failed += 1

    print(f"{'-' * 60}")
    total = passed + failed
    percentage = (passed / total * 100) if total > 0 else 0

    if failed == 0:
        print(f"{Colors.GREEN}{Colors.BOLD}All tests passed! ({passed}/{total} - {percentage:.0f}%){Colors.END}")
    else:
        print(f"{Colors.YELLOW}{Colors.BOLD}{passed}/{total} tests passed ({percentage:.0f}%){Colors.END}")

    print()

if __name__ == "__main__":
    main()
