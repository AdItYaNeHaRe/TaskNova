from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from datetime import datetime, timedelta
from django.utils import timezone
from django.http import FileResponse
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Table, TableStyle, Paragraph, Spacer
from reportlab.lib.units import inch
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
from apps.core.export_utils import (
    build_csv_response, build_pdf_response,
    BRAND_COLOR, HEADER_COLOR, BORDER_COLOR
)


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
        """Export reports as CSV or PDF."""
        file_format = request.query_params.get('format', 'csv')
        period = request.query_params.get('period', 30)
        date_from = request.query_params.get('dateFrom', '')
        date_to = request.query_params.get('dateTo', '')

        period = int(period) if isinstance(period, str) else 30
        filename_date = datetime.now().strftime('%Y%m%d')

        # Build date range
        if date_from and date_to:
            try:
                start = datetime.strptime(date_from, '%Y-%m-%d').date()
                end = datetime.strptime(date_to, '%Y-%m-%d').date()
            except ValueError:
                return Response(
                    {'detail': 'Invalid date format. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
            end = timezone.now().date()
            start = end - timedelta(days=period)

        # Get analytics data
        from apps.tasks.models import Task
        overview_data = AnalyticsService.get_overview(request.user, period)
        reports_data = AnalyticsService.get_daily_reports(
            request.user, period, page=1, page_size=1000
        )
        reports = reports_data['results']

        if file_format == 'pdf':
            return self._build_pdf(
                overview_data, reports, request.user,
                start, end, filename_date
            )
        return self._build_csv(reports, filename_date)

    def _build_csv(self, reports, filename_date):
        """Build CSV export."""
        headers = [
            'Date', 'Tasks Completed', 'Tasks Created',
            'Completion Rate %', 'Avg Time (min)'
        ]
        rows = []
        for report in reports:
            completion_rate = (
                (report.tasks_completed / max(report.tasks_created, 1) * 100)
                if report.tasks_created > 0 else 0
            )
            rows.append([
                report.date.strftime('%Y-%m-%d'),
                report.tasks_completed,
                report.tasks_created,
                f"{completion_rate:.2f}",
                f"{report.avg_completion_time_minutes:.2f}",
            ])
        return build_csv_response(
            rows, headers,
            f'analytics_report_{filename_date}.csv'
        )

    def _build_pdf(self, overview, reports, user, start, end, filename_date):
        """Build PDF export."""
        styles = getSampleStyleSheet()
        elements = []

        # Overview summary table
        summary_data = [
            ['Metric', 'Value'],
            ['Total Completed', str(overview.get('total_completed', 0))],
            ['Daily Average', str(round(overview.get('daily_average', 0), 1))],
            ['Completion Rate', f"{overview.get('completion_rate', 0)}%"],
            ['Period', f"{start} to {end}"],
        ]
        summary_table = Table(summary_data, colWidths=[3*inch, 3.5*inch])
        summary_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), BRAND_COLOR),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('BACKGROUND', (0, 1), (0, -1), HEADER_COLOR),
            ('FONTNAME', (0, 1), (0, -1), 'Helvetica-Bold'),
            ('FONTNAME', (1, 1), (1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
            ('LEFTPADDING', (0, 0), (-1, -1), 10),
            ('TOPPADDING', (0, 0), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ]))
        elements.append(summary_table)
        elements.append(Spacer(1, 20))

        # Daily breakdown table
        elements.append(Paragraph('Daily Breakdown', styles['Heading2']))
        elements.append(Spacer(1, 10))
        daily_headers = ['Date', 'Completed', 'Created', 'Rate %', 'Avg Time']
        daily_data = [daily_headers]
        for report in reports:
            if report.tasks_completed > 0 or report.tasks_created > 0:
                completion_rate = (
                    (report.tasks_completed / max(report.tasks_created, 1) * 100)
                    if report.tasks_created > 0 else 0
                )
                daily_data.append([
                    report.date.strftime('%Y-%m-%d'),
                    str(report.tasks_completed),
                    str(report.tasks_created),
                    f"{completion_rate:.1f}",
                    f"{report.avg_completion_time_minutes:.1f}",
                ])

        if len(daily_data) > 1:
            daily_table = Table(daily_data, colWidths=[
                1.2*inch, 1.0*inch, 1.0*inch, 1.0*inch, 1.2*inch
            ])
            daily_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), BRAND_COLOR),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1),
                 [colors.white, HEADER_COLOR]),
                ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
                ('FONTSIZE', (0, 0), (-1, -1), 9),
                ('LEFTPADDING', (0, 0), (-1, -1), 10),
                ('TOPPADDING', (0, 0), (-1, -1), 6),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ]))
            elements.append(daily_table)

        return build_pdf_response(
            elements,
            f'analytics_report_{filename_date}.pdf',
            title=f'Analytics Report — {user.email}',
            subtitle=f'Period: {start} to {end}'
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


