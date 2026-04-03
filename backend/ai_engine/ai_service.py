from datetime import datetime, timedelta
from django.utils import timezone
from django.db.models import Q, Count
import numpy as np
from tasks.models import Task
from .models import AIInsight, ProductivityLog


class TaskAIService:
    """Core AI engine for task analysis and recommendations."""

    @staticmethod
    def calculate_priority_score(task):
        """
        Calculate priority score for a task (0.0 to 1.0).

        Factors:
        - Days until due (closer = higher)
        - User-set priority (urgent=1.0, high=0.75, medium=0.5, low=0.25)
        - Overdue penalty (+0.3)
        - Estimated minutes (longer tasks score slightly higher)
        """
        base_score = 0.0

        # Factor 1: User-set priority
        priority_weights = {
            'urgent': 1.0,
            'high': 0.75,
            'medium': 0.5,
            'low': 0.25,
        }
        base_score = priority_weights.get(task.priority, 0.5)

        # Factor 2: Days until due date
        if task.due_date:
            now = timezone.now()
            days_until = (task.due_date - now).days

            if days_until < 0:
                # Overdue: add penalty
                base_score += 0.3
            elif days_until == 0:
                # Due today: boost significantly
                base_score += 0.25
            elif days_until <= 3:
                # Due within 3 days: moderate boost
                base_score += 0.15
            elif days_until <= 7:
                # Due within 7 days: light boost
                base_score += 0.1

        # Factor 3: Estimated minutes (longer tasks score slightly higher)
        if task.estimated_minutes:
            minutes_boost = min(task.estimated_minutes / 480.0, 0.1)  # Cap at 0.1 for 8 hours
            base_score += minutes_boost

        # Normalize to 0.0-1.0 range
        final_score = min(base_score, 1.0)
        return round(final_score, 2)

    @staticmethod
    def analyze_deadline_risk(user):
        """
        Analyze deadline risk for incomplete tasks.

        Returns list of dicts with:
        - task_id, task_title, risk_level (critical/high/medium), days_remaining
        """
        incomplete_tasks = Task.objects.filter(
            user=user,
            status__in=['todo', 'in_progress'],
            due_date__isnull=False
        )

        risk_analysis = []
        now = timezone.now()

        for task in incomplete_tasks:
            if task.due_date:
                days_remaining = (task.due_date - now).days

                if days_remaining < 0:
                    risk_level = 'critical'
                elif days_remaining <= 1:
                    risk_level = 'critical'
                elif days_remaining <= 2:
                    risk_level = 'high'
                elif days_remaining <= 5:
                    risk_level = 'medium'
                else:
                    risk_level = None

                if risk_level:
                    risk_analysis.append({
                        'task_id': task.id,
                        'task_title': task.title,
                        'risk_level': risk_level,
                        'days_remaining': days_remaining,
                    })

        return sorted(risk_analysis, key=lambda x: x['days_remaining'])

    @staticmethod
    def generate_task_recommendations(user):
        """
        Generate top 5 tasks the user should work on now.
        Ordered by ai_priority_score descending, excluding completed/cancelled.
        """
        tasks = Task.objects.filter(
            user=user,
            status__in=['todo', 'in_progress']
        ).order_by('-ai_priority_score')[:5]

        return list(tasks)

    @staticmethod
    def generate_productivity_tip(user):
        """
        Analyze productivity logs for last 7 days, return an insight string.
        """
        seven_days_ago = timezone.now().date() - timedelta(days=7)
        logs = ProductivityLog.objects.filter(
            user=user,
            date__gte=seven_days_ago
        ).order_by('-date')

        if not logs.exists():
            return "Start logging your tasks and focus time to get personalized productivity tips!"

        avg_completed = sum(log.tasks_completed for log in logs) / len(logs)
        avg_focus = sum(log.focus_minutes for log in logs) / len(logs)
        avg_productivity = sum(log.productivity_score for log in logs) / len(logs)

        if avg_completed < 2:
            return "You've been completing fewer tasks lately. Try breaking down large tasks into smaller steps to build momentum."
        elif avg_productivity > 0.8:
            return "Excellent work! You're maintaining a high productivity level. Consider taking on a challenging project to keep your momentum going."
        elif avg_focus < 120:
            return "Your focus time is low. Try dedicating one focused work session per day without distractions to boost productivity."
        else:
            return "You're on a good track! Keep maintaining your current pace and try tackling on of your high-priority items."

    @staticmethod
    def calculate_workload_score(user):
        """
        Analyze incomplete tasks due in next 7 days.
        Returns dict: {level: 'low/moderate/high/overloaded', score: 0-100}
        """
        now = timezone.now()
        in_seven_days = now + timedelta(days=7)

        incomplete_count = Task.objects.filter(
            user=user,
            status__in=['todo', 'in_progress'],
            due_date__lte=in_seven_days,
            due_date__gte=now
        ).count()

        daily_goal = user.profile.daily_task_goal if hasattr(user, 'profile') else 5

        score = min(int((incomplete_count / max(daily_goal, 1)) * 100), 100)

        if incomplete_count == 0:
            level = 'low'
        elif incomplete_count <= daily_goal:
            level = 'moderate'
        elif incomplete_count <= daily_goal * 2:
            level = 'high'
        else:
            level = 'overloaded'

        return {
            'level': level,
            'score': score,
            'tasks_due_in_7_days': incomplete_count,
        }

    @staticmethod
    def run_full_analysis(user):
        """
        Run complete AI analysis for user:
        1. Calculate priority scores for all tasks
        2. Analyze deadline risks
        3. Generate recommendations
        4. Generate productivity tip
        5. Calculate workload
        6. Save AI insights
        7. Update user productivity score
        """
        # Update all task priority scores
        user_tasks = Task.objects.filter(user=user)
        for task in user_tasks:
            task.ai_priority_score = TaskAIService.calculate_priority_score(task)
            task.save(update_fields=['ai_priority_score'])

        # Analysis results
        deadline_risks = TaskAIService.analyze_deadline_risk(user)
        recommendations = TaskAIService.generate_task_recommendations(user)
        workload = TaskAIService.calculate_workload_score(user)
        productivity_tip = TaskAIService.generate_productivity_tip(user)

        # Clear old insights (keep only last 50)
        old_insights = AIInsight.objects.filter(user=user).order_by('-created_at')[50:]
        old_insights.delete()

        # Save deadline risk insights
        for risk in deadline_risks:
            task = Task.objects.get(id=risk['task_id'])
            AIInsight.objects.create(
                user=user,
                task=task,
                insight_type='deadline_risk',
                message=f"Task '{task.title}' is {risk['risk_level']} - due in {risk['days_remaining']} days",
                score=0.9 if risk['risk_level'] == 'critical' else 0.7,
            )

        # Save productivity tip insight
        if productivity_tip:
            AIInsight.objects.create(
                user=user,
                insight_type='productivity_tip',
                message=productivity_tip,
                score=0.8,
            )

        # Save workload warning if needed
        if workload['level'] in ['high', 'overloaded']:
            AIInsight.objects.create(
                user=user,
                insight_type='workload_warning',
                message=f"Your workload is {workload['level']} - you have {workload['tasks_due_in_7_days']} tasks due in the next 7 days",
                score=0.85 if workload['level'] == 'overloaded' else 0.7,
            )

        # Update user productivity score
        if hasattr(user, 'profile'):
            avg_completed = user.tasks.filter(
                status='completed',
                completed_at__gte=timezone.now() - timedelta(days=30)
            ).count()
            user.profile.productivity_score = min(avg_completed / max(user.profile.daily_task_goal, 1), 1.0)
            user.profile.save(update_fields=['productivity_score'])

        return {
            'deadline_risks': deadline_risks,
            'recommendations': [
                {
                    'id': task.id,
                    'title': task.title,
                    'priority': task.priority,
                    'ai_priority_score': task.ai_priority_score,
                    'due_date': task.due_date,
                }
                for task in recommendations
            ],
            'workload': workload,
            'productivity_tip': productivity_tip,
            'insights_generated': deadline_risks.__len__() + 1 + (1 if workload['level'] in ['high', 'overloaded'] else 0),
        }
