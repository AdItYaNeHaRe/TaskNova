from django.contrib import admin
from .models import Category, Task, TaskComment


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'color', 'icon', 'created_at')
    list_filter = ('created_at', 'user')
    search_fields = ('name', 'user__email')
    readonly_fields = ('created_at',)
    ordering = ('-created_at',)

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if not request.user.is_superuser:
            qs = qs.filter(user=request.user)
        return qs


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = (
        'title', 'user', 'status', 'priority', 'ai_priority_score',
        'due_date', 'category', 'is_recurring', 'created_at'
    )
    list_filter = ('status', 'priority', 'is_recurring', 'created_at', 'category', 'user')
    search_fields = ('title', 'description', 'tags', 'user__email')
    readonly_fields = ('created_at', 'updated_at', 'completed_at')
    fieldsets = (
        ('Basic Info', {
            'fields': ('user', 'title', 'description', 'category')
        }),
        ('Status & Priority', {
            'fields': ('status', 'priority', 'ai_priority_score')
        }),
        ('Timeline', {
            'fields': ('due_date', 'completed_at', 'estimated_minutes', 'actual_minutes')
        }),
        ('Additional', {
            'fields': ('tags', 'is_recurring', 'created_at', 'updated_at')
        }),
    )
    ordering = ('-created_at',)
    date_hierarchy = 'created_at'

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if not request.user.is_superuser:
            qs = qs.filter(user=request.user)
        return qs


@admin.register(TaskComment)
class TaskCommentAdmin(admin.ModelAdmin):
    list_display = ('id', 'task', 'user', 'created_at')
    list_filter = ('created_at', 'user', 'task__user')
    search_fields = ('content', 'user__email', 'task__title')
    readonly_fields = ('created_at',)
    ordering = ('-created_at',)

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if not request.user.is_superuser:
            qs = qs.filter(user=request.user)
        return qs
