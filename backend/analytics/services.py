from datetime import datetime, timedelta, date
from django.utils import timezone
from django.db.models import Q, Count, Avg, F
from django.core.paginator import Paginator
from tasks.models import Task, Category
from .models import DailyReport, WeeklyReport, StreakLog


class AnalyticsService:
    """Service for generating and retrieving analytics data."""

    ALLOWED_PERIODS = [7, 14, 30, 90]
    DEFAULT_PERIOD = 30

    @staticmethod
    def validate_period(period):
        """Validate and return period, default to 30 if invalid."""
        try:
            period = int(period)
            return period if period in AnalyticsService.ALLOWED_PERIODS else AnalyticsService.DEFAULT_PERIOD
        except (ValueError, TypeError):
            return AnalyticsService.DEFAULT_PERIOD

    @staticmethod
    def generate_daily_report(user, target_date=None):
        """
        Generate or update daily report for given date.
        Defaults to today.
        """
        if target_date is None:
            target_date = timezone.now().date()

        start_of_day = timezone.make_aware(datetime.combine(target_date, datetime.min.time()))
        end_of_day = timezone.make_aware(datetime.combine(target_date, datetime.max.time()))

        # Fetch data for the day
        tasks_created = Task.objects.filter(
            user=user,
            created_at__gte=start_of_day,
            created_at__lte=end_of_day
        ).count()

        tasks_completed = Task.objects.filter(
            user=user,
            status='completed',
            completed_at__gte=start_of_day,
            completed_at__lte=end_of_day
        ).count()

        tasks_overdue = Task.objects.filter(
            user=user,
            status__in=['todo', 'in_progress'],
            due_date__lt=timezone.now()
        ).count()

        # Calculate average completion time
        completed_tasks = Task.objects.filter(
            user=user,
            status='completed',
            completed_at__gte=start_of_day,
            completed_at__lte=end_of_day,
            actual_minutes__isnull=False
        )
        avg_completion_time = 0.0
        if completed_tasks.exists():
            avg_completion_time = sum(t.actual_minutes for t in completed_tasks) / len(completed_tasks)

        # Find most productive category
        most_productive_category = ''
        category_completions = Task.objects.filter(
            user=user,
            status='completed',
            completed_at__gte=start_of_day,
            completed_at__lte=end_of_day,
            category__isnull=False
        ).values('category__name').annotate(count=Count('id')).order_by('-count').first()

        if category_completions:
            most_productive_category = category_completions['category__name']

        # Calculate productivity score (0.0 - 1.0)
        daily_goal = user.profile.daily_task_goal if hasattr(user, 'profile') else 5
        productivity_score = min(tasks_completed / max(daily_goal, 1), 1.0)

        # Save or update report
        report, created = DailyReport.objects.update_or_create(
            user=user,
            date=target_date,
            defaults={
                'tasks_created': tasks_created,
                'tasks_completed': tasks_completed,
                'tasks_overdue': tasks_overdue,
                'avg_completion_time_minutes': avg_completion_time,
                'productivity_score': productivity_score,
                'most_productive_category': most_productive_category,
            }
        )

        return report

    @staticmethod
    def generate_weekly_report(user, week_start=None):
        """
        Generate or update weekly report.
        week_start: date object (Monday of desired week)
        """
        if week_start is None:
            today = timezone.now().date()
            week_start = today - timedelta(days=today.weekday())  # Monday

        week_end = week_start + timedelta(days=6)  # Sunday

        # Aggregate from tasks
        week_start_dt = timezone.make_aware(datetime.combine(week_start, datetime.min.time()))
        week_end_dt = timezone.make_aware(datetime.combine(week_end, datetime.max.time()))

        total_tasks_created = Task.objects.filter(
            user=user,
            created_at__gte=week_start_dt,
            created_at__lte=week_end_dt
        ).count()

        total_tasks_completed = Task.objects.filter(
            user=user,
            status='completed',
            completed_at__gte=week_start_dt,
            completed_at__lte=week_end_dt
        ).count()

        completion_rate = (total_tasks_completed / max(total_tasks_created, 1)) * 100 if total_tasks_created > 0 else 0.0

        # Get daily reports for the week to calculate average productivity
        daily_reports = DailyReport.objects.filter(
            user=user,
            date__gte=week_start,
            date__lte=week_end
        )

        avg_daily_productivity = 0.0
        best_day = ''
        if daily_reports.exists():
            avg_daily_productivity = daily_reports.aggregate(Avg('productivity_score'))['productivity_score__avg'] or 0.0
            best_day_report = daily_reports.order_by('-productivity_score').first()
            if best_day_report:
                best_day = best_day_report.date.strftime('%A')

        # Calculate total focus minutes from productivity logs
        from ai_engine.models import ProductivityLog
        total_focus_minutes = ProductivityLog.objects.filter(
            user=user,
            date__gte=week_start,
            date__lte=week_end
        ).aggregate(total=sum(F('focus_minutes')))['total'] or 0

        # Save or update report
        report, created = WeeklyReport.objects.update_or_create(
            user=user,
            week_start=week_start,
            defaults={
                'week_end': week_end,
                'total_tasks_completed': total_tasks_completed,
                'total_tasks_created': total_tasks_created,
                'completion_rate': completion_rate,
                'avg_daily_productivity': avg_daily_productivity,
                'best_day': best_day,
                'total_focus_minutes': total_focus_minutes,
            }
        )

        return report

    @staticmethod
    def get_completion_trend(user, days=30):
        """
        Get completion trend for last N days.
        Returns list of dicts: {date, tasks_completed, tasks_created, completion_rate}
        """
        start_date = timezone.now().date() - timedelta(days=days)

        daily_reports = DailyReport.objects.filter(
            user=user,
            date__gte=start_date
        ).order_by('date')

        # Fill in missing dates
        all_dates = []
        current_date = start_date
        while current_date <= timezone.now().date():
            all_dates.append(current_date)
            current_date += timedelta(days=1)

        trend = []
        for d in all_dates:
            report = daily_reports.filter(date=d).first()
            if report:
                completion_rate = (report.tasks_completed / max(report.tasks_created, 1)) * 100 if report.tasks_created > 0 else 0.0
                trend.append({
                    'date': d,
                    'tasks_completed': report.tasks_completed,
                    'tasks_created': report.tasks_created,
                    'completion_rate': completion_rate,
                })
            else:
                trend.append({
                    'date': d,
                    'tasks_completed': 0,
                    'tasks_created': 0,
                    'completion_rate': 0.0,
                })

        return trend

    @staticmethod
    def get_category_breakdown(user):
        """
        Get task breakdown by category.
        Returns list of dicts: {category_name, color, task_count, completed_count, completion_rate}
        """
        categories = Category.objects.filter(user=user)
        breakdown = []

        for category in categories:
            tasks = Task.objects.filter(user=user, category=category)
            task_count = tasks.count()
            completed_count = tasks.filter(status='completed').count()
            completion_rate = (completed_count / max(task_count, 1)) * 100 if task_count > 0 else 0.0

            breakdown.append({
                'category_name': category.name,
                'color': category.color,
                'task_count': task_count,
                'completed_count': completed_count,
                'completion_rate': completion_rate,
            })

        # Add uncategorized tasks
        uncategorized = Task.objects.filter(user=user, category__isnull=True)
        uncategorized_count = uncategorized.count()
        if uncategorized_count > 0:
            uncategorized_completed = uncategorized.filter(status='completed').count()
            breakdown.append({
                'category_name': 'Uncategorized',
                'color': '#9ca3af',
                'task_count': uncategorized_count,
                'completed_count': uncategorized_completed,
                'completion_rate': (uncategorized_completed / uncategorized_count) * 100,
            })

        return sorted(breakdown, key=lambda x: x['task_count'], reverse=True)

    @staticmethod
    def get_priority_distribution(user):
        """
        Get distribution of tasks by priority.
        Returns dict: {low: count, medium: count, high: count, urgent: count}
        """
        distribution = {
            'low': Task.objects.filter(user=user, priority='low', status__in=['todo', 'in_progress']).count(),
            'medium': Task.objects.filter(user=user, priority='medium', status__in=['todo', 'in_progress']).count(),
            'high': Task.objects.filter(user=user, priority='high', status__in=['todo', 'in_progress']).count(),
            'urgent': Task.objects.filter(user=user, priority='urgent', status__in=['todo', 'in_progress']).count(),
        }
        return distribution

    @staticmethod
    def get_streak(user):
        """
        Calculate current daily streak (consecutive days with at least 1 task completed).
        Returns integer.
        """
        daily_reports = DailyReport.objects.filter(
            user=user,
            tasks_completed__gt=0
        ).order_by('-date')

        if not daily_reports.exists():
            return 0

        streak = 0
        current_date = timezone.now().date()

        for report in daily_reports:
            expected_date = current_date - timedelta(days=streak)
            if report.date == expected_date:
                streak += 1
            else:
                break

        return streak

    @staticmethod
    def get_dashboard_summary(user):
        """
        Get all dashboard summary data in one call.
        Returns dict with: total_tasks, completed_today, completion_rate_overall,
        current_streak, workload_level, productivity_score, overdue_count, due_today_count
        """
        # Generate today's daily report
        AnalyticsService.generate_daily_report(user)

        # Get today's report
        today = timezone.now().date()
        today_report = DailyReport.objects.filter(user=user, date=today).first()

        # Total active tasks
        total_tasks = Task.objects.filter(user=user, status__in=['todo', 'in_progress']).count()

        # Completed today
        completed_today = today_report.tasks_completed if today_report else 0

        # Overall completion rate
        all_tasks = Task.objects.filter(user=user)
        total_all = all_tasks.count()
        completed_all = all_tasks.filter(status='completed').count()
        completion_rate_overall = (completed_all / max(total_all, 1)) * 100

        # Current streak
        current_streak = AnalyticsService.get_streak(user)

        # Workload level and score
        from ai_engine.ai_service import TaskAIService
        workload = TaskAIService.calculate_workload_score(user)

        # Productivity score
        productivity_score = user.profile.productivity_score if hasattr(user, 'profile') else 0.0

        # Overdue count
        overdue_count = Task.objects.filter(
            user=user,
            due_date__lt=timezone.now(),
            status__in=['todo', 'in_progress']
        ).count()

        # Due today count
        today_end = timezone.make_aware(datetime.combine(today, datetime.max.time()))
        due_today_count = Task.objects.filter(
            user=user,
            due_date__lte=today_end,
            due_date__gte=timezone.make_aware(datetime.combine(today, datetime.min.time())),
            status__in=['todo', 'in_progress']
        ).count()

        return {
            'total_tasks': total_tasks,
            'completed_today': completed_today,
            'completion_rate_overall': round(completion_rate_overall, 2),
            'current_streak': current_streak,
            'workload_level': workload['level'],
            'workload_score': workload['score'],
            'productivity_score': round(productivity_score, 2),
            'overdue_count': overdue_count,
            'due_today_count': due_today_count,
            'daily_goal': user.profile.daily_task_goal if hasattr(user, 'profile') else 5,
        }

    @staticmethod
    def get_overview(user, period_days=30):
        """Get analytics overview: total completed, daily avg, completion rate, time spent."""
        period_days = AnalyticsService.validate_period(period_days)
        start_date = timezone.now().date() - timedelta(days=period_days)
        end_date = timezone.now().date()

        # Current period stats
        completed_tasks = Task.objects.filter(
            user=user,
            status='completed',
            completed_at__gte=timezone.make_aware(datetime.combine(start_date, datetime.min.time())),
            completed_at__lte=timezone.make_aware(datetime.combine(end_date, datetime.max.time()))
        )
        total_completed = completed_tasks.count()
        daily_average = round(total_completed / period_days, 2) if period_days > 0 else 0

        # Total time spent
        time_spent = sum(t.actual_minutes or 0 for t in completed_tasks)

        # Completion rate
        all_tasks_in_period = Task.objects.filter(
            user=user,
            created_at__gte=timezone.make_aware(datetime.combine(start_date, datetime.min.time())),
            created_at__lte=timezone.make_aware(datetime.combine(end_date, datetime.max.time()))
        )
        completion_rate = (total_completed / max(all_tasks_in_period.count(), 1)) * 100 if all_tasks_in_period.count() > 0 else 0

        # Previous period stats for comparison
        prev_start = start_date - timedelta(days=period_days)
        prev_completed = Task.objects.filter(
            user=user,
            status='completed',
            completed_at__gte=timezone.make_aware(datetime.combine(prev_start, datetime.min.time())),
            completed_at__lte=timezone.make_aware(datetime.combine(start_date - timedelta(days=1), datetime.max.time()))
        ).count()

        prev_all_tasks = Task.objects.filter(
            user=user,
            created_at__gte=timezone.make_aware(datetime.combine(prev_start, datetime.min.time())),
            created_at__lte=timezone.make_aware(datetime.combine(start_date - timedelta(days=1), datetime.max.time()))
        ).count()
        prev_completion_rate = (prev_completed / max(prev_all_tasks, 1)) * 100 if prev_all_tasks > 0 else 0

        vs_previous = {
            'total_completed_change': round(((total_completed - prev_completed) / max(prev_completed, 1)) * 100, 1) if prev_completed > 0 else 0,
            'completion_rate_change': round(completion_rate - prev_completion_rate, 1),
        }

        return {
            'total_completed': total_completed,
            'daily_average': daily_average,
            'completion_rate': round(completion_rate, 2),
            'time_spent_total': int(time_spent),
            'vs_previous': vs_previous,
        }

    @staticmethod
    def get_completion_trend_new(user, period_days=30):
        """Get completion trend for last N days (returns simple count format)."""
        period_days = AnalyticsService.validate_period(period_days)
        start_date = timezone.now().date() - timedelta(days=period_days)

        daily_reports = DailyReport.objects.filter(
            user=user,
            date__gte=start_date
        ).order_by('date')

        trend = []
        current_date = start_date
        while current_date <= timezone.now().date():
            report = daily_reports.filter(date=current_date).first()
            trend.append({
                'date': current_date,
                'count': report.tasks_completed if report else 0,
            })
            current_date += timedelta(days=1)

        return trend

    @staticmethod
    def get_category_performance(user, period_days=30):
        """Get category performance: completed and total counts."""
        period_days = AnalyticsService.validate_period(period_days)
        start_date = timezone.now().date() - timedelta(days=period_days)
        start_dt = timezone.make_aware(datetime.combine(start_date, datetime.min.time()))

        categories = Category.objects.filter(user=user)
        performance = []

        for category in categories:
            total = Task.objects.filter(
                user=user,
                category=category,
                created_at__gte=start_dt
            ).count()
            completed = Task.objects.filter(
                user=user,
                category=category,
                status='completed',
                completed_at__gte=start_dt
            ).count()
            completion_rate = (completed / max(total, 1)) * 100

            if total > 0:
                performance.append({
                    'category_name': category.name,
                    'color': category.color,
                    'completed': completed,
                    'total': total,
                    'completion_rate': round(completion_rate, 2),
                })

        # Add uncategorized
        total_uncategorized = Task.objects.filter(
            user=user,
            category__isnull=True,
            created_at__gte=start_dt
        ).count()
        if total_uncategorized > 0:
            completed_uncategorized = Task.objects.filter(
                user=user,
                category__isnull=True,
                status='completed',
                completed_at__gte=start_dt
            ).count()
            performance.append({
                'category_name': 'Uncategorized',
                'color': '#9ca3af',
                'completed': completed_uncategorized,
                'total': total_uncategorized,
                'completion_rate': round((completed_uncategorized / total_uncategorized) * 100, 2),
            })

        return sorted(performance, key=lambda x: x['completion_rate'], reverse=True)

    @staticmethod
    def get_priority_distribution_new(user, period_days=30):
        """Get priority distribution with percentages."""
        period_days = AnalyticsService.validate_period(period_days)
        start_date = timezone.now().date() - timedelta(days=period_days)
        start_dt = timezone.make_aware(datetime.combine(start_date, datetime.min.time()))

        total_created = Task.objects.filter(
            user=user,
            created_at__gte=start_dt
        ).count()

        priorities = ['low', 'medium', 'high', 'urgent']
        distribution = []

        for priority in priorities:
            count = Task.objects.filter(
                user=user,
                priority=priority,
                created_at__gte=start_dt
            ).count()
            percentage = (count / max(total_created, 1)) * 100 if total_created > 0 else 0

            distribution.append({
                'priority': priority.capitalize(),
                'count': count,
                'percentage': round(percentage, 2),
            })

        return distribution

    @staticmethod
    def get_peak_hours(user, period_days=30):
        """Get peak productive hours."""
        period_days = AnalyticsService.validate_period(period_days)
        start_date = timezone.now().date() - timedelta(days=period_days)
        start_dt = timezone.make_aware(datetime.combine(start_date, datetime.min.time()))

        completed_tasks = Task.objects.filter(
            user=user,
            status='completed',
            completed_at__gte=start_dt
        ).values_list('completed_at', flat=True)

        hour_counts = [0] * 24
        for completed_at in completed_tasks:
            if completed_at:
                hour = completed_at.hour
                hour_counts[hour] += 1

        peak_hours = []
        hour_labels = ['12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM', '6 AM', '7 AM', '8 AM',
                      '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM',
                      '6 PM', '7 PM', '8 PM', '9 PM', '10 PM', '11 PM']

        for hour, count in enumerate(hour_counts):
            peak_hours.append({
                'hour': hour,
                'count': count,
                'label': hour_labels[hour],
            })

        return peak_hours

    @staticmethod
    def calculate_streak(user):
        """Calculate current streak and update StreakLog."""
        completed_dates = Task.objects.filter(
            user=user,
            status='completed',
            completed_at__isnull=False
        ).values_list('completed_at__date', flat=True).distinct().order_by('-completed_at__date')

        completed_dates = list(set(completed_dates))
        completed_dates.sort(reverse=True)

        if not completed_dates:
            return {
                'current_streak': 0,
                'best_streak': 0,
                'last_active_date': None,
                'last_7_days': [],
            }

        # Calculate current streak
        current_streak = 0
        today = timezone.now().date()
        expected_date = today

        for completed_date in completed_dates:
            if completed_date == expected_date or completed_date == today:
                current_streak += 1
                expected_date = completed_date - timedelta(days=1)
            else:
                break

        # Calculate best streak
        best_streak = 0
        current_seq = 1
        for i in range(len(completed_dates) - 1):
            if completed_dates[i] - completed_dates[i + 1] == timedelta(days=1):
                current_seq += 1
            else:
                best_streak = max(best_streak, current_seq)
                current_seq = 1
        best_streak = max(best_streak, current_seq)

        # Get last 7 days activity
        last_7_days = []
        for i in range(7):
            check_date = today - timedelta(days=i)
            is_active = check_date in completed_dates

            StreakLog.objects.update_or_create(
                user=user,
                date=check_date,
                defaults={
                    'tasks_completed': Task.objects.filter(
                        user=user,
                        status='completed',
                        completed_at__date=check_date
                    ).count(),
                    'is_active_day': is_active,
                }
            )

            last_7_days.insert(0, {
                'date': check_date,
                'active': is_active,
            })

        last_active_date = completed_dates[0] if completed_dates else None

        return {
            'current_streak': current_streak,
            'best_streak': max(best_streak, current_streak),
            'last_active_date': last_active_date,
            'last_7_days': last_7_days,
        }

    @staticmethod
    def get_daily_reports(user, period_days=30, page=1, page_size=10):
        """Get paginated daily reports."""
        period_days = AnalyticsService.validate_period(period_days)
        start_date = timezone.now().date() - timedelta(days=period_days)

        # Generate reports if needed
        current_date = start_date
        while current_date <= timezone.now().date():
            AnalyticsService.generate_daily_report(user, current_date)
            current_date += timedelta(days=1)

        reports = DailyReport.objects.filter(
            user=user,
            date__gte=start_date
        ).order_by('-date')

        paginator = Paginator(reports, page_size)
        page_obj = paginator.get_page(page)

        return {
            'count': paginator.count,
            'next': page_obj.has_next(),
            'previous': page_obj.has_previous(),
            'results': list(page_obj.object_list),
        }

