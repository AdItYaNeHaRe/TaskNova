from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from django.utils import timezone
from django.db.models import Count
from datetime import timedelta

from .models import Category, Task, TaskComment
from .serializers import (
    CategorySerializer,
    CategoryDetailSerializer,
    CategoryCreateUpdateSerializer,
    TaskListSerializer,
    TaskDetailSerializer,
    TaskCreateUpdateSerializer,
    TaskCommentSerializer,
    TaskStatsSerializer,
)
from .filters import TaskFilter


class CategoryViewSet(viewsets.ModelViewSet):
    permission_classes = (permissions.IsAuthenticated,)
    filterset_fields = ('name',)
    search_fields = ('name',)

    def get_queryset(self):
        return Category.objects.filter(user=self.request.user).annotate(
            task_count=Count('tasks')
        )

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return CategoryCreateUpdateSerializer
        if self.action in ['stats', 'retrieve']:
            return CategoryDetailSerializer
        return CategoryDetailSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['GET'])
    def summary(self, request):
        """GET /api/tasks/categories/summary/ - overall category stats"""
        categories = Category.objects.filter(user=request.user)
        total_categories = categories.count()
        total_tasks = Task.objects.filter(
            user=request.user, category__isnull=False
        ).count()
        most_used = categories.annotate(
            tc=Count('tasks')
        ).order_by('-tc').first()

        overall_rate = 0
        total = Task.objects.filter(user=request.user).count()
        if total > 0:
            completed = Task.objects.filter(
                user=request.user, status='completed'
            ).count()
            overall_rate = round((completed / total) * 100, 1)

        return Response({
            'total_categories': total_categories,
            'total_tasks': total_tasks,
            'most_used_category': most_used.name if most_used else None,
            'overall_completion_rate': overall_rate
        })

    @action(detail=True, methods=['GET'])
    def stats(self, request, pk=None):
        """GET /api/tasks/categories/{id}/stats/"""
        category = self.get_object()
        serializer = CategoryDetailSerializer(category)
        return Response(serializer.data)

    def destroy(self, request, pk=None):
        """DELETE with task_action handling"""
        category = self.get_object()
        task_action = request.data.get('task_action', 'keep')

        if task_action == 'delete':
            # Delete all tasks in this category
            Task.objects.filter(
                user=request.user, category=category
            ).delete()
        else:
            # Keep tasks, set category to null (Uncategorized)
            Task.objects.filter(
                user=request.user, category=category
            ).update(category=None)

        category.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TaskViewSet(viewsets.ModelViewSet):
    permission_classes = (permissions.IsAuthenticated,)
    filterset_class = TaskFilter
    ordering_fields = ('created_at', 'due_date', 'priority', 'ai_priority_score')
    ordering = ('-created_at',)

    def get_queryset(self):
        return (
            Task.objects.filter(user=self.request.user)
            .select_related('category')
            .prefetch_related('comments')
        )

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return TaskDetailSerializer
        if self.action == 'list':
            return TaskListSerializer
        if self.action in ('stats', 'upcoming', 'overdue'):
            return TaskListSerializer
        if self.action == 'complete':
            return TaskDetailSerializer
        return TaskCreateUpdateSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        task = self.get_object()
        task.mark_complete()
        serializer = TaskDetailSerializer(task)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        tasks = self.get_queryset()
        total = tasks.count()
        completed = tasks.filter(status='completed').count()
        in_progress = tasks.filter(status='in_progress').count()
        todo = tasks.filter(status='todo').count()
        cancelled = tasks.filter(status='cancelled').count()
        overdue = tasks.filter(
            due_date__lt=timezone.now(),
            status__in=['todo', 'in_progress']
        ).count()
        completion_rate = (completed / total * 100) if total > 0 else 0.0

        serializer = TaskStatsSerializer({
            'total_tasks': total,
            'completed_tasks': completed,
            'in_progress_tasks': in_progress,
            'todo_tasks': todo,
            'cancelled_tasks': cancelled,
            'completion_rate': round(completion_rate, 2),
            'overdue_tasks': overdue,
        })
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def upcoming(self, request):
        now = timezone.now()
        in_seven_days = now + timedelta(days=7)
        tasks = self.get_queryset().filter(
            due_date__gte=now,
            due_date__lte=in_seven_days,
            status__in=['todo', 'in_progress']
        ).order_by('due_date')
        serializer = TaskListSerializer(tasks, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def overdue(self, request):
        tasks = self.get_queryset().filter(
            due_date__lt=timezone.now(),
            status__in=['todo', 'in_progress']
        ).order_by('due_date')
        serializer = TaskListSerializer(tasks, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class TaskCommentViewSet(viewsets.ModelViewSet):
    serializer_class = TaskCommentSerializer
    permission_classes = (permissions.IsAuthenticated,)
    http_method_names = ['get', 'post', 'delete']

    def get_queryset(self):
        task_id = self.kwargs.get('task_id')
        return TaskComment.objects.filter(
            task_id=task_id
        ).select_related('user')

    def perform_create(self, serializer):
        task_id = self.kwargs.get('task_id')
        try:
            task = Task.objects.get(id=task_id, user=self.request.user)
        except Task.DoesNotExist:
            raise ValidationError(
                "Task not found or you don't have permission."
            )
        serializer.save(user=self.request.user, task=task)

    def perform_destroy(self, instance):
        if (
            instance.user != self.request.user
            and instance.task.user != self.request.user
        ):
            raise ValidationError(
                "You don't have permission to delete this comment."
            )
        instance.delete()
