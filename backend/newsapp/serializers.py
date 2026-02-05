from rest_framework import serializers
from django.contrib.auth.models import User
from .models import NewsPost, Comment


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email')
        read_only_fields = ('id',)


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ('username', 'email', 'password')

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
        )
        return user


class NewsPostSerializer(serializers.ModelSerializer):
    comment_count = serializers.SerializerMethodField()

    class Meta:
        model = NewsPost
        fields = (
            'id', 'title', 'content', 'source_url', 'category',
            'published_date', 'created_at', 'updated_at', 'comment_count',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def get_comment_count(self, obj):
        return obj.comments.count()


class NewsPostListSerializer(serializers.ModelSerializer):
    comment_count = serializers.SerializerMethodField()

    class Meta:
        model = NewsPost
        fields = (
            'id', 'title', 'content', 'source_url', 'category',
            'published_date', 'created_at', 'comment_count',
        )

    def get_comment_count(self, obj):
        return obj.comments.count()


class CommentSerializer(serializers.ModelSerializer):
    user_username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Comment
        fields = (
            'id',
            'text',
            'user',
            'user_username',
            'news_post',
            'created_at',
            'updated_at',
        )
        # 🔥 IMPORTANT FIX
        read_only_fields = (
            'id',
            'user',
            'created_at',
            'updated_at',
        )

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
