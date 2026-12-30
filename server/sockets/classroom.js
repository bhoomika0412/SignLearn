// Teacher <-> student real-time messages, one Socket.io room per class.

const revise = new Map(); // student name -> [{ sentence, time }]

function classroom(io) {
    // tell the room how many students are in it
    const sendPresence = (room) => {
        const ids = [...(io.sockets.adapter.rooms.get(room) || [])];
        const students = ids.filter((id) => io.sockets.sockets.get(id)?.data.role === "student").length;
        io.to(room).emit("presence", { students });
    };

    io.on("connection", (socket) => {
        const user = socket.user || {}; // set by socketAuth

        // a teacher or student enters a class room
        socket.on("join", ({ room, role, name } = {}) => {
            if (!room) return;
            if (socket.data.room && socket.data.room !== room) socket.leave(socket.data.room);
            socket.join(room);
            socket.data.room = room;
            socket.data.name = user.name || name || "Student";
            socket.data.role = user.role || role || "student";
            console.log(`join: ${socket.data.name} (${socket.data.role}) -> ${room}`);
            sendPresence(room);
        });

        socket.on("disconnect", () => {
            if (socket.data.room) sendPresence(socket.data.room);
        });

        // teacher sends a sentence to everyone in the room
        socket.on("sentence", ({ room, text } = {}) => {
            const target = room || socket.data.room;
            if (!target || !text || !String(text).trim()) return;
            if (socket.data.role === "student") return; // students can't teach
            console.log(`sentence -> ${target}: ${text}`);
            io.to(target).emit("sentence", { text: String(text).trim() });
        });

        // student tapped "Didn't understand"
        socket.on("confusion", ({ room, student, sentence, time } = {}) => {
            const target = room || socket.data.room;
            const name = student || socket.data.name;
            if (!target || !sentence) return;
            const list = revise.get(name) || [];
            list.unshift({ sentence, time });
            revise.set(name, list.slice(0, 100));
            io.to(target).emit("alert", { student: name, sentence, time });
        });

        // student asked a question
        socket.on("doubt", ({ room, text } = {}) => {
            const target = room || socket.data.room;
            if (!target || !text || !String(text).trim()) return;
            io.to(target).emit("doubt", {
                student: socket.data.name,
                text: String(text).trim(),
                time: new Date().toLocaleTimeString(),
            });
        });
    });
}

classroom.revise = revise;
module.exports = classroom;