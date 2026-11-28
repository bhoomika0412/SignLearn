require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const classroom = require("./sockets/classroom");
const { router: authRouter, socketAuth } = require("./auth");
const lectures = require("./routes/lectures");

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRouter);
app.use("/api/lectures", lectures);

// the student's "Revise" list
app.get("/revise/:name", (req, res) => {
    res.json(classroom.revise.get(req.params.name) || []);
});

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL || "*" },
});

io.use(socketAuth); // reject sockets without a valid token
classroom(io);
connectDB();

// delete recordings older than 6 months, now and once a day
lectures.purgeExpired();
setInterval(lectures.purgeExpired, 24 * 60 * 60 * 1000);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));