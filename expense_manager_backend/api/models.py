from django.db import models
from django.contrib.auth.hashers import make_password, check_password

class User(models.Model):
    id = models.AutoField(primary_key=True)
    uid = models.CharField(max_length=255, null=True, blank=True, help_text="Firebase UID for Google login")
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=255, null=True, blank=True)
    # The MySQL table was created manually and uses camelCase column names
    # (createdAt/updatedAt) that are NOT nullable. Map optional timestamp
    # fields to those column names and allow nulls so inserts from Django
    # won't fail when values are omitted.
    createdAt = models.DateTimeField(auto_now_add=True, null=True, blank=True, db_column='createdAt')
    updatedAt = models.DateTimeField(auto_now=True, null=True, blank=True, db_column='updatedAt')
    
    class Meta:
        db_table = 'users'
    
    def save(self, *args, **kwargs):
        # Hash password if it's provided and not already hashed
        if self.password and not self.password.startswith('pbkdf2_'):
            self.password = make_password(self.password)
        super().save(*args, **kwargs)
    
    def check_password(self, raw_password):
        """Check if the provided password matches the stored password"""
        if not self.password:
            return False
        return check_password(raw_password, self.password)
    
    def __str__(self):
        return self.email

class Transaction(models.Model):
    # The existing MySQL `transactions` table uses a varchar `userId` column
    # (created outside Django). Map to that column rather than a ForeignKey to
    # avoid schema mismatch. The application will store the user's id (or uid)
    # as a string in this field.
    userId = models.CharField(max_length=255, db_column='userId')
    amount = models.FloatField()
    category = models.CharField(max_length=255)
    description = models.CharField(max_length=255)
    date = models.DateField(null=True, blank=True)

    class Meta:
        db_table = 'transactions'
        ordering = ['-date']

    def __str__(self):
        return f"{self.description} - ${self.amount}"
