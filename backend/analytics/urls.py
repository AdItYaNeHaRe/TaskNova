from django.urls import path
from .views import (
    AnalyticsOverviewView, DashboardSummaryView, CompletionTrendView,
    CategoryPerformanceView, CategoryBreakdownView, PriorityDistributionView,
    PeakHoursView, StreakView, DailyReportView, DailyReportsView, WeeklyReportView,
    ExportReportView, GenerateReportsView
)

app_name = 'analytics'

urlpatterns = [
    path('overview/', AnalyticsOverviewView.as_view(), name='overview'),
    path('dashboard/', DashboardSummaryView.as_view(), name='dashboard-summary'),
    path('trend/', CompletionTrendView.as_view(), name='completion-trend'),
    path('categories/', CategoryPerformanceView.as_view(), name='category-performance'),
    path('categories-legacy/', CategoryBreakdownView.as_view(), name='category-breakdown'),
    path('priority/', PriorityDistributionView.as_view(), name='priority-distribution'),
    path('peak-hours/', PeakHoursView.as_view(), name='peak-hours'),
    path('streak/', StreakView.as_view(), name='streak'),
    path('daily/', DailyReportView.as_view(), name='daily-report'),
    path('daily-reports/', DailyReportsView.as_view(), name='daily-reports'),
    path('weekly/', WeeklyReportView.as_view(), name='weekly-report'),
    path('export/', ExportReportView.as_view(), name='export'),
    path('generate/', GenerateReportsView.as_view(), name='generate-reports'),
]

