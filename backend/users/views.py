from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
import os
import json
from django.http import JsonResponse, FileResponse
from datetime import datetime
from .models import User, UserProfile
from .serializers import (
    RegisterSerializer, LoginSerializer, UserSerializer,
    UserProfileSerializer, ChangePasswordSerializer, UpdateProfileSerializer,
    ProfileSerializer, ProfileUpdateSerializer, AvatarUploadSerializer,
    NotificationPrefsSerializer, PrivacySettingsSerializer
)


class RegisterView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LogoutView(APIView):
    permission_classes = (IsAuthenticated,)

    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if not refresh_token:
                return Response(
                    {'detail': 'Refresh token is required.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(
                {'detail': 'Logged out successfully.'},
                status=status.HTTP_200_OK
            )
        except Exception as e:
            return Response(
                {'detail': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class UserProfileView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        # Always ensure profile exists
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            profile = UserProfile.objects.create(user=request.user)

        # Return BOTH user and profile — frontend needs user fields (email, name etc.)
        return Response({
            'user': UserSerializer(request.user).data,
            'profile': UserProfileSerializer(profile).data,
        }, status=status.HTTP_200_OK)

    def _update_profile(self, request):
        """Helper method for both PUT and PATCH requests"""
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            profile = UserProfile.objects.create(user=request.user)

        # Update user fields (first_name, last_name, bio, avatar)
        user_serializer = UpdateProfileSerializer(
            request.user,
            data=request.data,
            partial=True
        )
        if not user_serializer.is_valid():
            return Response(
                user_serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )
        user_serializer.save()

        # Update profile fields (timezone, daily_task_goal, work_start_time, work_end_time)
        # Handle both 'daily_goal' (from frontend) and 'daily_task_goal' (model field)
        daily_goal = request.data.get('daily_goal') or request.data.get('daily_task_goal')
        profile_data = {
            'timezone': request.data.get('timezone', profile.timezone),
            'daily_task_goal': daily_goal if daily_goal is not None else profile.daily_task_goal,
            'work_start_time': request.data.get('work_start_time', profile.work_start_time),
            'work_end_time': request.data.get('work_end_time', profile.work_end_time),
        }
        profile_serializer = UserProfileSerializer(
            profile,
            data=profile_data,
            partial=True
        )
        if profile_serializer.is_valid():
            profile_serializer.save()

        return Response({
            'user': UserSerializer(request.user).data,
            'profile': profile_serializer.data,
        }, status=status.HTTP_200_OK)

    def put(self, request):
        return self._update_profile(request)

    def patch(self, request):
        return self._update_profile(request)


class ChangePasswordView(APIView):
    permission_classes = (IsAuthenticated,)

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        if serializer.is_valid():
            if not request.user.check_password(
                serializer.validated_data['old_password']
            ):
                return Response(
                    {'old_password': 'Incorrect password.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            request.user.set_password(serializer.validated_data['new_password'])
            request.user.save()
            return Response(
                {'detail': 'Password changed successfully.'},
                status=status.HTTP_200_OK
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserStatsView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            profile = UserProfile.objects.create(user=request.user)

        # Try to get real task counts if tasks app is available
        try:
            from tasks.models import Task
            total_tasks = Task.objects.filter(user=request.user).count()
            completed_tasks = Task.objects.filter(
                user=request.user, status='completed'
            ).count()
        except Exception:
            total_tasks = 0
            completed_tasks = 0

        stats = {
            'total_tasks': total_tasks,
            'completed_tasks': completed_tasks,
            'productivity_score': profile.productivity_score,
            'daily_task_goal': profile.daily_task_goal,
        }
        return Response(stats, status=status.HTTP_200_OK)


class ProfileView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        serializer = ProfileSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def patch(self, request):
        serializer = ProfileUpdateSerializer(
            request.user,
            data=request.data,
            partial=True,
            context={'request': request}
        )
        if serializer.is_valid():
            serializer.save()
            return Response(
                ProfileSerializer(request.user).data,
                status=status.HTTP_200_OK
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AvatarUploadView(APIView):
    permission_classes = (IsAuthenticated,)

    def post(self, request):
        serializer = AvatarUploadSerializer(
            request.user,
            data=request.data,
            partial=True
        )
        if serializer.is_valid():
            # Delete old avatar file if exists
            if request.user.avatar:
                try:
                    os.remove(request.user.avatar.path)
                except (OSError, ValueError):
                    pass
            serializer.save()
            return Response(
                {'avatar_url': request.user.avatar_url},
                status=status.HTTP_200_OK
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request):
        if request.user.avatar:
            try:
                os.remove(request.user.avatar.path)
            except (OSError, ValueError):
                pass
            request.user.avatar = None
            request.user.save()
        return Response(status=status.HTTP_204_NO_CONTENT)


class NotificationPrefsView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            profile = UserProfile.objects.create(user=request.user)
        return Response(
            profile.notification_preferences,
            status=status.HTTP_200_OK
        )

    def patch(self, request):
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            profile = UserProfile.objects.create(user=request.user)

        serializer = NotificationPrefsSerializer(data=request.data, partial=True)
        if serializer.is_valid():
            # Merge with existing preferences
            prefs = profile.notification_preferences.copy()
            prefs.update(serializer.validated_data)
            profile.notification_preferences = prefs
            profile.save()
            return Response(prefs, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PrivacySettingsView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            profile = UserProfile.objects.create(user=request.user)
        return Response(
            profile.privacy_settings,
            status=status.HTTP_200_OK
        )

    def patch(self, request):
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            profile = UserProfile.objects.create(user=request.user)

        serializer = PrivacySettingsSerializer(data=request.data, partial=True)
        if serializer.is_valid():
            # Merge with existing settings
            settings = profile.privacy_settings.copy()
            settings.update(serializer.validated_data)
            profile.privacy_settings = settings
            profile.save()
            return Response(settings, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ChangePasswordAPIView(APIView):
    permission_classes = (IsAuthenticated,)

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        if serializer.is_valid():
            if not request.user.check_password(
                serializer.validated_data['current_password']
            ):
                return Response(
                    {'current_password': 'Current password is incorrect.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            request.user.set_password(serializer.validated_data['new_password'])
            request.user.save()
            return Response(
                {'detail': 'Password changed successfully.'},
                status=status.HTTP_200_OK
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DeleteAccountView(APIView):
    permission_classes = (IsAuthenticated,)

    def delete(self, request):
        confirmation = request.data.get('confirmation', '')
        if confirmation != 'DELETE':
            return Response(
                {'detail': 'Confirmation must be "DELETE" to proceed.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Delete avatar file if exists
        if request.user.avatar:
            try:
                os.remove(request.user.avatar.path)
            except (OSError, ValueError):
                pass

        user_id = request.user.id
        request.user.delete()
        return Response(
            {'detail': 'Account deleted successfully.'},
            status=status.HTTP_204_NO_CONTENT
        )


class ExportDataView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        user = request.user
        try:
            profile = user.profile
        except UserProfile.DoesNotExist:
            profile = UserProfile.objects.create(user=user)

        # Collect user data
        user_data = {
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'bio': user.bio,
            'date_joined': user.date_joined.isoformat(),
            'timezone': profile.timezone,
            'daily_goal': profile.daily_task_goal,
        }

        # Collect tasks data
        tasks_data = []
        try:
            from tasks.models import Task, Category
            tasks = Task.objects.filter(user=user).select_related('category').prefetch_related('comments')
            for task in tasks:
                task_obj = {
                    'title': task.title,
                    'description': task.description,
                    'status': task.status,
                    'priority': task.priority,
                    'due_date': task.due_date.isoformat() if task.due_date else None,
                    'completed_at': task.completed_at.isoformat() if task.completed_at else None,
                    'created_at': task.created_at.isoformat(),
                    'category': task.category.name if task.category else None,
                    'comments_count': task.comments.count(),
                }
                tasks_data.append(task_obj)
        except Exception:
            pass

        # Collect categories data
        categories_data = []
        try:
            from tasks.models import Category
            categories = Category.objects.filter(user=user)
            for cat in categories:
                cat_obj = {
                    'name': cat.name,
                    'color': cat.color,
                    'icon': cat.icon,
                    'description': cat.description,
                    'created_at': cat.created_at.isoformat(),
                }
                categories_data.append(cat_obj)
        except Exception:
            pass

        # Build export object
        export_data = {
            'export_date': datetime.now().isoformat(),
            'user': user_data,
            'tasks': tasks_data,
            'categories': categories_data,
            'notification_preferences': profile.notification_preferences,
            'privacy_settings': profile.privacy_settings,
        }

        # Return as JSON file download
        response = JsonResponse(export_data)
        response['Content-Disposition'] = f'attachment; filename="taskmaster_export_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json"'
        return response
