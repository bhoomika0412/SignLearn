const mongoose = require("mongoose");
const Confusion = require("../models/Confusion");
const store = require("../utils/memoryStore");

module.exports = function classroom(io) {
  io.on("connection", (socket) => {
    socket.on("join", ({ room, role, name }) => {
      socket.join(room);
      socket.data = { room, role, name };
      console.log(`${role} ${name || ""} joined ${room}`);
    });

    socket.on("sentence", ({ room, text }) => {
      socket.to(room).emit("sentence", { text, time: new Date().toISOString() });
    });

    socket.on("confusion", async ({ room, student, sentence, time }) => {
      io.to(room).emit("alert", { room, student, sentence, time });

      const row = { room, student, sentence, time, createdAt: new Date() };
      store.confusions.push(row); // always keep a copy in memory

      if (mongoose.connection.readyState === 1) {
        try {
          await Confusion.create(row);
        } catch (err) {
          console.error("Could not save confusion:", err.message);
        }
      }
    });
  });
};