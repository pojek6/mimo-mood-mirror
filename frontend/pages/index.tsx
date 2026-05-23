import { useState, useEffect, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import {
  Heart, Sparkles, Sun, Moon, Cloud, Send, Flame, TrendingUp,
  Calendar, Star, ChevronDown, RefreshCw, BookOpen, BarChart3,
} from "lucide-react";

const API = "/api";

/* ── Types ────────────────────────────────────────────────────────── */
interface JournalEntry {
  id: number;
  entry: string;
  mood: string;
  mood_score: number;
  emoji: string;
  color: string;
  insight: string;
  encouragement: string;
  keywords: string[];
  created_at: string;
}
interface Stats {
  total_entries: number;
  average_score: number;
  streak: number;
  most_common_mood: { mood: string; emoji: string } | null;
  mood_distribution: { mood: string; emoji: string; count: number }[];
  entries_this_week: number;
}
interface WeeklyDay {
  date: string;
  avg_score: number;
  count: number;
}

type View = "write" | "result" | "history" | "stats";

/* ── Main Component ───────────────────────────────────────────────── */
export default function Home() {
  const [view, setView] = useState<View>("write");
  const [entry, setEntry] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<JournalEntry | null>(null);
  const [history, setHistory] = useState<JournalEntry[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [weekly, setWeekly] = useState<WeeklyDay[]>([]);
  const [streak, setStreak] = useState(0);
  const [todayEntry, setTodayEntry] = useState<JournalEntry | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /* ── Load Data ───────────────────────────────────────────────────── */
  const loadStats = useCallback(async () => {
    try {
      const [statsRes, weeklyRes, streakRes, todayRes] = await Promise.all([
        fetch(`${API}/stats/overview`),
        fetch(`${API}/stats/weekly`),
        fetch(`${API}/journal/streak`),
        fetch(`${API}/journal/today`),
      ]);
      const statsData = await statsRes.json();
      const weeklyData = await weeklyRes.json();
      const streakData = await streakRes.json();
      const todayData = await todayRes.json();

      setStats(statsData);
      setWeekly(weeklyData.days);
      setStreak(streakData.streak);
      if (todayData.has_entry) setTodayEntry(todayData.entry);
    } catch (err) { console.error(err); }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch(`${API}/journal?limit=20`);
      const data = await res.json();
      setHistory(data.entries);
    } catch (err) { console.error(err); }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  /* ── Submit Journal ──────────────────────────────────────────────── */
  const submitEntry = async () => {
    if (!entry.trim()) return toast.error("Tulis dulu perasaanmu hari ini!");
    if (entry.trim().length < 10) return toast.error("Coba tulis lebih dari 10 karakter ya!");

    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`${API}/journal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entry: entry.trim() }),
      });
      if (!res.ok) throw new Error("Gagal menganalisis mood");
      const data = await res.json();
      setResult(data);
      setView("result");
      setEntry("");
      loadStats();
      toast.success("Mood analyzed! ✨");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ── Format Date ─────────────────────────────────────────────────── */
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (hours < 1) return "Baru saja";
    if (hours < 24) return `${hours} jam lalu`;
    if (days === 1) return "Kemarin";
    if (days < 7) return `${days} hari lalu`;
    return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return "#22c55e";
    if (score >= 6) return "#14b8a6";
    if (score >= 4) return "#f59e0b";
    if (score >= 2) return "#f97316";
    return "#ef4444";
  };

  /* ── RENDER ──────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-indigo-950/50 to-purple-950/30">
      {/* Decorative floating emojis */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 text-4xl opacity-10 animate-float-slow">😊</div>
        <div className="absolute top-40 right-20 text-3xl opacity-10 animate-float" style={{ animationDelay: "1s" }}>🌟</div>
        <div className="absolute bottom-20 left-20 text-3xl opacity-10 animate-float-slow" style={{ animationDelay: "2s" }}>💜</div>
        <div className="absolute bottom-40 right-10 text-4xl opacity-10 animate-float" style={{ animationDelay: "0.5s" }}>🦋</div>
      </div>

      {/* Header */}
      <header className="relative bg-gray-900/50 backdrop-blur-md border-b border-gray-800/50 sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <button onClick={() => setView("write")} className="flex items-center gap-3 hover:opacity-80 transition">
            <div className="w-10 h-10 bg-gradient-to-br from-mood-grateful to-mood-sad rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-xl">🪞</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">MiMo Mood Mirror</h1>
              <p className="text-[10px] text-gray-500">Powered by MiMo V2.5</p>
            </div>
          </button>
          <div className="flex items-center gap-3">
            {streak > 0 && (
              <div className="flex items-center gap-1.5 bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/20">
                <Flame className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-bold text-amber-400">{streak}</span>
              </div>
            )}
            <button onClick={() => { loadHistory(); setView("history"); }}
              className="p-2.5 rounded-xl bg-gray-800/50 hover:bg-gray-800 transition text-gray-400 hover:text-white">
              <BookOpen className="w-4 h-4" />
            </button>
            <button onClick={() => { loadStats(); setView("stats"); }}
              className="p-2.5 rounded-xl bg-gray-800/50 hover:bg-gray-800 transition text-gray-400 hover:text-white">
              <BarChart3 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative max-w-2xl mx-auto px-4 py-6">
        {/* ── WRITE VIEW ────────────────────────────────────────────── */}
        {view === "write" && (
          <div className="space-y-6 animate-slide-up">
            {/* Today greeting */}
            <div className="text-center pt-8 pb-4">
              <div className="text-6xl mb-4 animate-float">
                {new Date().getHours() < 12 ? "🌅" : new Date().getHours() < 18 ? "☀️" : "🌙"}
              </div>
              <h2 className="text-2xl font-bold text-white mb-1">
                {new Date().getHours() < 12 ? "Selamat Pagi!" : new Date().getHours() < 18 ? "Selamat Siang!" : "Selamat Malam!"}
              </h2>
              <p className="text-gray-400 text-sm">
                {todayEntry
                  ? `Kamu sudah journal hari ini! Mood: ${todayEntry.emoji} ${todayEntry.mood}`
                  : "Bagaimana perasaanmu hari ini?"}
              </p>
            </div>

            {/* Journal Input */}
            <div className="glass rounded-3xl p-6 animate-pulse-glow">
              <textarea
                ref={textareaRef}
                className="w-full min-h-[180px] max-h-[300px] bg-transparent text-white text-lg placeholder-gray-500 resize-none focus:outline-none leading-relaxed"
                value={entry}
                onChange={(e) => setEntry(e.target.value)}
                placeholder="Ceritakan harimu... apa yang kamu rasakan? apa yang terjadi? apa yang membuatmu senang atau sedih hari ini?"
                disabled={loading}
              />
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-700/50">
                <span className="text-xs text-gray-600">{entry.length} karakter</span>
                <button
                  onClick={submitEntry}
                  disabled={loading || entry.trim().length < 10}
                  className="bg-gradient-to-r from-mood-grateful to-mood-sad hover:from-mood-sad hover:to-mood-grateful text-white font-bold px-6 py-2.5 rounded-2xl transition-all duration-300 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                      <span>Analisis...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Analisis Mood</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quick prompts */}
            {!todayEntry && (
              <div className="space-y-3">
                <p className="text-xs text-gray-600 text-center">Butuh inspirasi? Coba tulis tentang:</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {[
                    "Hal yang membuatku senang hari ini...",
                    "Sesuatu yang sedang aku pikirkan...",
                    "Hari ini aku merasa...",
                    "Yang aku syukuri hari ini...",
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => setEntry(prompt)}
                      className="text-xs bg-gray-800/30 text-gray-400 px-3 py-1.5 rounded-full hover:bg-gray-800/50 hover:text-gray-300 transition border border-gray-800"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Today's result if already journaled */}
            {todayEntry && (
              <button
                onClick={() => { setResult(todayEntry); setView("result"); }}
                className="w-full glass rounded-2xl p-4 text-left hover:bg-white/5 transition group"
              >
                <div className="flex items-center gap-4">
                  <div className="text-4xl">{todayEntry.emoji}</div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-200 capitalize">{todayEntry.mood}</p>
                    <p className="text-xs text-gray-500 line-clamp-2">{todayEntry.entry}</p>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-600 group-hover:text-gray-400 rotate-[-90deg]" />
                </div>
              </button>
            )}

            {/* Stats preview */}
            {stats && stats.total_entries > 0 && (
              <div className="grid grid-cols-3 gap-3">
                <div className="glass rounded-2xl p-4 text-center">
                  <Flame className="w-5 h-5 text-amber-400 mx-auto mb-1" />
                  <p className="text-xl font-bold text-white">{stats.streak}</p>
                  <p className="text-[10px] text-gray-500">Hari Streak</p>
                </div>
                <div className="glass rounded-2xl p-4 text-center">
                  <Heart className="w-5 h-5 text-mood-grateful mx-auto mb-1" />
                  <p className="text-xl font-bold text-white">{stats.average_score}</p>
                  <p className="text-[10px] text-gray-500">Rata-rata</p>
                </div>
                <div className="glass rounded-2xl p-4 text-center">
                  <Calendar className="w-5 h-5 text-mood-sad mx-auto mb-1" />
                  <p className="text-xl font-bold text-white">{stats.total_entries}</p>
                  <p className="text-[10px] text-gray-500">Total Entry</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── RESULT VIEW ───────────────────────────────────────────── */}
        {view === "result" && result && (
          <div className="space-y-6 animate-slide-up pt-4">
            {/* Back button */}
            <button onClick={() => setView("write")} className="text-sm text-gray-500 hover:text-gray-300 transition">
              ← Kembali
            </button>

            {/* Big mood display */}
            <div className="text-center space-y-4">
              <div className="text-8xl animate-float">{result.emoji}</div>
              <h2 className="text-3xl font-bold text-white capitalize">{result.mood}</h2>
              <div className="flex items-center justify-center gap-2">
                <span className="text-sm text-gray-400">Mood Score:</span>
                <span className="text-2xl font-bold" style={{ color: getScoreColor(result.mood_score) }}>
                  {result.mood_score}/10
                </span>
              </div>
              {/* Score bar */}
              <div className="max-w-xs mx-auto">
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${result.mood_score * 10}%`, background: `linear-gradient(90deg, ${getScoreColor(1)}, ${getScoreColor(result.mood_score)})` }} />
                </div>
                <div className="flex justify-between text-[10px] text-gray-600 mt-1">
                  <span>😔</span><span>😐</span><span>😊</span>
                </div>
              </div>
            </div>

            {/* Keywords */}
            {result.keywords && result.keywords.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2">
                {result.keywords.map((kw, i) => (
                  <span key={i} className="px-3 py-1 rounded-full text-xs font-medium"
                    style={{ background: result.color + "20", color: result.color, border: `1px solid ${result.color}30` }}>
                    {kw}
                  </span>
                ))}
              </div>
            )}

            {/* Insight */}
            <div className="glass rounded-2xl p-5">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-purple-400 mb-1">Insight</p>
                  <p className="text-sm text-gray-300 leading-relaxed">{result.insight}</p>
                </div>
              </div>
            </div>

            {/* Encouragement */}
            <div className="glass rounded-2xl p-5">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-pink-500/20 flex items-center justify-center shrink-0">
                  <Heart className="w-4 h-4 text-pink-400" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-pink-400 mb-1">Untukmu</p>
                  <p className="text-sm text-gray-300 leading-relaxed">{result.encouragement}</p>
                </div>
              </div>
            </div>

            {/* Journal excerpt */}
            <div className="glass rounded-2xl p-5">
              <p className="text-xs text-gray-500 mb-2">📝 Jurnal kamu:</p>
              <p className="text-sm text-gray-400 leading-relaxed italic">"{result.entry}"</p>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 justify-center">
              <button onClick={() => setView("write")} className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-5 py-2.5 rounded-2xl text-sm font-semibold transition">
                ✏️ Tulis Lagi
              </button>
              <button onClick={() => { loadStats(); setView("stats"); }} className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-5 py-2.5 rounded-2xl text-sm font-semibold transition">
                📊 Lihat Stats
              </button>
            </div>
          </div>
        )}

        {/* ── HISTORY VIEW ──────────────────────────────────────────── */}
        {view === "history" && (
          <div className="space-y-4 animate-slide-up pt-4">
            <button onClick={() => setView("write")} className="text-sm text-gray-500 hover:text-gray-300 transition">
              ← Kembali
            </button>
            <h2 className="text-xl font-bold text-white">📖 Riwayat Mood</h2>

            {history.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">📝</div>
                <p className="text-gray-500">Belum ada jurnal. Mulai tulis hari ini!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => { setResult(item); setView("result"); }}
                    className="w-full glass rounded-2xl p-4 text-left hover:bg-white/5 transition group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-3xl">{item.emoji}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-200 capitalize">{item.mood}</span>
                          <span className="text-xs font-mono" style={{ color: getScoreColor(item.mood_score) }}>{item.mood_score}/10</span>
                          <span className="text-xs text-gray-600 ml-auto">{formatDate(item.created_at)}</span>
                        </div>
                        <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{item.entry}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── STATS VIEW ────────────────────────────────────────────── */}
        {view === "stats" && stats && (
          <div className="space-y-6 animate-slide-up pt-4">
            <button onClick={() => setView("write")} className="text-sm text-gray-500 hover:text-gray-300 transition">
              ← Kembali
            </button>
            <h2 className="text-xl font-bold text-white">📊 Statistik Mood</h2>

            {/* Overview cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-mood-sad" />
                  <span className="text-xs text-gray-500">Total Entry</span>
                </div>
                <p className="text-3xl font-bold text-white">{stats.total_entries}</p>
              </div>
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span className="text-xs text-gray-500">Streak</span>
                </div>
                <p className="text-3xl font-bold text-white">{stats.streak} <span className="text-sm text-gray-500">hari</span></p>
              </div>
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Heart className="w-4 h-4 text-mood-grateful" />
                  <span className="text-xs text-gray-500">Rata-rata</span>
                </div>
                <p className="text-3xl font-bold" style={{ color: getScoreColor(stats.average_score) }}>
                  {stats.average_score}
                </p>
              </div>
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Star className="w-4 h-4 text-yellow-400" />
                  <span className="text-xs text-gray-500">Minggu Ini</span>
                </div>
                <p className="text-3xl font-bold text-white">{stats.entries_this_week}</p>
              </div>
            </div>

            {/* Mood Distribution */}
            {stats.mood_distribution.length > 0 && (
              <div className="glass rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-gray-300 mb-4">🎭 Distribusi Mood</h3>
                <div className="space-y-3">
                  {stats.mood_distribution.map((m) => (
                    <div key={m.mood} className="flex items-center gap-3">
                      <span className="text-xl w-8 text-center">{m.emoji}</span>
                      <span className="text-sm text-gray-400 capitalize w-20">{m.mood}</span>
                      <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-mood-grateful to-mood-sad"
                          style={{ width: `${(m.count / stats.total_entries) * 100}%` }} />
                      </div>
                      <span className="text-xs text-gray-600 w-8 text-right">{m.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Weekly Chart */}
            {weekly.length > 0 && (
              <div className="glass rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-gray-300 mb-4">📈 Mood 7 Hari Terakhir</h3>
                <div className="flex items-end justify-between gap-2 h-32">
                  {weekly.map((day) => {
                    const height = day.avg_score > 0 ? (day.avg_score / 10) * 100 : 0;
                    const dayName = new Date(day.date).toLocaleDateString("id-ID", { weekday: "short" });
                    return (
                      <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                        <span className="text-[10px] text-gray-500">
                          {day.avg_score > 0 ? day.avg_score : "-"}
                        </span>
                        <div className="w-full bg-gray-800 rounded-t-lg relative" style={{ height: "80px" }}>
                          <div className="absolute bottom-0 w-full rounded-t-lg transition-all duration-700"
                            style={{
                              height: `${height}%`,
                              background: day.avg_score > 0 ? getScoreColor(day.avg_score) : "transparent",
                              opacity: day.count > 0 ? 1 : 0.3,
                            }} />
                        </div>
                        <span className="text-[10px] text-gray-600">{dayName}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Most common mood */}
            {stats.most_common_mood && (
              <div className="glass rounded-2xl p-5 text-center">
                <p className="text-xs text-gray-500 mb-2">Paling Sering</p>
                <div className="text-5xl mb-2">{stats.most_common_mood.emoji}</div>
                <p className="text-lg font-bold text-white capitalize">{stats.most_common_mood.mood}</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative text-center py-6 text-xs text-gray-700">
        Made with 💜 by <span className="text-mood-grateful">MiMo V2.5</span>
      </footer>
    </div>
  );
}
