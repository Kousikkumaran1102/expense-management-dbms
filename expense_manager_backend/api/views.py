from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.contrib.auth.hashers import check_password
from .models import User, Transaction
from .serializers import UserSerializer, UserRegistrationSerializer, TransactionSerializer

import logging

logger = logging.getLogger(__name__)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    """Register a new user"""
    try:
        data = request.data
        logger.debug('Register payload: %s', data)

        # Use serializer for validation and creation
        serializer = UserRegistrationSerializer(data=data)
        if serializer.is_valid():
            user = serializer.save()
            logger.info('User created: %s (%s)', user.email, user.id)
            return Response({
                'success': True,
                'user': UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)

        logger.warning('Register validation failed: %s', serializer.errors)
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        logger.exception('Register error')
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_user(request):
    """Login user (supports normal and Google login)"""
    try:
        data = request.data
        logger.debug('Login payload: %s', data)

        email = data.get('email')
        password = data.get('password')
        uid = data.get('uid')  # For Google login
        name = data.get('name')  # For Google login

        user = None

        if uid:
            # Google login: prefer lookup by uid, fallback to email
            try:
                user = User.objects.get(uid=uid)
            except User.DoesNotExist:
                try:
                    user = User.objects.get(email=email)
                except User.DoesNotExist:
                    # Auto-register for Google login
                    user = User.objects.create(
                        name=name or (email.split('@')[0] if email else 'GoogleUser'),
                        email=email,
                        uid=uid,
                        password=None,
                    )

        elif password:
            # Normal password login
            try:
                user = User.objects.get(email=email)
                if not user.check_password(password):
                    logger.info('Invalid password for %s', email)
                    user = None
            except User.DoesNotExist:
                logger.info('User not found for email %s', email)
                user = None

        if not user:
            return Response({
                'success': False,
                'message': 'User not found or invalid credentials'
            }, status=status.HTTP_404_NOT_FOUND)

        return Response({
            'success': True,
            'user': UserSerializer(user).data
        }, status=status.HTTP_200_OK)

    except Exception as e:
        logger.exception('Login error')
        return Response({
            'success': False,
            'error': str(e)
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def add_transaction(request):
    """Add a new transaction"""
    try:
        data = request.data
        logger.debug('Add transaction payload: %s', data)

        # Accept either userId or uid from the client
        user_id = data.get('userId')
        uid = data.get('uid')

        user = None
        if user_id:
            try:
                user = User.objects.get(id=user_id)
            except User.DoesNotExist:
                return Response({'message': 'User not found (by id)'}, status=status.HTTP_404_NOT_FOUND)
        elif uid:
            try:
                user = User.objects.get(uid=uid)
            except User.DoesNotExist:
                return Response({'message': 'User not found (by uid)'}, status=status.HTTP_404_NOT_FOUND)
        else:
            return Response({'message': 'userId or uid is required'}, status=status.HTTP_400_BAD_REQUEST)

        # Create transaction: store the user's identifier (prefer uid, else id)
        user_identifier = user.uid if getattr(user, 'uid', None) else str(user.id)

        tx_data = {
            'userId': user_identifier,
            'amount': data.get('amount'),
            'category': data.get('category'),
            'description': data.get('description'),
            'date': data.get('date'),
        }

        serializer = TransactionSerializer(data=tx_data)
        if serializer.is_valid():
            transaction = serializer.save()
            logger.info('Transaction created for user %s: %s', user_identifier, transaction.id)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        else:
            logger.warning('Transaction validation failed: %s', serializer.errors)
            return Response({'success': False, 'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        logger.exception('Error adding transaction')
        return Response({
            'message': 'Error adding transaction',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_transactions_by_user(request, user_id):
    """Get all transactions for a specific user"""
    try:
        # Get user
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({
                'message': 'User not found'
            }, status=status.HTTP_404_NOT_FOUND)

        # Get transactions by matching the stored user identifier
        user_identifier = user.uid if getattr(user, 'uid', None) else str(user.id)
        transactions = Transaction.objects.filter(userId=user_identifier).order_by('-date')
        serializer = TransactionSerializer(transactions, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)

    except Exception as e:
        logger.exception('Error fetching transactions')
        return Response({
            'message': 'Error fetching transactions',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET', 'PUT', 'DELETE'])
def transaction_detail(request, tx_id):
    """Retrieve, update or delete a specific transaction by id."""
    try:
        try:
            tx = Transaction.objects.get(id=tx_id)
        except Transaction.DoesNotExist:
            return Response({'message': 'Transaction not found'}, status=status.HTTP_404_NOT_FOUND)

        if request.method == 'GET':
            serializer = TransactionSerializer(tx)
            return Response(serializer.data, status=status.HTTP_200_OK)

        if request.method == 'PUT':
            # Allow partial updates
            serializer = TransactionSerializer(tx, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                logger.info('Transaction %s updated', tx_id)
                return Response(serializer.data, status=status.HTTP_200_OK)
            else:
                logger.warning('Transaction update validation failed: %s', serializer.errors)
                return Response({'success': False, 'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        if request.method == 'DELETE':
            tx.delete()
            logger.info('Transaction %s deleted', tx_id)
            return Response({'success': True, 'message': 'Transaction deleted'}, status=status.HTTP_200_OK)

    except Exception as e:
        logger.exception('Error in transaction_detail')
        return Response({'message': 'Internal server error', 'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
