
import { useState, useEffect } from "react";
import { io } from "socket.io-client";
import "./App.css";

const socket = io("https://real-time-chat-backend-lt1h.onrender.com", {
  autoConnect: false,
});

function App() {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("receive-message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on("user-joined", (name) => {
      setMessages((prev) => [
        ...prev,
        {
          username: "System",
          message: `${name} joined the room`,
          time: new Date().toLocaleTimeString(),
        },
      ]);
    });

    socket.on("user-left", (name) => {
      setMessages((prev) => [
        ...prev,
        {
          username: "System",
          message: `${name} left the room`,
          time: new Date().toLocaleTimeString(),
        },
      ]);
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("receive-message");
      socket.off("user-joined");
      socket.off("user-left");
    };
  }, []);

  const joinRoom = (e) => {
    e.preventDefault();

    if (!username.trim() || !room.trim()) {
      alert("Please enter your name and room name!");
      return;
    }

    socket.connect();

    if (socket.connected) {
      socket.emit("join-room", room, username);
      setJoined(true);
    } else {
      socket.once("connect", () => {
        socket.emit("join-room", room, username);
        setJoined(true);
      });
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    socket.emit("send-message", {
      username,
      room,
      message,
    });

    setMessage("");
  };

  const leaveRoom = () => {
    socket.disconnect();
    setJoined(false);
    setMessages([]);
  };

  return (
    <div className="app">
      {!joined ? (
        <div className="join-card">
          <h1>💬 Real-Time Chat</h1>
          <p>Connect and chat with people instantly.</p>

          <form onSubmit={joinRoom}>
            <input
              id="username"
              name="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <input
              id="room"
              name="room"
              type="text"
              placeholder="Enter room name"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
            />

            <button type="submit">Join Chat</button>
          </form>
        </div>
      ) : (
        <div className="chat-card">
          <header>
            <div>
              <h2>💬 {room}</h2>
              <span className={connected ? "online" : "offline"}>
                {connected ? "● Connected" : "● Disconnected"}
              </span>
            </div>

            <button className="leave-btn" onClick={leaveRoom}>
              Leave
            </button>
          </header>

          <div className="messages">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={
                  msg.username === username ? "message own" : "message"
                }
              >
                <strong>{msg.username}</strong>
                <p>{msg.message}</p>
                <small>{msg.time}</small>
              </div>
            ))}
          </div>

          <form className="message-form" onSubmit={sendMessage}>
            <input
              id="message"
              name="message"
              type="text"
              placeholder="Type your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />

            <button type="submit">Send ➤</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
