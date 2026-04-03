from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.validators import MinValueValidator


class User(AbstractUser):
    email = models.EmailField(unique=True)
    bio = models.TextField(blank=True, default='')
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        return self.email

    @property
    def full_name(self):
        if self.first_name and self.last_name:
            return f"{self.first_name} {self.last_name}"
        return self.first_name or self.email.split('@')[0]

    @property
    def avatar_url(self):
        if self.avatar:
            return self.avatar.url
        return None


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    timezone = models.CharField(max_length=50, default='UTC')
    daily_task_goal = models.IntegerField(default=5, validators=[MinValueValidator(1)])
    productivity_score = models.FloatField(default=0.0)
    work_start_time = models.TimeField(blank=True, null=True)
    work_end_time = models.TimeField(blank=True, null=True)
    notification_preferences = models.JSONField(default=dict, blank=True)
    privacy_settings = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'User Profile'
        verbose_name_plural = 'User Profiles'

    def __str__(self):
        return f"Profile of {self.user.email}"

    def save(self, *args, **kwargs):
        # Set default notification preferences if empty
        if not self.notification_preferences:
            self.notification_preferences = {
                "email_due_reminders": True,
                "email_daily_digest": False,
                "email_weekly_summary": True,
                "email_overdue_alerts": True,
                "inapp_completion": True,
                "inapp_ai_insights": True,
                "inapp_streak_milestones": True,
                "reminder_hours_before": 24,
                "digest_time": "08:00"
            }
        # Set default privacy settings if empty
        if not self.privacy_settings:
            self.privacy_settings = {
                "allow_analytics": True,
                "include_benchmarks": False,
                "store_history": True
            }
        super().save(*args, **kwargs)
