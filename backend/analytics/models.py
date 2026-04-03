from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()


class StreakLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='streak_logs')
    date = models.DateField()
    tasks_completed = models.IntegerField(default=0)
    is_active_day = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'date')
        ordering = ['-date']
        verbose_name = 'Streak Log'
        verbose_name_plural = 'Streak Logs'

    def __str__(self):
        return f"Streak - {self.user.email} ({self.date})"


class DailyReport(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='daily_reports')
    date = models.DateField()
    tasks_created = models.IntegerField(default=0)
    tasks_completed = models.IntegerField(default=0)
    tasks_overdue = models.IntegerField(default=0)
    avg_completion_time_minutes = models.FloatField(default=0.0)
    productivity_score = models.FloatField(default=0.0)
    most_productive_category = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'date')
        ordering = ['-date']

    def __str__(self):
        return f"Daily Report - {self.user.email} ({self.date})"


class WeeklyReport(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='weekly_reports')
    week_start = models.DateField()
    week_end = models.DateField()
    total_tasks_completed = models.IntegerField(default=0)
    total_tasks_created = models.IntegerField(default=0)
    completion_rate = models.FloatField(default=0.0)
    avg_daily_productivity = models.FloatField(default=0.0)
    best_day = models.CharField(max_length=20, blank=True)
    total_focus_minutes = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'week_start')
        ordering = ['-week_start']

    def __str__(self):
        return f"Weekly Report - {self.user.email} ({self.week_start} to {self.week_end})"
