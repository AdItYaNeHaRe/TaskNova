from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView, LoginView, LogoutView, UserProfileView,
    ChangePasswordView, UserStatsView, AvatarUploadView,
    NotificationPrefsView, PrivacySettingsView,
    DeleteAccountView, ExportDataView
)

app_name = 'users'

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('stats/', UserStatsView.as_view(), name='stats'),
    path('profile/avatar/', AvatarUploadView.as_view(), name='avatar-upload'),
    path('profile/notifications/', NotificationPrefsView.as_view(), name='notifications'),
    path('profile/privacy/', PrivacySettingsView.as_view(), name='privacy'),
    path('delete-account/', DeleteAccountView.as_view(), name='delete-account'),
    path('export-data/', ExportDataView.as_view(), name='export-data'),
]

