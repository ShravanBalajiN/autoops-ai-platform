const http = require("http");
const { Server } = require("socket.io");
const app = require("./app");

const connectDB = require("./config/db");

connectDB();   // ⭐ VERY IMPORTANT

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" },
});

global.io = io;

io.on("connection", () => {
  console.log("Client Connected");
});

server.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});