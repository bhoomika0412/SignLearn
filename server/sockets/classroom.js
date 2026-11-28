const mongoose = require("mongoose");
const Confusion = require("../models/Confusion");
const store = require("../utils/memoryStore");

module.exports = function classroom(io) {
    io.on("connection", (socket) => {
        // set by socketAuth from the login token, so it can't be faked by the client
        const user = socket.data.user; // { id, role, name }

        socket.on("join", ({ room }) => {
            if (!room) return;
            socket.join(room);
            socket.data.room = room;
            console.log(`${user.role} ${user.name} joined ${room}`);
        });

        // only teachers can broadcast sentences, and only to the room they joined
        socket.on("sentence", ({ text }) => {
            if (user.role !== "teacher") return;
            const room = socket.data.room;
            if (!room || !text) return;
            socket.to(room).emit("sentence", { text, time: new Date().toISOString() });
        });

        // only students can flag confusion, using their login name
        socket.on("confusion", async ({ sentence, time }) => {
            console.log("confusion received from", user.role, user.name, "room:", socket.data.room);
            if (user.role !== "student") return;
            const room = socket.data.room;
            if (!room) return;

            const alert = { room, student: user.name, sentence, time };

            // alert the teacher right away
            socket.to(room).emit("alert", alert);
            console.log("alert sent to room", room);

            // save it for the student's Revise list
            try {
                if (mongoose.connection.readyState === 1) {
                    await Confusion.create(alert);
                }
            } catch (err) {
                console.error("Could not save confusion:", err.message);
            }
        });
    });
};