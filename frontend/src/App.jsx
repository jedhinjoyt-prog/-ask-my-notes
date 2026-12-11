
import { useState } from "react";
import "./App.css";

const API = "http://localhost:8000";

// Turns the sources into short text
function showSources(sources) {
  const names = sources.map((s) => `${s.source} p.${s.page}`);
  return [...new Set(names)].join(" · ");
}

function App() {
  // App memory
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Dark mode state
  const [darkMode, setDarkMode] = useState(false);

  // Adds one message to chat
  function addMessage(msg) {
    setMessages((old) => [...old, msg]);
  }

  // Clears all chat messages
  function clearMessages() {
    setMessages([]);
  }

  // Runs when you press Ask
  async function askQuestion() {
    if (!question.trim() || loading) return;

    const myQuestion = question;
    addMessage({ role: "user", text: myQuestion });
    setQuestion("");
    setLoading(true);

    try {
      const res = await fetch(`${API}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: myQuestion }),
      });

      if (!res.ok) throw new Error("Server error");

      const data = await res.json();

      addMessage({
        role: "bot",
        text: data.answer,
        sources: data.sources,
      });
    } catch {
      addMessage({
        role: "bot",
        text: "Oops! Is the backend running?",
      });
    }

    setLoading(false);
  }

  // Upload PDF file
  async function uploadPdf(e) {
    const file = e.target.files[0];

    if (!file || loading) return;

    const form = new FormData();
    form.append("file", file);

    setLoading(true);

    try {
      const res = await fetch(`${API}/upload`, {
        method: "POST",
        body: form,
      });

      if (!res.ok) throw new Error("Upload error");

      const data = await res.json();

      addMessage({
        role: "bot",
        text: data.message,
      });
    } catch {
      addMessage({
        role: "bot",
        text: "Upload failed. Try again.",
      });
    }

    setLoading(false);
    e.target.value = "";
  }

  // Display app
  return (
    <div className={`app ${darkMode ? "dark" : ""}`}>

      {/* Header */}
      <div className="header">
        <h1>📚 Ask My Notes</h1>

        {/* Dark Mode Toggle */}
        <button
          className="theme-toggle"
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
      </div>

      {/* Chat Area */}
      <div className="chat">

        {messages.length === 0 && (
          <p className="hint">
            Ask anything about your notes 👇
          </p>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            <p>{m.text}</p>

            {m.sources && (
              <small>📄 {showSources(m.sources)}</small>
            )}
          </div>
        ))}

        {loading && (
          <div className="msg bot">
            Thinking… 🤔
          </div>
        )}

      </div>

      {/* Ask Box */}
      <div className="ask-box">

        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) =>
            e.key === "Enter" && askQuestion()
          }
          placeholder="Type your question…"
        />

        {/* Ask Button */}
        <button onClick={askQuestion} disabled={loading}>
          Ask
        </button>

        {/* Clear Button */}
        <button
          className="clear-btn"
          onClick={clearMessages}
          disabled={loading || messages.length === 0}
        >
          Clear
        </button>

        {/* PDF Upload Button */}
        <label className="upload">
          📎 PDF
          <input
            type="file"
            accept=".pdf"
            hidden
            onChange={uploadPdf}
            disabled={loading}
          />
        </label>

      </div>
    </div>
  );
}

export default App;
