from rest_framework import viewsets, status, permissions
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from django.utils import timezone
from django.db.models import Count
from django.shortcuts import get_object_or_404
from datetime import timedelta, datetime
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Table, TableStyle, Paragraph, Spacer
from reportlab.lib.units import inch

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
from apps.core.export_utils import (
    build_csv_response, build_pdf_response,
    format_date, format_datetime, BRAND_COLOR, HEADER_COLOR, BORDER_COLOR
)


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


class TaskExportView(APIView):
    """Export tasks as CSV or PDF."""
    permission_classes = (permissions.IsAuthenticated,)

    ALLOWED_FIELDS = {
        'title': 'Title',
        'status': 'Status',
        'priority': 'Priority',
        'due_date': 'Due Date',
        'category': 'Category',
        'tags': 'Tags',
        'created_at': 'Created Date',
        'description': 'Description',
        'estimated_time': 'Estimated Time (min)',
        'actual_time': 'Actual Time (min)',
        'comments_count': 'Comments',
        'ai_score': 'AI Score'
    }

    def get(self, request):
        """Handle task export request."""
        fmt = request.query_params.get('format', 'csv')
        task_status = request.query_params.get('taskStatus', '')
        priority = request.query_params.get('priority', '')
        category = request.query_params.get('category', '')
        period = request.query_params.get('period', '')
        date_from = request.query_params.get('dateFrom', '')
        date_to = request.query_params.get('dateTo', '')
        fields = request.query_params.getlist('fields') or list(
            self.ALLOWED_FIELDS.keys()
        )[:7]  # default first 7 fields

        # Build queryset
        qs = Task.objects.filter(
            user=request.user
        ).select_related('category').prefetch_related('tags', 'comments')

        if task_status:
            qs = qs.filter(status=task_status)
        if priority:
            qs = qs.filter(priority=priority)
        if category:
            qs = qs.filter(category__id=category)
        if date_from:
            qs = qs.filter(created_at__date__gte=date_from)
        if date_to:
            qs = qs.filter(created_at__date__lte=date_to)
        if period:
            cutoff = timezone.now() - timedelta(days=int(period))
            qs = qs.filter(created_at__gte=cutoff)

        filename_date = datetime.now().strftime('%Y%m%d')

        if fmt == 'pdf':
            return self._build_pdf(qs, request.user, filename_date)
        return self._build_csv(qs, fields, filename_date)

    def _get_field_value(self, task, field):
        """Get formatted value for a task field."""
        mapping = {
            'title': task.title,
            'status': task.status.replace('_', ' ').title(),
            'priority': task.priority.title(),
            'due_date': format_date(task.due_date),
            'category': task.category.name if task.category else 'Uncategorized',
            'tags': ', '.join(t.name for t in task.tags.all()),
            'created_at': format_datetime(task.created_at),
            'description': task.description or '',
            'estimated_time': task.estimated_time or '',
            'actual_time': task.actual_time or '',
            'comments_count': task.comments.count(),
            'ai_score': getattr(task, 'ai_priority_score', '') or ''
        }
        return mapping.get(field, '')

    def _build_csv(self, qs, fields, filename_date):
        """Build CSV export response."""
        valid_fields = [f for f in fields if f in self.ALLOWED_FIELDS]
        headers = [self.ALLOWED_FIELDS[f] for f in valid_fields]
        rows = []
        for task in qs:
            row = [self._get_field_value(task, f) for f in valid_fields]
            rows.append(row)
        return build_csv_response(
            rows, headers,
            f'tasks_export_{filename_date}.csv'
        )

    def _build_pdf(self, qs, user, filename_date):
        """Build PDF export response."""
        styles = getSampleStyleSheet()
        elements = []

        # Summary stats
        total = qs.count()
        completed = qs.filter(status='completed').count()
        summary = f"Total Tasks: {total} | Completed: {completed} | " \
                  f"Pending: {total - completed} | " \
                  f"Generated: {datetime.now().strftime('%B %d, %Y')}"
        elements.append(Paragraph(summary, styles['Normal']))
        elements.append(Spacer(1, 20))

        # Table data
        headers = ['Title', 'Status', 'Priority', 'Due Date', 'Category']
        data = [headers]
        for task in qs[:500]:   # PDF limit 500 rows
            data.append([
                task.title[:40],
                task.status.replace('_', ' ').title(),
                task.priority.title(),
                format_date(task.due_date),
                task.category.name if task.category else 'Uncategorized'
            ])

        table = Table(data, colWidths=[
            2.8*inch, 1.1*inch, 1.0*inch, 1.1*inch, 1.5*inch
        ])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), BRAND_COLOR),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 9),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1),
             [colors.white, HEADER_COLOR]),
            ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
            ('LEFTPADDING', (0, 0), (-1, -1), 8),
            ('RIGHTPADDING', (0, 0), (-1, -1), 8),
            ('TOPPADDING', (0, 0), (-1, -1), 6),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        elements.append(table)

        return build_pdf_response(
            elements,
            f'tasks_export_{filename_date}.pdf',
            title=f'{user.email} - Task Export',
            subtitle=f'Exported on {datetime.now().strftime("%B %d, %Y")}'
        )


