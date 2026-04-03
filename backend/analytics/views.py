from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from datetime import datetime, timedelta
from django.utils import timezone
from django.http import FileResponse
import csv
import io

from .services import AnalyticsService
from .serializers import (
    DailyReportSerializer, WeeklyReportSerializer,
    CompletionTrendSerializer, CategoryBreakdownSerializer,
    PriorityDistributionLegacySerializer, DashboardSummarySerializer,
    AnalyticsOverviewSerializer, TrendDataSerializer, CategoryPerformanceSerializer,
    PriorityDistributionSerializer, PeakHoursSerializer, StreakSerializer
)
from .models import DailyReport, WeeklyReport, StreakLog


class AnalyticsOverviewView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get analytics overview with metrics."""
        period = request.query_params.get('period', 30)
        period = AnalyticsService.validate_period(period)

        overview = AnalyticsService.get_overview(request.user, period)
        serializer = AnalyticsOverviewSerializer(overview)
        return Response(serializer.data, status=status.HTTP_200_OK)


class DashboardSummaryView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get complete dashboard summary."""
        summary = AnalyticsService.get_dashboard_summary(request.user)
        serializer = DashboardSummarySerializer(summary)
        return Response(serializer.data, status=status.HTTP_200_OK)


class CompletionTrendView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get completion trend for last N days."""
        period = request.query_params.get('period', 30)
        period = AnalyticsService.validate_period(period)

        trend = AnalyticsService.get_completion_trend_new(request.user, period)
        serializer = TrendDataSerializer(trend, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class CategoryPerformanceView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get category performance."""
        period = request.query_params.get('period', 30)
        period = AnalyticsService.validate_period(period)

        performance = AnalyticsService.get_category_performance(request.user, period)
        serializer = CategoryPerformanceSerializer(performance, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class CategoryBreakdownView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get category breakdown for doughnut chart (legacy)."""
        breakdown = AnalyticsService.get_category_breakdown(request.user)
        serializer = CategoryBreakdownSerializer(breakdown, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class PriorityDistributionView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get priority distribution."""
        period = request.query_params.get('period', 30)
        period = AnalyticsService.validate_period(period)

        distribution = AnalyticsService.get_priority_distribution_new(request.user, period)
        serializer = PriorityDistributionSerializer(distribution, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class PeakHoursView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get peak productive hours."""
        period = request.query_params.get('period', 30)
        period = AnalyticsService.validate_period(period)

        peak_hours = AnalyticsService.get_peak_hours(request.user, period)
        serializer = PeakHoursSerializer(peak_hours, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class StreakView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get current daily streak."""
        streak_data = AnalyticsService.calculate_streak(request.user)

        # Format last_7_days as StreakLog serializable format
        last_7_days_logs = []
        for item in streak_data['last_7_days']:
            last_7_days_logs.append({
                'date': item['date'],
                'tasks_completed': Task.objects.filter(
                    user=request.user,
                    status='completed',
                    completed_at__date=item['date']
                ).count(),
                'is_active_day': item['active'],
            })

        response_data = {
            'current_streak': streak_data['current_streak'],
            'best_streak': streak_data['best_streak'],
            'last_active_date': streak_data['last_active_date'],
            'last_7_days': last_7_days_logs,
        }

        serializer = StreakSerializer(response_data)
        return Response(serializer.data, status=status.HTTP_200_OK)


class DailyReportView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get or generate daily report for specific date."""
        date_str = request.query_params.get('date')

        if date_str:
            try:
                target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
            except ValueError:
                return Response(
                    {'detail': 'Invalid date format. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
            target_date = timezone.now().date()

        report = AnalyticsService.generate_daily_report(request.user, target_date)
        serializer = DailyReportSerializer(report)
        return Response(serializer.data, status=status.HTTP_200_OK)


class DailyReportsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get paginated daily reports."""
        period = request.query_params.get('period', 30)
        page = request.query_params.get('page', 1)

        period = AnalyticsService.validate_period(period)

        try:
            page = int(page)
        except (ValueError, TypeError):
            page = 1

        reports_data = AnalyticsService.get_daily_reports(request.user, period, page, page_size=10)

        serializer = DailyReportSerializer(reports_data['results'], many=True)

        return Response({
            'count': reports_data['count'],
            'next': reports_data['next'],
            'previous': reports_data['previous'],
            'results': serializer.data,
        }, status=status.HTTP_200_OK)


class WeeklyReportView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get or generate weekly report for specific week."""
        week_start_str = request.query_params.get('week_start')

        if week_start_str:
            try:
                week_start = datetime.strptime(week_start_str, '%Y-%m-%d').date()
            except ValueError:
                return Response(
                    {'detail': 'Invalid date format. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
            today = timezone.now().date()
            week_start = today - timedelta(days=today.weekday())

        report = AnalyticsService.generate_weekly_report(request.user, week_start)
        serializer = WeeklyReportSerializer(report)
        return Response(serializer.data, status=status.HTTP_200_OK)


class ExportReportView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Export reports as CSV."""
        period = request.query_params.get('period', 30)
        file_format = request.query_params.get('format', 'csv')

        period = AnalyticsService.validate_period(period)

        reports_data = AnalyticsService.get_daily_reports(request.user, period, page=1, page_size=1000)
        reports = reports_data['results']

        if file_format == 'csv':
            # Create CSV
            output = io.StringIO()
            writer = csv.writer(output)

            # Write header
            writer.writerow(['Date', 'Tasks Completed', 'Tasks Created', 'Completion Rate %', 'Avg Time (min)'])

            # Write data
            for report in reports:
                writer.writerow([
                    report.date.strftime('%Y-%m-%d'),
                    report.tasks_completed,
                    report.tasks_created,
                    f"{(report.tasks_completed / max(report.tasks_created, 1) * 100):.2f}" if report.tasks_created > 0 else "0.00",
                    f"{report.avg_completion_time_minutes:.2f}",
                ])

            # Create response
            output.seek(0)
            response = FileResponse(output.getvalue().encode(), content_type='text/csv')
            response['Content-Disposition'] = 'attachment; filename="analytics_export.csv"'
            return response

        return Response(
            {'detail': 'Unsupported format. Use format=csv.'},
            status=status.HTTP_400_BAD_REQUEST
        )


class GenerateReportsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        """Manually trigger daily and weekly report generation."""
        today = timezone.now().date()
        week_start = today - timedelta(days=today.weekday())

        daily_report = AnalyticsService.generate_daily_report(request.user, today)
        weekly_report = AnalyticsService.generate_weekly_report(request.user, week_start)

        return Response({
            'daily_report': DailyReportSerializer(daily_report).data,
            'weekly_report': WeeklyReportSerializer(weekly_report).data,
            'message': 'Reports generated successfully.',
        }, status=status.HTTP_200_OK)


# Import Task for StreakView
from tasks.models import Task


