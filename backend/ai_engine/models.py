from django.db import models
from django.contrib.auth import get_user_model
from tasks.models import Task

User = get_user_model()


class AIInsight(models.Model):
    INSIGHT_TYPES = [
        ('priority_suggestion', 'Priority Suggestion'),
        ('deadline_risk', 'Deadline Risk'),
        ('productivity_tip', 'Productivity Tip'),
        ('recommendation', 'Recommendation'),
        ('workload_warning', 'Workload Warning'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ai_insights')
    task = models.ForeignKey(Task, on_delete=models.CASCADE, null=True, blank=True, related_name='ai_insights')
    insight_type = models.CharField(max_length=50, choices=INSIGHT_TYPES)
    message = models.TextField()
    score = models.FloatField(default=0.0)
    is_read = models.BooleanField(default=False)
    is_dismissed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.insight_type} - {self.user.email}"


class ProductivityLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='productivity_logs')
    date = models.DateField()
    tasks_completed = models.IntegerField(default=0)
    tasks_created = models.IntegerField(default=0)
    focus_minutes = models.IntegerField(default=0)
    productivity_score = models.FloatField(default=0.0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'date')
        ordering = ['-date']

    def __str__(self):
        return f"{self.user.email} - {self.date}"
