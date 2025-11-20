import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'expense_manager_backend.settings')
django.setup()
from django.db import connection

def show_columns(table):
    with connection.cursor() as c:
        c.execute(f"SHOW COLUMNS FROM `{table}`")
        rows = c.fetchall()
    print(f"Columns for {table}:")
    for row in rows:
        print(row)

if __name__ == '__main__':
    show_columns('users')
    print('\n')
    show_columns('transactions')
