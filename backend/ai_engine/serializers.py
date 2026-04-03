from rest_framework import serializers
from .models import AIInsight, ProductivityLog


class AIInsightSerializer(serializers.ModelSerializer):
    task_title = serializers.CharField(source='task.title', read_only=True)

    class Meta:
        model = AIInsight
        fields = ('id', 'insight_type', 'message', 'score', 'is_read', 'is_dismissed', 'task_title', 'created_at')
        read_only_fields = ('id', 'created_at', 'task_title')


class ProductivityLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductivityLog
        fields = ('id', 'date', 'tasks_completed', 'tasks_created', 'focus_minutes', 'productivity_score', 'created_at')
        read_only_fields = ('id', 'created_at')


class AIAnalysisResultSerializer(serializers.Serializer):
    deadline_risks = serializers.ListField(child=serializers.DictField())
    recommendations = serializers.ListField(child=serializers.DictField())
    workload = serializers.DictField()
    productivity_tip = serializers.CharField()
    insights_generated = serializers.IntegerField()
