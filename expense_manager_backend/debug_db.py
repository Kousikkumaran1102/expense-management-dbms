import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'expense_manager_backend.settings')
django.setup()

from api.models import User, Transaction

print('Users:')
for u in User.objects.all():
    print(f'- id={u.id}, name={u.name}, email={u.email}, uid={u.uid}, password_set={bool(u.password)}')

print('\nTransactions:')
for t in Transaction.objects.all():
    # The transactions table uses `userId` (varchar)
    print(f'- id={t.id}, userId={t.userId}, amount={t.amount}, category={t.category}, description={t.description}, date={t.date}')

print('\nCounts: users=', User.objects.count(), 'transactions=', Transaction.objects.count())
