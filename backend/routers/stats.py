"""Stats Router — Mood statistics and analytics"""

from fastapi import APIRouter
from database.db import get_db
from services.mimo_client import get_weekly_summary
from datetime import datetime, timedelta

router = APIRouter()


@router.get("/stats/overview")
async def stats_overview():
    """Get overall mood statistics."""
    conn = get_db()
    cursor = conn.cursor()

    # Total entries
    cursor.execute("SELECT COUNT(*) as count FROM journals")
    total = cursor.fetchone()["count"]

    # Average mood score
    cursor.execute("SELECT AVG(mood_score) as avg_score FROM journals")
    avg_score = cursor.fetchone()["avg_score"] or 0

    # Most common mood
    cursor.execute("""
        SELECT mood, COUNT(*) as count FROM journals
        GROUP BY mood ORDER BY count DESC LIMIT 1
    """)
    common = cursor.fetchone()

    # Streak
    cursor.execute("SELECT DISTINCT DATE(created_at) as day FROM journals ORDER BY day DESC")
    days = [row["day"] for row in cursor.fetchall()]
    streak = 0
    expected = datetime.utcnow().date()
    for day_str in days:
        day = datetime.strptime(day_str, "%Y-%m-%d").date()
        if day == expected:
            streak += 1
            expected -= timedelta(days=1)
        elif day < expected:
            break

    # Mood distribution
    cursor.execute("""
        SELECT mood, emoji, COUNT(*) as count
        FROM journals GROUP BY mood ORDER BY count DESC
    """)
    distribution = [dict(row) for row in cursor.fetchall()]

    # This week's entries
    week_ago = (datetime.utcnow() - timedelta(days=7)).strftime("%Y-%m-%d")
    cursor.execute("SELECT COUNT(*) as count FROM journals WHERE DATE(created_at) >= ?", (week_ago,))
    this_week = cursor.fetchone()["count"]

    conn.close()

    return {
        "total_entries": total,
        "average_score": round(avg_score, 1),
        "streak": streak,
        "most_common_mood": dict(common) if common else None,
        "mood_distribution": distribution,
        "entries_this_week": this_week,
    }


@router.get("/stats/weekly")
async def weekly_mood():
    """Get mood data for the past 7 days."""
    conn = get_db()
    cursor = conn.cursor()

    days_data = []
    for i in range(6, -1, -1):
        day = (datetime.utcnow() - timedelta(days=i)).strftime("%Y-%m-%d")
        cursor.execute(
            "SELECT AVG(mood_score) as avg_score, COUNT(*) as count FROM journals WHERE DATE(created_at) = ?",
            (day,),
        )
        row = cursor.fetchone()
        days_data.append({
            "date": day,
            "avg_score": round(row["avg_score"] or 0, 1),
            "count": row["count"],
        })

    conn.close()
    return {"days": days_data}


@router.get("/stats/timeline")
async def mood_timeline(limit: int = 30):
    """Get mood timeline for chart."""
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT DATE(created_at) as date, mood_score, mood, emoji
        FROM journals ORDER BY created_at DESC LIMIT ?
    """, (limit,))
    entries = [dict(row) for row in cursor.fetchall()]
    conn.close()

    return {"entries": entries}


@router.get("/stats/weekly-summary")
async def ai_weekly_summary():
    """Get AI-generated weekly mood summary."""
    conn = get_db()
    cursor = conn.cursor()

    week_ago = (datetime.utcnow() - timedelta(days=7)).strftime("%Y-%m-%d")
    cursor.execute(
        "SELECT * FROM journals WHERE DATE(created_at) >= ? ORDER BY created_at DESC",
        (week_ago,),
    )
    entries = [dict(row) for row in cursor.fetchall()]
    conn.close()

    if not entries:
        return {"has_data": False, "message": "No entries this week yet!"}

    summary = await get_weekly_summary(entries)
    return {"has_data": True, "entries_count": len(entries), **summary}
