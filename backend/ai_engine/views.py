from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import ListAPIView
from .models import AIInsight, ProductivityLog
from .serializers import AIInsightSerializer, ProductivityLogSerializer, AIAnalysisResultSerializer
from .ai_service import TaskAIService
from tasks.serializers import TaskListSerializer


class RunAnalysisView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        """Run full AI analysis for current user."""
        result = TaskAIService.run_full_analysis(request.user)
        serializer = AIAnalysisResultSerializer(result)
        return Response(serializer.data, status=status.HTTP_200_OK)


class AIInsightListView(ListAPIView):
    serializer_class = AIInsightSerializer
    permission_classes = (permissions.IsAuthenticated,)
    ordering = ('-created_at',)

    def get_queryset(self):
        return AIInsight.objects.filter(
            user=self.request.user,
            is_dismissed=False
        ).order_by('-created_at')


class DismissInsightView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def patch(self, request, pk=None):
        """Mark insight as dismissed."""
        try:
            insight = AIInsight.objects.get(id=pk, user=request.user)
        except AIInsight.DoesNotExist:
            return Response(
                {'detail': 'Insight not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        insight.is_dismissed = True
        insight.save(update_fields=['is_dismissed'])
        serializer = AIInsightSerializer(insight)
        return Response(serializer.data, status=status.HTTP_200_OK)


class MarkInsightReadView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def patch(self, request, pk=None):
        """Mark insight as read."""
        try:
            insight = AIInsight.objects.get(id=pk, user=request.user)
        except AIInsight.DoesNotExist:
            return Response(
                {'detail': 'Insight not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        insight.is_read = True
        insight.save(update_fields=['is_read'])
        serializer = AIInsightSerializer(insight)
        return Response(serializer.data, status=status.HTTP_200_OK)


class RecommendationsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get top 5 recommended tasks to work on."""
        recommendations = TaskAIService.generate_task_recommendations(request.user)
        serializer = TaskListSerializer(recommendations, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class DeadlineRiskView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get deadline risk analysis."""
        risks = TaskAIService.analyze_deadline_risk(request.user)
        return Response(risks, status=status.HTTP_200_OK)


class WorkloadView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        """Get current workload score and level."""
        workload = TaskAIService.calculate_workload_score(request.user)
        return Response(workload, status=status.HTTP_200_OK)
