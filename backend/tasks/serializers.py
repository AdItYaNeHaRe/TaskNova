from rest_framework import serializers
from django.utils import timezone
from django.core.exceptions import ValidationError as DjangoValidationError
import re
from .models import Category, Task, TaskComment


class CategoryDetailSerializer(serializers.ModelSerializer):
    task_count = serializers.SerializerMethodField()
    completed_count = serializers.SerializerMethodField()
    pending_count = serializers.SerializerMethodField()
    completion_rate = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            'id', 'name', 'color', 'icon', 'description',
            'task_count', 'completed_count', 'pending_count',
            'completion_rate', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_task_count(self, obj):
        return obj.tasks.count()

    def get_completed_count(self, obj):
        return obj.tasks.filter(status='completed').count()

    def get_pending_count(self, obj):
        return obj.tasks.exclude(status='completed').exclude(status='cancelled').count()

    def get_completion_rate(self, obj):
        total = obj.tasks.count()
        if total == 0:
            return 0
        completed = obj.tasks.filter(status='completed').count()
        return round((completed / total) * 100, 1)


class CategoryCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['name', 'color', 'icon', 'description']

    def validate_name(self, value):
        user = self.context['request'].user
        qs = Category.objects.filter(user=user, name__iexact=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(
                "You already have a category with this name."
            )
        return value

    def validate_color(self, value):
        if not re.match(r'^#[0-9A-Fa-f]{6}$', value):
            raise serializers.ValidationError(
                "Color must be a valid hex code (e.g., #3B82F6)"
            )
        return value


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name', 'color', 'icon', 'created_at')
        read_only_fields = ('id', 'created_at')


class TaskCommentSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_id = serializers.IntegerField(source='user.id', read_only=True)

    class Meta:
        model = TaskComment
        fields = ('id', 'user_id', 'user_email', 'content', 'created_at')
        read_only_fields = ('id', 'user_id', 'user_email', 'created_at')


class TaskCategorySerializer(serializers.ModelSerializer):
    """Lightweight nested category — id, name, color only."""
    class Meta:
        model = Category
        fields = ('id', 'name', 'color')


class TaskListSerializer(serializers.ModelSerializer):
    # Full nested category object so frontend can access .color, .name, .id
    category = TaskCategorySerializer(read_only=True)
    # Return tags as a list, not a comma-separated string
    tags = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = (
            'id', 'title', 'status', 'priority', 'ai_priority_score',
            'due_date', 'category', 'tags', 'estimated_minutes',
            'is_recurring', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def get_tags(self, obj):
        # Convert stored comma-separated string to a list
        if not obj.tags:
            return []
        return [t.strip() for t in obj.tags.split(',') if t.strip()]


class TaskDetailSerializer(serializers.ModelSerializer):
    # Full nested category object
    category = TaskCategorySerializer(read_only=True)
    comments = TaskCommentSerializer(many=True, read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    # Return tags as a list
    tags = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = (
            'id', 'title', 'description', 'user_email', 'category',
            'status', 'priority', 'ai_priority_score', 'due_date',
            'completed_at', 'estimated_minutes', 'actual_minutes',
            'tags', 'is_recurring', 'is_overdue', 'created_at',
            'updated_at', 'comments'
        )
        read_only_fields = (
            'id', 'user_email', 'created_at', 'updated_at',
            'completed_at', 'comments'
        )

    def get_tags(self, obj):
        if not obj.tags:
            return []
        return [t.strip() for t in obj.tags.split(',') if t.strip()]


class TaskCreateUpdateSerializer(serializers.ModelSerializer):
    # Accept tags as a list from the frontend OR a comma-separated string
    tags = serializers.JSONField(required=False, default=list)

    class Meta:
        model = Task
        fields = (
            'id', 'title', 'description', 'category', 'status', 'priority',
            'due_date', 'estimated_minutes', 'tags', 'is_recurring'
        )
        read_only_fields = ('id',)

    def validate_title(self, value):
        if not value or len(value.strip()) == 0:
            raise serializers.ValidationError("Title cannot be empty.")
        return value.strip()

    def validate_due_date(self, value):
        # Only validate future date on create, not update
        if value and self.instance is None and value < timezone.now():
            raise serializers.ValidationError("Due date must be in the future.")
        return value

    def validate_estimated_minutes(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError(
                "Estimated minutes cannot be negative."
            )
        return value

    def validate_tags(self, value):
        # Accept list or comma-separated string — normalize to list
        if isinstance(value, str):
            return [t.strip() for t in value.split(',') if t.strip()]
        if isinstance(value, list):
            return [str(t).strip() for t in value if str(t).strip()]
        return []

    def to_internal_value(self, data):
        # Convert tags list to comma-separated string for the CharField
        data = data.copy()
        tags = data.get('tags', [])
        if isinstance(tags, list):
            data['tags'] = ','.join([str(t).strip() for t in tags if str(t).strip()])
        return super().to_internal_value(data)

    def to_representation(self, instance):
        # When returning after create/update, show tags as a list
        rep = super().to_representation(instance)
        if isinstance(rep.get('tags'), str):
            rep['tags'] = [
                t.strip() for t in rep['tags'].split(',') if t.strip()
            ] if rep['tags'] else []
        return rep


class TaskStatsSerializer(serializers.Serializer):
    total_tasks = serializers.IntegerField()
    completed_tasks = serializers.IntegerField()
    in_progress_tasks = serializers.IntegerField()
    todo_tasks = serializers.IntegerField()
    cancelled_tasks = serializers.IntegerField()
    completion_rate = serializers.FloatField()
    overdue_tasks = serializers.IntegerField()
