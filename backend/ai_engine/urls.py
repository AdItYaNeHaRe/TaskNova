from django.urls import path
from .views import (
    RunAnalysisView, AIInsightListView, DismissInsightView,
    MarkInsightReadView, RecommendationsView, DeadlineRiskView, WorkloadView
)

app_name = 'ai_engine'

urlpatterns = [
    path('analyze/', RunAnalysisView.as_view(), name='run-analysis'),
    path('insights/', AIInsightListView.as_view(), name='insights-list'),
    path('insights/<int:pk>/dismiss/', DismissInsightView.as_view(), name='dismiss-insight'),
    path('insights/<int:pk>/read/', MarkInsightReadView.as_view(), name='read-insight'),
    path('recommendations/', RecommendationsView.as_view(), name='recommendations'),
    path('deadline-risk/', DeadlineRiskView.as_view(), name='deadline-risk'),
    path('workload/', WorkloadView.as_view(), name='workload'),
]
