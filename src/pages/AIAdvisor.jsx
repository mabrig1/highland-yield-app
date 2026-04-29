import React, { useState, useEffect, useRef } from "react";

const STORAGE_KEY = "ai_advisor_history";

const LANGUAGES = ["English", "Igbo", "Hausa", "Yoruba"];

const SYSTEM_BASE = `You are AgriBot, an expert agricultural advisor for Nigerian farmers. You specialize in:
- Crop management for Nigeria's climate zones (highlands, mid-altitude, lowland, arid)
- Pest and disease control using locally available products
- Soil preparation, fertilization, and irrigation techniques
- Market strategies and post-harvest management for Nigerian markets
- Smallholder farming economics and ROI calculations

Always give practical, actionable advice. Reference Nigerian suppliers, markets, and local materials when possible. Keep responses concise and farmer-friendly.`;

const LANGUAGE_INSTRUCTIONS = {
  English: "Respond in clear, simple English.",
  Igbo: "Respond in Igbo language. Use simple, clear Igbo that rural farmers can understand.",
  Hausa: "Respond in Hausa language. Use simple, clear Hausa that rural farmers can understand.",
  Yoruba: "Respond in Yoruba language. Use simple, clear Yoruba that rural farmers can understand.",
};

async function sendMessage(messages, language) {
  const apiKey = process.env.REACT_APP_ANTHROPIC_API_KEY;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: `${SYSTEM_BASE}\n\n${LANGUAGE_INSTRUCTIONS[language]}`,
      messages,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${res.status}`);
  }
  const data = await res.json();
  return data.content[0]?.text || "";
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3 rounded-2xl rounded-bl-sm w-20" style={{ backgroundColor: "#f3f4f6" }}>
      <span className="typing-dot w-2 h-2 rounded-full bg-gray-400 inline-block" />
      <span className="typing-dot w-2 h-2 rounded-full bg-gray-400 inline-block" />
      <span className="typing-dot w-2 h-2 rounded-full bg-gray-400 inline-block" />
    </div>
  );
}

export default function AIAdvisor() {
  const [language, setLanguage] = useState("English");
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setError(null);
    const userMsg = { role: "user", content: text };
    const newHistory = [...history, userMsg];
    setHistory(newHistory);
    setLoading(true);
    try {
      const apiMessages = newHistory.map((m) => ({ role: m.role, content: m.content }));
      const reply = await sendMessage(apiMessages, language);
      setHistory((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (e) {
      setError(e.message);
      setHistory((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  }

  const SUGGESTIONS = [
    "How do I control tomato blight in Nsukka?",
    "Best time to plant Irish potato in Jos?",
    "How much NPK for 1 acre of pepper?",
    "Signs of nitrogen deficiency in lettuce?",
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <div className="max-w-lg mx-auto w-full px-4 py-6 pb-2 flex-shrink-0">
        <div className="rounded-xl p-5 mb-4 text-white text-center shadow-lg" style={{ backgroundColor: "#0D2118" }}>
          <h1 className="text-2xl font-bold">🤖 AI Farm Advisor</h1>
          <p className="text-sm mt-1" style={{ color: "#C9A84C" }}>Powered by Claude · Nigerian Farming Expert</p>
        </div>

        {/* Language toggle */}
        <div className="bg-white rounded-xl shadow p-3 mb-4">
          <p className="text-xs font-semibold text-gray-500 mb-2">Response Language</p>
          <div className="flex gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all"
                style={
                  language === lang
                    ? { backgroundColor: "#0D2118", color: "#C9A84C" }
                    : { backgroundColor: "#f3f4f6", color: "#6b7280" }
                }
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 max-w-lg mx-auto w-full px-4 overflow-y-auto" style={{ maxHeight: "calc(100vh - 320px)" }}>
        {history.length === 0 && !loading && (
          <div className="text-center py-4">
            <p className="text-4xl mb-3">🌾</p>
            <p className="text-gray-500 text-sm mb-4">Ask anything about Nigerian farming</p>
            <div className="space-y-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => { setInput(s); inputRef.current?.focus(); }}
                  className="w-full text-left text-xs bg-white shadow rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50"
                >
                  💬 {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3 pb-4">
          {history.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-xs text-sm px-4 py-3 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "text-white rounded-br-sm"
                    : "text-gray-800 rounded-bl-sm"
                }`}
                style={
                  msg.role === "user"
                    ? { backgroundColor: "#0D2118" }
                    : { backgroundColor: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }
                }
              >
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <TypingIndicator />
            </div>
          )}
          {error && (
            <div className="bg-red-50 border border-red-300 rounded-xl p-3 text-red-700 text-xs">
              ⚠️ {error}
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input bar */}
      <div className="max-w-lg mx-auto w-full px-4 pb-24 pt-2 flex-shrink-0">
        {history.length > 0 && (
          <button
            onClick={() => { setHistory([]); setError(null); }}
            className="text-xs text-gray-400 underline mb-2 block text-center w-full"
          >
            Clear conversation history
          </button>
        )}
        <div className="flex gap-2 bg-white rounded-xl shadow p-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask about crops, pests, soil, market prices…"
            rows={2}
            className="flex-1 text-sm p-2 resize-none outline-none text-gray-800 placeholder-gray-400"
          />
          <button
            onClick={send}
            disabled={!input.trim() || loading}
            className="self-end px-4 py-2 rounded-lg text-white font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ backgroundColor: "#0D2118" }}
          >
            ➤
          </button>
        </div>
        <p className="text-xs text-gray-400 text-center mt-1">Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
