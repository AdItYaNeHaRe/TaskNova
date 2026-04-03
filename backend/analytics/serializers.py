from rest_framework import serializers
from .models import DailyReport, WeeklyReport, StreakLog


class DailyReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyReport
        fields = (
            'id', 'date', 'tasks_created', 'tasks_completed', 'tasks_overdue',
            'avg_completion_time_minutes', 'productivity_score', 'most_productive_category', 'created_at'
        )
        read_only_fields = ('id', 'created_at')


class WeeklyReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = WeeklyReport
        fields = (
            'id', 'week_start', 'week_end', 'total_tasks_completed', 'total_tasks_created',
            'completion_rate', 'avg_daily_productivity', 'best_day', 'total_focus_minutes', 'created_at'
        )
        read_only_fields = ('id', 'created_at')


class StreakLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = StreakLog
        fields = ('date', 'tasks_completed', 'is_active_day')


class StreakSerializer(serializers.Serializer):
    current_streak = serializers.IntegerField()
    best_streak = serializers.IntegerField()
    last_active_date = serializers.DateField(allow_null=True)
    last_7_days = StreakLogSerializer(many=True)


class AnalyticsOverviewSerializer(serializers.Serializer):
    total_completed = serializers.IntegerField()
    daily_average = serializers.FloatField()
    completion_rate = serializers.FloatField()
    time_spent_total = serializers.IntegerField()
    vs_previous = serializers.DictField()


class TrendDataSerializer(serializers.Serializer):
    date = serializers.DateField()
    count = serializers.IntegerField()


class CategoryPerformanceSerializer(serializers.Serializer):
    category_name = serializers.CharField()
    color = serializers.CharField()
    completed = serializers.IntegerField()
    total = serializers.IntegerField()
    completion_rate = serializers.FloatField()


class PriorityDistributionSerializer(serializers.Serializer):
    priority = serializers.CharField()
    count = serializers.IntegerField()
    percentage = serializers.FloatField()


class PeakHoursSerializer(serializers.Serializer):
    hour = serializers.IntegerField()
    count = serializers.IntegerField()
    label = serializers.CharField()


class CompletionTrendSerializer(serializers.Serializer):
    date = serializers.DateField()
    tasks_completed = serializers.IntegerField()
    tasks_created = serializers.IntegerField()
    completion_rate = serializers.FloatField()


class CategoryBreakdownSerializer(serializers.Serializer):
    category_name = serializers.CharField()
    color = serializers.CharField()
    task_count = serializers.IntegerField()
    completed_count = serializers.IntegerField()
    completion_rate = serializers.FloatField()


class PriorityDistributionLegacySerializer(serializers.Serializer):
    low = serializers.IntegerField()
    medium = serializers.IntegerField()
    high = serializers.IntegerField()
    urgent = serializers.IntegerField()


class DashboardSummarySerializer(serializers.Serializer):
    total_tasks = serializers.IntegerField()
    completed_today = serializers.IntegerField()
    completion_rate_overall = serializers.FloatField()
    current_streak = serializers.IntegerField()
    workload_level = serializers.CharField()
    workload_score = serializers.IntegerField()
    productivity_score = serializers.FloatField()
    overdue_count = serializers.IntegerField()
    due_today_count = serializers.IntegerField()
    daily_goal = serializers.IntegerField()


class AIAnalysisResultSerializer(serializers.Serializer):
    analysis_complete = serializers.BooleanField()
    timestamp = serializers.DateTimeField()
    insights_generated = serializers.IntegerField()
    recommendations_count = serializers.IntegerField()

