const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
require("dotenv").config();

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "https://real-time-chat-mu-wheat.vercel.app"
    ],
    methods: ["GET", "POST"],
  },
});

app.get("/", (req, res) => {
  res.send("Real-Time Chat Server is Running!");
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  let currentRoom = "";
  let currentUsername = "";

  socket.on("join-room", (roomName, username) => {
    socket.join(roomName);

    currentRoom = roomName;
    currentUsername = username;

    socket.to(roomName).emit("user-joined", username);

    console.log(`${username} joined room: ${roomName}`);
  });

  socket.on("send-message", (data) => {
    io.to(data.room).emit("receive-message", {
      username: data.username,
      message: data.message,
      time: new Date().toLocaleTimeString(),
    });
  });

  socket.on("disconnecting", () => {
    if (currentRoom && currentUsername) {
      socket.to(currentRoom).emit("user-left", currentUsername);
      console.log(`${currentUsername} left room: ${currentRoom}`);
    }

    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});