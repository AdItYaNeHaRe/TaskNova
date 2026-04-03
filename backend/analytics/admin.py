from django.contrib import admin
from .models import DailyReport, WeeklyReport


@admin.register(DailyReport)
class DailyReportAdmin(admin.ModelAdmin):
    list_display = ('user', 'date', 'tasks_created', 'tasks_completed', 'productivity_score', 'most_productive_category')
    list_filter = ('date', 'user', 'created_at')
    search_fields = ('user__email', 'most_productive_category')
    readonly_fields = ('created_at',)
    ordering = ('-date',)
    date_hierarchy = 'date'

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if not request.user.is_superuser:
            qs = qs.filter(user=request.user)
        return qs


@admin.register(WeeklyReport)
class WeeklyReportAdmin(admin.ModelAdmin):
    list_display = ('user', 'week_start', 'week_end', 'total_tasks_completed', 'total_tasks_created', 'completion_rate', 'avg_daily_productivity')
    list_filter = ('week_start', 'user', 'created_at')
    search_fields = ('user__email', 'best_day')
    readonly_fields = ('created_at',)
    ordering = ('-week_start',)

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if not request.user.is_superuser:
            qs = qs.filter(user=request.user)
        return qs
