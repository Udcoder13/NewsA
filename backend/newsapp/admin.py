from django.contrib import admin
from .models import NewsPost, Comment


@admin.register(NewsPost)
class NewsPostAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'published_date', 'created_at')
    list_filter = ('category', 'published_date')
    search_fields = ('title', 'content')


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ('text', 'user', 'news_post', 'created_at')
    list_filter = ('created_at',)
