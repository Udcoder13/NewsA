import requests
import logging
from django.conf import settings
from django.utils import timezone
from datetime import datetime, timedelta

from google import genai

from .models import NewsPost

logger = logging.getLogger(__name__)

NEWS_API_BASE = "https://newsapi.org/v2"

CATEGORY_MAP = {
    "technology": "technology",
    "business": "business",
    "science": "science",
    "health": "health",
    "sports": "sports",
    "entertainment": "entertainment",
    "general": "general",
}


# News API Service
class NewsAPIService:
    @staticmethod
    def fetch_and_store():
        api_key = settings.NEWS_API_KEY

        if not api_key:
            raise ValueError("NEWS_API_KEY missing in settings")

        added = 0
        updated = 0

        categories = ["technology", "business", "science", "health", "general"]

        for category in categories:
            params = {
                "apiKey": api_key,
                "q": category,
                "language": "en",
                "sortBy": "publishedAt",
                "pageSize": 20,
            }

            try:
                response = requests.get(
                    f"{NEWS_API_BASE}/everything",  # ✅ FIXED (single slash)
                    params=params,
                    timeout=10,
                )
                response.raise_for_status()
                data = response.json()

                logger.info(
                    "NewsAPI category=%s totalResults=%s",
                    category,
                    data.get("totalResults"),
                )

            except requests.RequestException as e:
                logger.error("NewsAPI error (%s): %s", category, e)
                continue

            for art in data.get("articles", []):
                title = (art.get("title") or "").strip()
                url = (art.get("url") or "").strip()

                if not title or not url:
                    continue

                obj, created = NewsPost.objects.update_or_create(
                    source_url=url,
                    defaults={
                        "title": title,
                        "content": (art.get("content") or art.get("description") or ""),
                        "category": category,
                        "published_date": _parse_published(
                            art.get("publishedAt")
                        ),
                    },
                )

                if created:
                    added += 1
                else:
                    updated += 1

        return {
            "added": added,
            "updated": updated,
        }


# Gemini AI Service
class GeminiService:
    @staticmethod
    def generate_weekly_summary():
        client = genai.Client(api_key=settings.GEMINI_API_KEY)

        one_week_ago = timezone.now() - timedelta(days=7)

        articles = NewsPost.objects.filter(
            published_date__gte=one_week_ago
        ).order_by("-published_date")[:8]

        if not articles.exists():
            return "No significant news articles were published in the last week."

        headlines = "\n".join(f"- {a.title}" for a in articles)

        prompt = f"""
Summarize the following weekly news headlines.
Keep it concise and neutral.

Headlines:
{headlines}
"""

        try:
            response = client.models.generate_content(
                model="models/gemini-flash-latest",
                contents=prompt,
            )
            return response.text.strip()

        except Exception as e:
            return (
                "Weekly summary is temporarily unavailable due to API limits. "
                "Please try again later."
            )


# Helpers
def _parse_published(value):
    if not value:
        return timezone.now()
    try:
        if value.endswith("Z"):
            value = value[:-1] + "+00:00"
        return datetime.fromisoformat(value)
    except Exception:
        return timezone.now()
