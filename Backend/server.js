const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");

const app = express();

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const ROOM = "GROUP";

io.on("connection", (socket) => {
  console.log("new user Connected", socket.id);

  socket.on("join room", async (username) => {
    console.log(`${username} is joined the room`);
    await socket.join(ROOM);

    socket.to(ROOM).emit("roomNotice", username);
  });


  socket.on("chat message", (message, username) => {
  const messageObject = {
    id: Date.now(),
    sender: username,
    text: message,
    ts: new Date().toISOString(),
  };

  io.to(ROOM).emit("messageReceived", messageObject);
});


  socket.on('typing',username=>{
    socket.to(ROOM).emit('typing',username)
  })

  socket.on('stoptyping',username=>{
    socket.to(ROOM).emit('stoptyping',username)
  })
  

  socket.on("disconnect", () => {
    console.log("user is disconnected");
  });
});

app.get("/", (req, res) => {
  res.send("hello");
});

server.listen(3000, () => {
  console.log("Server is running or port 3000");
});
