#!/usr/bin/env python3
"""
Debug script to test user creation and login
"""
import requests
import json

BASE_URL = "http://127.0.0.1:8000/api/v1"

def test_user_flow():
    """Test complete user flow"""
    print("=== Testing User Flow ===\n")
    
    # 1. Register user
    print("1. Registering user...")
    register_data = {
        "name": "Test User",
        "email": "test@example.com",
        "password": "test123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/users/register", json=register_data)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 201:
            user_data = response.json()['user']
            user_id = user_data['id']
            print(f"✅ User registered with ID: {user_id}")
            
            # 2. Login user
            print("\n2. Logging in user...")
            login_data = {
                "email": "test@example.com",
                "password": "test123"
            }
            
            response = requests.post(f"{BASE_URL}/users/login", json=login_data)
            print(f"Status: {response.status_code}")
            print(f"Response: {response.json()}")
            
            if response.status_code == 200:
                user_data = response.json()['user']
                user_id = user_data['id']
                print(f"✅ User logged in with ID: {user_id}")
                
                # 3. Add transaction
                print(f"\n3. Adding transaction for user {user_id}...")
                transaction_data = {
                    "userId": user_id,
                    "amount": 100.0,
                    "category": "Food",
                    "description": "Test transaction",
                    "date": "2025-10-27"
                }
                
                response = requests.post(f"{BASE_URL}/transactions", json=transaction_data)
                print(f"Status: {response.status_code}")
                print(f"Response: {response.json()}")
                
                if response.status_code == 201:
                    print("✅ Transaction added successfully!")
                    
                    # 4. Get transactions
                    print(f"\n4. Getting transactions for user {user_id}...")
                    response = requests.get(f"{BASE_URL}/transactions/{user_id}")
                    print(f"Status: {response.status_code}")
                    print(f"Response: {response.json()}")
                    
                    if response.status_code == 200:
                        print("✅ Transactions retrieved successfully!")
                    else:
                        print("❌ Failed to retrieve transactions")
                else:
                    print("❌ Failed to add transaction")
            else:
                print("❌ Login failed")
        else:
            print("❌ Registration failed")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_user_flow()
