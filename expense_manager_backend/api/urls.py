from django.urls import path
from . import views

urlpatterns = [
    # User routes (with and without trailing slashes)
    path('users/register/', views.register_user, name='register_user'),
    path('users/register', views.register_user, name='register_user_no_slash'),
    path('users/login/', views.login_user, name='login_user'),
    path('users/login', views.login_user, name='login_user_no_slash'),
    
    # Transaction routes (with and without trailing slashes)
    path('transactions/', views.add_transaction, name='add_transaction'),
    path('transactions', views.add_transaction, name='add_transaction_no_slash'),
    path('transactions/<int:user_id>/', views.get_transactions_by_user, name='get_transactions_by_user'),
    path('transactions/<int:user_id>', views.get_transactions_by_user, name='get_transactions_by_user_no_slash'),
    # Transaction detail routes for update/delete
    path('transactions/item/<int:tx_id>/', views.transaction_detail, name='transaction_detail'),
    path('transactions/item/<int:tx_id>', views.transaction_detail, name='transaction_detail_no_slash'),
]
