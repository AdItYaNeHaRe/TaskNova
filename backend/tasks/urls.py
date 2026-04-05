from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CategoryViewSet, TaskViewSet, TaskCommentViewSet,
    TaskExportView, SingleTaskExportView
)

app_name = 'tasks'

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'', TaskViewSet, basename='task')

# Nested router for task comments
class NestedCommentRouter(DefaultRouter):
    def __init__(self, parent_prefix, parent_viewset):
        super().__init__()
        self.parent_prefix = parent_prefix
        self.parent_viewset = parent_viewset

task_router = DefaultRouter()
task_router.register(r'', TaskViewSet, basename='task')

urlpatterns = [
    # Export routes must come before router to be matched first
    path('export/', TaskExportView.as_view(), name='task-export'),
    path('<int:task_id>/export/', SingleTaskExportView.as_view(), name='single-task-export'),
    path('<int:task_id>/comments/', TaskCommentViewSet.as_view({'get': 'list', 'post': 'create'}), name='task-comments-list'),
    path('<int:task_id>/comments/<int:pk>/', TaskCommentViewSet.as_view({'delete': 'destroy'}), name='task-comments-detail'),
    # Router patterns come last (lowest priority)
    path('', include(router.urls)),
]
