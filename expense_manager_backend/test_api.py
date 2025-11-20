#!/usr/bin/env python3
"""
Test script for the Django Expense Manager API
"""
import requests
import json

BASE_URL = "http://127.0.0.1:8000/api/v1"

def test_register_user():
    """Test user registration"""
    print("Testing user registration...")
    url = f"{BASE_URL}/users/register/"
    data = {
        "name": "Test User",
        "email": "test@example.com",
        "password": "testpassword123"
    }
    
    try:
        response = requests.post(url, json=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None

def test_login_user():
    """Test user login"""
    print("\nTesting user login...")
    url = f"{BASE_URL}/users/login/"
    data = {
        "email": "test@example.com",
        "password": "testpassword123"
    }
    
    try:
        response = requests.post(url, json=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None

def test_add_transaction(user_id):
    """Test adding a transaction"""
    print(f"\nTesting add transaction for user {user_id}...")
    url = f"{BASE_URL}/transactions/"
    data = {
        "userId": user_id,
        "amount": 50.00,
        "category": "Food",
        "description": "Lunch at restaurant",
        "date": "2025-10-27"
    }
    
    try:
        response = requests.post(url, json=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None

def test_get_transactions(user_id):
    """Test getting transactions for a user"""
    print(f"\nTesting get transactions for user {user_id}...")
    url = f"{BASE_URL}/transactions/{user_id}/"
    
    try:
        response = requests.get(url)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None

if __name__ == "__main__":
    print("=== Django Expense Manager API Test ===\n")
    
    # Test user registration
    register_result = test_register_user()
    
    if register_result and register_result.get('success'):
        user_id = register_result['user']['id']
        print(f"✅ User registered successfully with ID: {user_id}")
        
        # Test user login
        login_result = test_login_user()
        
        if login_result and login_result.get('success'):
            print("✅ User login successful")
            
            # Test adding transaction
            transaction_result = test_add_transaction(user_id)
            
            if transaction_result:
                print("✅ Transaction added successfully")
                
                # Test getting transactions
                transactions_result = test_get_transactions(user_id)
                
                if transactions_result:
                    print("✅ Transactions retrieved successfully")
                    print(f"Total transactions: {len(transactions_result)}")
                else:
                    print("❌ Failed to retrieve transactions")
            else:
                print("❌ Failed to add transaction")
        else:
            print("❌ User login failed")
    else:
        print("❌ User registration failed")
    
    print("\n=== Test Complete ===")
