from django.contrib import admin
from .models import AIInsight, ProductivityLog


@admin.register(AIInsight)
class AIInsightAdmin(admin.ModelAdmin):
    list_display = ('insight_type', 'user', 'task', 'score', 'is_read', 'is_dismissed', 'created_at')
    list_filter = ('insight_type', 'is_read', 'is_dismissed', 'created_at', 'user')
    search_fields = ('message', 'user__email', 'task__title')
    readonly_fields = ('created_at',)
    ordering = ('-created_at',)

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if not request.user.is_superuser:
            qs = qs.filter(user=request.user)
        return qs


@admin.register(ProductivityLog)
class ProductivityLogAdmin(admin.ModelAdmin):
    list_display = ('user', 'date', 'tasks_completed', 'tasks_created', 'focus_minutes', 'productivity_score')
    list_filter = ('date', 'user', 'created_at')
    search_fields = ('user__email',)
    readonly_fields = ('created_at',)
    ordering = ('-date',)
    date_hierarchy = 'date'

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if not request.user.is_superuser:
            qs = qs.filter(user=request.user)
        return qs
