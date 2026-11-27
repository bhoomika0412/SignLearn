const mongoose = require("mongoose");
const Confusion = require("../models/Confusion");

module.exports = function classroom(io) {
  io.on("connection", (socket) => {
    // teacher or student joins a room like "SCI8"
    socket.on("join", ({ room, role, name }) => {
      socket.join(room);
      socket.data = { room, role, name };
      console.log(`${role} ${name || ""} joined ${room}`);
    });

    // teacher sends a sentence, everyone else in the room gets it
    socket.on("sentence", ({ room, text }) => {
      socket.to(room).emit("sentence", { text, time: new Date().toISOString() });
    });

    // student taps "Didn't understand"
    socket.on("confusion", async ({ room, student, sentence, time }) => {
      io.to(room).emit("alert", { room, student, sentence, time });

      // save for the Revise list, but never break the demo if the DB is down
      if (mongoose.connection.readyState === 1) {
        try {
          await Confusion.create({ room, student, sentence, time });
        } catch (err) {
          console.error("Could not save confusion:", err.message);
        }
      }
    });
  });
};