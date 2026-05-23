"""Journal Router — Create and manage mood journal entries"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from database.db import get_db
from services.mimo_client import analyze_mood
from datetime import datetime, timedelta

router = APIRouter()


class JournalCreate(BaseModel):
    entry: str


@router.post("/journal")
async def create_journal(data: JournalCreate):
    """Create a new journal entry with AI mood analysis."""
    if not data.entry.strip():
        raise HTTPException(status_code=400, detail="Journal entry cannot be empty")

    # Analyze mood with MiMo AI
    result = await analyze_mood(data.entry)

    # Save to database
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        """INSERT INTO journals (entry, mood, mood_score, emoji, color, insight, encouragement, keywords)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            data.entry,
            result["mood"],
            result["mood_score"],
            result["emoji"],
            result["color"],
            result["insight"],
            result["encouragement"],
            json.dumps(result.get("keywords", [])),
        ),
    )
    entry_id = cursor.lastrowid
    conn.commit()

    # Fetch saved entry
    cursor.execute("SELECT * FROM journals WHERE id = ?", (entry_id,))
    entry = dict(cursor.fetchone())
    conn.close()

    return {
        "id": entry["id"],
        "entry": entry["entry"],
        "mood": entry["mood"],
        "mood_score": entry["mood_score"],
        "emoji": entry["emoji"],
        "color": entry["color"],
        "insight": entry["insight"],
        "encouragement": entry["encouragement"],
        "keywords": result.get("keywords", []),
        "created_at": entry["created_at"],
    }


import json


@router.get("/journal")
async def list_journals(limit: int = 30):
    """Get recent journal entries."""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM journals ORDER BY created_at DESC LIMIT ?",
        (limit,),
    )
    entries = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return {"entries": entries, "count": len(entries)}


@router.get("/journal/today")
async def get_today():
    """Check if user already journaled today."""
    today = datetime.utcnow().strftime("%Y-%m-%d")
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM journals WHERE DATE(created_at) = ? ORDER BY created_at DESC LIMIT 1",
        (today,),
    )
    entry = cursor.fetchone()
    conn.close()

    if entry:
        return {"has_entry": True, "entry": dict(entry)}
    return {"has_entry": False}


@router.get("/journal/streak")
async def get_streak():
    """Calculate journal streak (consecutive days)."""
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT DISTINCT DATE(created_at) as day
        FROM journals
        ORDER BY day DESC
    """)
    days = [row["day"] for row in cursor.fetchall()]
    conn.close()

    streak = 0
    expected = datetime.utcnow().date()

    for day_str in days:
        day = datetime.strptime(day_str, "%Y-%m-%d").date()
        if day == expected:
            streak += 1
            expected -= timedelta(days=1)
        elif day < expected:
            break

    return {"streak": streak, "last_entry": days[0] if days else None}
