import { useState } from "react";

const API = (import.meta.env.VITE_API_URL || "http://localhost:8000") + "/chat";
const box = { position: "fixed", right: 16, bottom: 16, zIndex: 50 };
const panel = { width: "min(340px, calc(100vw - 32px))", background: "#fff", color: "#14261d",
  border: "2px solid #0b6b43", borderRadius: 12, padding: 12 };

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

  if (!open) return <button style={box} onClick={() => setOpen(true)}>Ask RentNaija</button>;
  return (
    <section style={{ ...box, ...panel }} aria-label="RentNaija assistant">
      <button onClick={() => setOpen(false)}>Close</button>
      {!agreed ? (
        <>
          <p>This is an AI assistant. Messages are sent to Google’s Gemini service, which may process them outside Nigeria and use them to improve its products.
             Don’t type personal or payment details.</p>
          <button onClick={() => setAgreed(true)}>I agree, start chat</button>
        </>
      ) : (
        <>
          <div style={{ maxHeight: "50vh", overflowY: "auto" }} aria-live="polite">
            <p>Try: “2 bedroom flat in Yaba under 1 million a year”</p>
            {items.map((m, i) => (
              <div key={i}>
                <p style={{ whiteSpace: "pre-wrap" }}>
                  <strong>{m.role === "user" ? "You" : "Assistant"}:</strong> {m.content}</p>
                {m.listings?.map((l) => (
                  <article key={l.property_id} style={{ borderTop: "1px solid #ccc" }}>
                    <strong>{l.title}</strong>
                    <div>{l.area}, {l.lga}</div>
                    <div>₦{Number(l.rent_amount).toLocaleString()} per {l.rent_period}</div>
                    <div>Extra fees: {typeof l.extra_fees === "string"
                      ? l.extra_fees : JSON.stringify(l.extra_fees)}</div>
                  </article>
                ))}
              </div>
            ))}
          </div>
          {error && <p role="alert">{error}</p>}
          <form onSubmit={send}>
            <input aria-label="Message" value={text} maxLength={500}
              onChange={(e) => setText(e.target.value)} />
            <button disabled={busy}>{busy ? "Sending…" : "Send"}</button>
          </form>
        </>
      )}
    </section>
  );
}