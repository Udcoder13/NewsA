from rest_framework import viewsets, status, generics
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly, AllowAny
from rest_framework.views import APIView
from django.contrib.auth.models import User

from .models import NewsPost, Comment
from .serializers import (
    NewsPostSerializer,
    NewsPostListSerializer,
    CommentSerializer,
    UserCreateSerializer,
)
from .permissions import IsOwnerOrReadOnly


# --- Comment CRUD ---
class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]

    def get_queryset(self):
        qs = Comment.objects.select_related('user', 'news_post')
        news_post_id = self.request.query_params.get('news_post')
        if news_post_id:
            qs = qs.filter(news_post_id=news_post_id)
        return qs

    def perform_create(self, serializer):
        news_post_id = self.request.data.get("news_post")
        if not news_post_id:
            raise ValueError("news_post is required")

        news_post = NewsPost.objects.get(id=news_post_id)

        serializer.save(
        user=self.request.user,
        news_post=news_post
           )

    def update(self, request, *args, **kwargs):
        
        instance = self.get_object()

        data = request.data.copy()
        data['news_post'] = instance.news_post.id 

        serializer = self.get_serializer(
            instance,
            data=data,
            partial=(request.method == 'PATCH')
        )
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)

        return Response(serializer.data)


#News posts
class NewsPostList(generics.ListAPIView):
    queryset = NewsPost.objects.all()
    serializer_class = NewsPostListSerializer
    permission_classes = [AllowAny]


class NewsPostDetail(generics.RetrieveAPIView):
    queryset = NewsPost.objects.all()
    serializer_class = NewsPostSerializer
    permission_classes = [AllowAny]


#User registration
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserCreateSerializer
    permission_classes = [AllowAny]


class NewsFetchView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        from .services import NewsAPIService
        try:
            result = NewsAPIService.fetch_and_store()
            return Response({
                 "added": result["added"],
                 "updated": result["updated"],
                 "message": f'Added {result["added"]} new articles, updated {result["updated"]}.'
                       })

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )


class DashboardStatsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        from django.db.models import Count
        from django.db.models.functions import TruncDate

        total_news = NewsPost.objects.count()
        total_comments = Comment.objects.count()
        engagement = (total_comments / total_news * 100) if total_news else 0

        articles_by_category = list(
            NewsPost.objects.values('category').annotate(count=Count('id')).order_by('-count')
        )

        comments_trend = list(
            Comment.objects.annotate(date=TruncDate('created_at'))
            .values('date')
            .annotate(count=Count('id'))
            .order_by('date')
        )

        return Response({
            'total_news': total_news,
            'total_comments': total_comments,
            'engagement_rate': round(engagement, 2),
            'articles_by_category': articles_by_category,
            'comments_trend': comments_trend,
        })


class WeeklySummaryView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        from .services import GeminiService
        try:
            summary = GeminiService.generate_weekly_summary()
            return Response({'summary': summary})
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
