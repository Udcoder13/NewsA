from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import views

router = DefaultRouter()
router.register(r'comments', views.CommentViewSet, basename='comment')

urlpatterns = [
    path('', include(router.urls)),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('register/', views.RegisterView.as_view(), name='register'),
    path('news/', views.NewsPostList.as_view(), name='news-list'),
    path('news/<int:pk>/', views.NewsPostDetail.as_view(), name='news-detail'),
    path('news/fetch/', views.NewsFetchView.as_view(), name='news-fetch'),
    path('dashboard/stats/', views.DashboardStatsView.as_view(), name='dashboard-stats'),
    path('weekly-summary/', views.WeeklySummaryView.as_view(), name='weekly-summary'),
]