class SingleTaskExportView(APIView):
    """Export a single task as CSV or PDF."""
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request, task_id):
        """Handle single task export request."""
        task = get_object_or_404(
            Task, pk=task_id, user=request.user
        )
        fmt = request.query_params.get('format', 'pdf')
        filename_date = datetime.now().strftime('%Y%m%d')

        if fmt == 'csv':
            return self._build_csv(task, filename_date)
        return self._build_pdf(task, filename_date)

    def _build_csv(self, task, filename_date):
        """Build CSV export for single task."""
        headers = ['Field', 'Value']
        rows = [
            ['Title', task.title],
            ['Status', task.status],
            ['Priority', task.priority],
            ['Due Date', format_date(task.due_date)],
            ['Category', task.category.name if task.category else ''],
            ['Description', task.description or ''],
            ['Estimated Time', task.estimated_time or ''],
            ['Actual Time', task.actual_time or ''],
            ['Created', format_datetime(task.created_at)],
            ['Completed', format_datetime(task.completed_at)],
            ['Tags', ', '.join(t.name for t in task.tags.all())],
            ['Comments', task.comments.count()],
        ]
        return build_csv_response(
            rows, headers,
            f'task_{task.id}_{filename_date}.csv'
        )

    def _build_pdf(self, task, filename_date):
        """Build PDF export for single task."""
        styles = getSampleStyleSheet()
        elements = []

        # Task details table
        data = [
            ['Status', task.status.replace('_', ' ').title()],
            ['Priority', task.priority.title()],
            ['Due Date', format_date(task.due_date)],
            ['Category', task.category.name if task.category else 'Uncategorized'],
            ['Estimated Time', f"{task.estimated_time} min" if task.estimated_time else 'N/A'],
            ['Actual Time', f"{task.actual_time} min" if task.actual_time else 'N/A'],
            ['Created', format_datetime(task.created_at)],
            ['Completed', format_datetime(task.completed_at) or 'Not completed'],
            ['Tags', ', '.join(t.name for t in task.tags.all()) or 'None'],
            ['Comments', str(task.comments.count())],
        ]
        table = Table(data, colWidths=[2*inch, 4.5*inch])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), HEADER_COLOR),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
            ('LEFTPADDING', (0, 0), (-1, -1), 10),
            ('TOPPADDING', (0, 0), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ]))
        elements.append(table)

        # Description section
        if task.description:
            elements.append(Spacer(1, 20))
            elements.append(Paragraph('Description', styles['Heading2']))
            elements.append(Paragraph(task.description, styles['Normal']))

        # Comments section
        comments = task.comments.select_related('user').all()
        if comments.exists():
            elements.append(Spacer(1, 20))
            elements.append(Paragraph('Comments', styles['Heading2']))
            for comment in comments:
                name = getattr(comment.user, 'full_name', comment.user.email)
                date = format_datetime(comment.created_at)
                elements.append(Paragraph(
                    f"<b>{name}</b> — {date}", styles['Normal']
                ))
                elements.append(Paragraph(comment.content, styles['Normal']))
                elements.append(Spacer(1, 8))

        return build_pdf_response(
            elements,
            f'task_{task.id}_{filename_date}.pdf',
            title=task.title,
            subtitle=f'Task Details Report — {datetime.now().strftime("%B %d, %Y")}'
        )
