import { io } from "socket.io-client";

const URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export const socket = io(URL, { autoConnect: false });

export function connectSocket(token) {
    socket.auth = { token };
    if (socket.connected) socket.disconnect();
    socket.connect();
}

export function disconnectSocket() {
    socket.disconnect();
}