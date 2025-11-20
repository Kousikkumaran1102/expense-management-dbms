from rest_framework import serializers
from .models import User, Transaction

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'uid']
        extra_kwargs = {
            'password': {'write_only': True}
        }

class UserRegistrationSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['name', 'email', 'password', 'uid']
        extra_kwargs = {
            'password': {'write_only': True}
        }
    
    def create(self, validated_data):
        # The project uses a simple custom User model (not Django's AbstractUser),
        # so there is no `create_user` manager method. Create the user directly.
        user = User.objects.create(**validated_data)
        return user

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        # The transactions table uses `userId` (varchar) rather than a FK column.
        fields = ['id', 'userId', 'amount', 'category', 'description', 'date']

    def create(self, validated_data):
        # Ensure userId is present
        user_id = validated_data.get('userId')
        if not user_id:
            raise serializers.ValidationError({'userId': 'This field is required.'})
        return Transaction.objects.create(**validated_data)
