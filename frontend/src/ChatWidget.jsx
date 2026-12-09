import { useState } from "react";
import "./ChatWidget.css";

const API = (import.meta.env.VITE_API_URL || "http://localhost:8000") + "/chat";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [items, setItems] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(e) {
    e.preventDefault();
    const content = text.trim();
    if (!content || busy) return;
    setBusy(true); setError("");
    const messages = [...items.map(({ role, content }) => ({ role, content })),
      { role: "user", content }].slice(-7);
    try {
      const res = await fetch(API, { method: "POST",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages }) });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setItems([...items, { role: "user", content },
        { role: "assistant", content: data.reply.slice(0, 2000), listings: data.listings }]);
      setText("");
    } catch {
      setError("Message not sent. Try again shortly.");
    }
    setBusy(false);
  }

  if (!open) return <button className="rn-launch" onClick={() => setOpen(true)}>💬 Ask RentNaija</button>;
  return (
    <section className="rn-panel" aria-label="RentNaija assistant">
      <div className="rn-head">
        <strong>RentNaija Assistant</strong>
        <button className="rn-x" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
      </div>
      {!agreed ? (
        <div className="rn-notice">
          <p><strong>Before you chat</strong></p>
          <p>This is an AI assistant. It can make mistakes and does not give legal advice.</p>
          <p>Your messages go to Google’s Gemini service, which may process them outside
             Nigeria and use them to improve its products. Please don’t type personal or payment details.</p>
          <button className="rn-btn" onClick={() => setAgreed(true)}>I understand, start chat</button>
        </div>
      ) : (
        <>
          <div className="rn-body" aria-live="polite">
            {items.length === 0 && <p className="rn-hint">Try: “2 bedroom flat in Yaba under 1 million a year”</p>}
            {items.map((m, i) => (
              <div key={i}>
                <div className={"rn-msg " + (m.role === "user" ? "rn-user" : "rn-bot")}>{m.content}</div>
                {m.listings?.map((l) => (
                  <article className="rn-card" key={l.property_id}>
                    <h4>{l.title}</h4>
                    <div>{l.area}, {l.lga}</div>
                    <div className="rn-price">₦{Number(l.rent_amount).toLocaleString()} per {l.rent_period}</div>
                    <div>Extra fees: {typeof l.extra_fees === "string"
                      ? l.extra_fees : JSON.stringify(l.extra_fees)}</div>
                  </article>
                ))}
              </div>
            ))}
            {busy && <p className="rn-hint">Searching…</p>}
            {error && <p className="rn-err" role="alert">{error}</p>}
          </div>
          <form className="rn-form" onSubmit={send}>
            <input aria-label="Message" value={text} maxLength={500} placeholder="Type your message"
              onChange={(e) => setText(e.target.value)} />
            <button className="rn-btn" disabled={busy}>Send</button>
          </form>
        </>
      )}
    </section>
  );
}