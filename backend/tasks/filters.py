import django_filters
from django.utils import timezone
from .models import Task


class TaskFilter(django_filters.FilterSet):
    status = django_filters.ChoiceFilter(
        choices=Task.STATUS_CHOICES,
        field_name='status'
    )
    priority = django_filters.ChoiceFilter(
        choices=Task.PRIORITY_CHOICES,
        field_name='priority'
    )
    category = django_filters.NumberFilter(
        field_name='category__id'
    )
    due_date_before = django_filters.DateTimeFilter(
        field_name='due_date',
        lookup_expr='lte'
    )
    due_date_after = django_filters.DateTimeFilter(
        field_name='due_date',
        lookup_expr='gte'
    )
    is_recurring = django_filters.BooleanFilter(
        field_name='is_recurring'
    )
    search = django_filters.CharFilter(
        method='filter_search'
    )

    class Meta:
        model = Task
        fields = []

    def filter_search(self, queryset, name, value):
        """Search by title, description, and tags."""
        if value:
            from django.db.models import Q
            return queryset.filter(
                Q(title__icontains=value) |
                Q(description__icontains=value) |
                Q(tags__icontains=value)
            )
        return queryset

    @classmethod
    def get_filters(cls):
        filters = super().get_filters()
        # Add custom ordering
        filters['ordering'] = django_filters.OrderingFilter(
            fields=(
                ('created_at', 'created_at'),
                ('due_date', 'due_date'),
                ('priority', 'priority'),
                ('ai_priority_score', 'ai_priority_score'),
            ),
            label='Ordering'
        )
        return filters
