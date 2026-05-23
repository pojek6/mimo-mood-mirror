"""MiMo V2.5 API Client for Mood Analysis"""

import httpx
import json
import re
import os

MIMO_API_KEY = os.getenv("MIMO_API_KEY", "tp-seapt2fasaj2qlkii4tjqryuigtuj6tj59d721nkjvl5zdus")
MIMO_BASE_URL = os.getenv("MIMO_BASE_URL", "https://token-plan-sgp.xiaomimimo.com/v1")
MIMO_MODEL = os.getenv("MIMO_MODEL", "mimo-v2.5-pro")


async def analyze_mood(entry: str) -> dict:
    """Analyze mood from journal entry using MiMo AI."""
    prompt = f"""You are a warm, empathetic mood analyst. Analyze this journal entry and return ONLY valid JSON.

Journal entry: "{entry}"

Return this JSON (no other text):
{{
  "mood": "happy",
  "mood_score": 8,
  "emoji": "😊",
  "color": "#22c55e",
  "insight": "Short warm insight about their emotional state",
  "encouragement": "Short personal encouragement",
  "keywords": ["keyword1", "keyword2", "keyword3"]
}}

mood must be one of: ecstatic, happy, content, neutral, anxious, sad, angry, stressed, grateful, excited, tired, lonely
mood_score: 1-10 (1=very negative, 10=very positive)
color: hex color (warm for positive, cool for negative)
Be genuine. Don't be overly positive if negative."""

    content = await _call_mimo(prompt)
    return _extract_json(content)


async def get_weekly_summary(entries: list[dict]) -> dict:
    """Generate a weekly mood summary."""
    entries_text = "\n".join(
        f"- [{e['created_at']}] Mood: {e['mood']} ({e['mood_score']}/10): {e['entry'][:100]}..."
        for e in entries
    )

    prompt = f"""Based on this week's journal entries, provide a mood summary. Return ONLY valid JSON.

Entries:
{entries_text}

Return JSON (no other text):
{{
  "overall_mood": "content",
  "average_score": 6.5,
  "dominant_emotions": ["grateful", "tired"],
  "pattern": "Brief observation about mood patterns",
  "suggestion": "Helpful suggestion for next week",
  "highlight": "Best moment from entries"
}}"""

    content = await _call_mimo(prompt)
    return _extract_json(content)


async def _call_mimo(prompt: str, max_tokens: int = 500) -> str:
    """Call MiMo API with just user message (no system message)."""
    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.post(
            f"{MIMO_BASE_URL}/chat/completions",
            headers={
                "Authorization": f"Bearer {MIMO_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": MIMO_MODEL,
                "messages": [
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.7,
                "max_tokens": max_tokens,
            },
        )
        response.raise_for_status()
        data = response.json()
        return data["choices"][0]["message"]["content"]


def _extract_json(text: str) -> dict:
    """Extract JSON from AI response."""
    if not text or text.strip() == "":
        return _fallback()

    # Try code block extraction
    json_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if json_match:
        text = json_match.group(1).strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        try:
            return json.loads(text[start:end + 1])
        except json.JSONDecodeError:
            pass

    return _fallback()


def _fallback() -> dict:
    """Return fallback response."""
    return {
        "mood": "neutral",
        "mood_score": 5,
        "emoji": "😐",
        "color": "#6b7280",
        "insight": "I detected your entry but couldn't analyze the mood fully.",
        "encouragement": "Keep journaling — it gets better! 💪",
        "keywords": ["reflection"],
    }
