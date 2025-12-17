import { useEffect, useRef, useState } from "react";

export default function App() {
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState("");

  const wsRef = useRef<WebSocket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080");

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === "chat" || data.type === "system") {
        setMessages((prev) => [...prev, data.message]);
      }
    };

    wsRef.current = ws;
    return () => ws.close();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 🔹 JOIN ROOM
  const joinRoom = () => {
    if (!room.trim() || !wsRef.current) return;

    wsRef.current.send(
      JSON.stringify({
        type: "join",
        payload: { roomId: room },
      })
    );

    setJoined(true);
  };

  // 🔹 SEND MESSAGE
  const sendMessage = () => {
    if (!input.trim() || !wsRef.current) return;

    wsRef.current.send(
      JSON.stringify({
        type: "chat",
        payload: { message: input },
      })
    );

    setInput("");
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-zinc-950 text-white">
      <div className="w-[90%] md:w-[60%] h-[90%] bg-zinc-900 rounded-2xl flex flex-col">

        {/* JOIN SCREEN */}
        {!joined && (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <h1 className="text-2xl font-bold">Join a Room</h1>
            <input
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="Room ID"
              className="px-4 py-2 rounded bg-zinc-800 outline-none"
            />
            <button
              onClick={joinRoom}
              className="px-6 py-2 bg-blue-600 rounded hover:bg-blue-700"
            >
              Join
            </button>
          </div>
        )}

        {/* CHAT SCREEN */}
        {joined && (
          <>
            <div className="p-4 border-b border-zinc-700 font-semibold">
              Room: {room}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {messages.map((m, i) => (
                <div key={i} className="bg-zinc-700 px-4 py-2 rounded-xl w-fit">
                  {m}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            <div className="p-4 border-t border-zinc-700 flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                className="flex-1 px-4 py-2 rounded bg-zinc-800 outline-none"
                placeholder="Type message..."
              />
              <button
                onClick={sendMessage}
                className="px-6 py-2 bg-blue-600 rounded hover:bg-blue-700"
              >
                Send
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
