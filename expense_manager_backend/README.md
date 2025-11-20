# Django Expense Manager Backend

This is a Django REST API backend for the Expense Manager application, converted from the original JavaScript/Node.js backend.

## Features

- User registration and authentication (supports both normal and Google login)
- Transaction management (add and retrieve transactions)
- RESTful API endpoints
- CORS enabled for frontend integration
- SQLite database (can be configured for MySQL)

## API Endpoints

### User Management
- `POST /api/v1/users/register/` - Register a new user
- `POST /api/v1/users/login/` - Login user (supports normal and Google login)

### Transaction Management
- `POST /api/v1/transactions/` - Add a new transaction
- `GET /api/v1/transactions/{user_id}/` - Get all transactions for a user

## Installation and Setup

1. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run Migrations**
   ```bash
   python manage.py migrate
   ```

3. **Start the Server**
   ```bash
   python manage.py runserver
   ```

4. **Test the API**
   ```bash
   python test_api.py
   ```

## Database Configuration

The default configuration uses SQLite. To use MySQL, update the `DATABASES` setting in `settings.py`:

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'expense_manager',
        'USER': 'your_username',
        'PASSWORD': 'your_password',
        'HOST': 'localhost',
        'PORT': '3306',
    }
}
```

## API Usage Examples

### Register User
```bash
curl -X POST http://localhost:8000/api/v1/users/register/ \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com", "password": "password123"}'
```

### Login User
```bash
curl -X POST http://localhost:8000/api/v1/users/login/ \
  -H "Content-Type: application/json" \
  -d '{"email": "john@example.com", "password": "password123"}'
```

### Add Transaction
```bash
curl -X POST http://localhost:8000/api/v1/transactions/ \
  -H "Content-Type: application/json" \
  -d '{"userId": 1, "amount": 50.00, "category": "Food", "description": "Lunch", "date": "2025-10-27"}'
```

### Get Transactions
```bash
curl -X GET http://localhost:8000/api/v1/transactions/1/
```

## Original JavaScript Backend

This Django backend replicates the functionality of the original JavaScript backend with the following mappings:

- **Models**: `User` and `Transaction` models with the same fields
- **Controllers**: API views that handle the same business logic
- **Routes**: RESTful endpoints matching the original API structure
- **Authentication**: Password hashing and user management
- **Database**: SQLite (configurable to MySQL)

The API responses maintain the same structure as the original JavaScript backend for seamless frontend integration.
