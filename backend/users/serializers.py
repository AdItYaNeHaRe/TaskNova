from rest_framework import serializers
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
import re
from .models import User, UserProfile


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()
    avatar_url = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = ('id', 'email', 'first_name', 'last_name', 'full_name', 'bio', 'avatar', 'avatar_url', 'created_at')
        read_only_fields = ('id', 'created_at')


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, min_length=8)
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ('email', 'password', 'confirm_password', 'first_name', 'last_name')

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email is already registered.")
        return value

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return data

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        # Auto-generate username from email (use email prefix)
        email = validated_data.get('email', '')
        username = email.split('@')[0]

        # Ensure unique username by appending numbers if needed
        base_username = username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base_username}{counter}"
            counter += 1

        validated_data['username'] = username
        user = User.objects.create_user(**validated_data)
        UserProfile.objects.create(user=user)
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        email = data.get('email')
        password = data.get('password')

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError("Invalid email or password.")

        # Manually check password instead of using authenticate()
        # This is necessary because of the custom User model with USERNAME_FIELD = 'email'
        if not user.check_password(password):
            raise serializers.ValidationError("Invalid email or password.")

        if not user.is_active:
            raise serializers.ValidationError("This account is inactive.")

        data['user'] = user
        return data


class ProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    avatar_url = serializers.SerializerMethodField()
    total_tasks = serializers.SerializerMethodField()
    completed_tasks = serializers.SerializerMethodField()
    completion_rate = serializers.SerializerMethodField()
    member_since = serializers.SerializerMethodField()
    timezone = serializers.SerializerMethodField()
    daily_goal = serializers.SerializerMethodField()
    work_start_time = serializers.SerializerMethodField()
    work_end_time = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'first_name', 'last_name', 'full_name',
            'bio', 'avatar', 'avatar_url',
            'timezone', 'daily_goal', 'work_start_time', 'work_end_time',
            'total_tasks', 'completed_tasks', 'completion_rate',
            'member_since', 'date_joined'
        ]
        read_only_fields = ['id', 'email', 'date_joined']

    def get_full_name(self, obj):
        return obj.full_name

    def get_avatar_url(self, obj):
        return obj.avatar_url

    def get_total_tasks(self, obj):
        return obj.tasks.count()

    def get_completed_tasks(self, obj):
        return obj.tasks.filter(status='completed').count()

    def get_completion_rate(self, obj):
        total = obj.tasks.count()
        if total == 0:
            return 0
        return round((obj.tasks.filter(status='completed').count() / total) * 100, 1)

    def get_member_since(self, obj):
        return obj.date_joined.strftime('%B %Y')

    def get_timezone(self, obj):
        try:
            return obj.profile.timezone
        except UserProfile.DoesNotExist:
            return 'UTC'

    def get_daily_goal(self, obj):
        try:
            return obj.profile.daily_task_goal
        except UserProfile.DoesNotExist:
            return 5

    def get_work_start_time(self, obj):
        try:
            return obj.profile.work_start_time
        except UserProfile.DoesNotExist:
            return None

    def get_work_end_time(self, obj):
        try:
            return obj.profile.work_end_time
        except UserProfile.DoesNotExist:
            return None


class ProfileUpdateSerializer(serializers.ModelSerializer):
    timezone = serializers.CharField(required=False, max_length=50)
    daily_goal = serializers.IntegerField(required=False, min_value=1, max_value=20)
    work_start_time = serializers.TimeField(required=False, allow_null=True)
    work_end_time = serializers.TimeField(required=False, allow_null=True)

    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'bio', 'timezone', 'daily_goal', 'work_start_time', 'work_end_time']

    def update(self, instance, validated_data):
        # Extract profile-related fields
        profile_data = {}
        for field in ['timezone', 'daily_goal', 'work_start_time', 'work_end_time']:
            if field in validated_data:
                if field == 'daily_goal':
                    profile_data['daily_task_goal'] = validated_data.pop(field)
                else:
                    profile_data[field] = validated_data.pop(field)

        # Update User fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        # Update UserProfile
        if profile_data:
            try:
                profile = instance.profile
            except UserProfile.DoesNotExist:
                profile = UserProfile.objects.create(user=instance)
            for attr, value in profile_data.items():
                setattr(profile, attr, value)
            profile.save()

        return instance


class AvatarUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['avatar']

    def validate_avatar(self, value):
        max_size = 2 * 1024 * 1024  # 2MB
        if value.size > max_size:
            raise serializers.ValidationError("Image must be under 2MB.")
        allowed = ['image/jpeg', 'image/png', 'image/webp']
        if value.content_type not in allowed:
            raise serializers.ValidationError("Only JPG, PNG, WEBP allowed.")
        return value


class NotificationPrefsSerializer(serializers.Serializer):
    email_due_reminders = serializers.BooleanField(required=False)
    email_daily_digest = serializers.BooleanField(required=False)
    email_weekly_summary = serializers.BooleanField(required=False)
    email_overdue_alerts = serializers.BooleanField(required=False)
    inapp_completion = serializers.BooleanField(required=False)
    inapp_ai_insights = serializers.BooleanField(required=False)
    inapp_streak_milestones = serializers.BooleanField(required=False)
    reminder_hours_before = serializers.IntegerField(required=False)
    digest_time = serializers.TimeField(required=False)


class PrivacySettingsSerializer(serializers.Serializer):
    allow_analytics = serializers.BooleanField(required=False)
    include_benchmarks = serializers.BooleanField(required=False)
    store_history = serializers.BooleanField(required=False)


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True, required=True)
    new_password = serializers.CharField(write_only=True, required=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, required=True)

    def validate(self, data):
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return data

    def validate_new_password(self, value):
        if not re.search(r'[A-Z]', value):
            raise serializers.ValidationError("Password must contain at least one uppercase letter.")
        if not re.search(r'[0-9]', value):
            raise serializers.ValidationError("Password must contain at least one number.")
        return value


class UpdateProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('first_name', 'last_name', 'bio', 'avatar')


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ('timezone', 'daily_task_goal', 'productivity_score', 'work_start_time', 'work_end_time')


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        email = data.get('email')
        password = data.get('password')

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError("Invalid email or password.")

        # Manually check password instead of using authenticate()
        # This is necessary because of the custom User model with USERNAME_FIELD = 'email'
        if not user.check_password(password):
            raise serializers.ValidationError("Invalid email or password.")

        if not user.is_active:
            raise serializers.ValidationError("This account is inactive.")

        data['user'] = user
        return data


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, min_length=8)

    def validate(self, data):
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return data


class UpdateProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('first_name', 'last_name', 'bio', 'avatar')
