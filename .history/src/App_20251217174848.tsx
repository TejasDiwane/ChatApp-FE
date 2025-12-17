import { useEffect, useRef, useState } from "react";

export default function App() {
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const wsRef = useRef<WebSocket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080");

    ws.onopen = () => {
      // ✅ JOIN ROOM
      ws.send(
        JSON.stringify({
          type: "join",
          payload: { roomId: "room1" },
        })
      );
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "chat") {
          setMessages((prev) => [...prev, data.message]);
        }
      } catch {
        console.log("Invalid message");
      }
    };

    wsRef.current = ws;

    return () => ws.close();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim() || !wsRef.current) return;

    wsRef.current.send(
      JSON.stringify({
        type: "chat",
        payload: {
          message: input,
        },
      })
    );

    setInput("");
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-zinc-950">
      <div className="flex flex-col w-[90%] md:w-[60%] h-[90%] bg-zinc-900 rounded-2xl shadow-xl">
        {/* Header */}
        <div className="p-4 border-b border-zinc-700 text-white text-xl font-semibold">
          Room: room1
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2 text-white">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className="max-w-[70%] px-4 py-2 rounded-xl text-sm bg-zinc-700"
            >
              {msg}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-zinc-700 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 rounded-xl bg-zinc-800 text-white outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={sendMessage}
            className="px-6 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
