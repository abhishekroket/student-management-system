from django.contrib.auth import password_validation
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from rest_framework import serializers

from accounts.models import User
from .models import Student


class StudentSerializer(serializers.ModelSerializer):
    # Login credentials are only used when creating a student.
    username = serializers.CharField(write_only=True, required=False, max_length=150)
    password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=8,
        style={'input_type': 'password'},
    )

    class Meta:
        model = Student
        fields = [
            'id',
            'username',
            'password',
            'roll_number',
            'full_name',
            'email',
            'phone',
            'course',
            'semester',
            'user',
        ]
        read_only_fields = ['id', 'user']

    def validate_username(self, value):
        value = value.strip()

        # Credentials are ignored on update, so only check uniqueness on create.
        if self.instance is None and User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError(
                'This username already exists. Please choose another username.'
            )
        return value

    def validate_password(self, value):
        try:
            password_validation.validate_password(value)
        except DjangoValidationError as error:
            raise serializers.ValidationError(list(error.messages))
        return value

    def validate(self, attrs):
        if self.instance is None:
            missing = {
                field: ['This field is required.']
                for field in ('username', 'password')
                if not attrs.get(field)
            }
            if missing:
                raise serializers.ValidationError(missing)
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        username = validated_data.pop('username')
        password = validated_data.pop('password')

        user = User.objects.create_user(
            username=username,
            password=password,
            email=validated_data['email'],
            role='student',
        )

        return Student.objects.create(user=user, **validated_data)

    def update(self, instance, validated_data):
        # Only student profile fields can change here.
        validated_data.pop('username', None)
        validated_data.pop('password', None)

        return super().update(instance, validated_data)
