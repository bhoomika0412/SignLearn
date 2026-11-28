import axios from "axios";

const API = import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

export const uploadLecture = ({ blob, title, room, duration, lines }, onProgress) => {
    const fd = new FormData();
    fd.append("video", blob, "lecture.webm");
    fd.append("title", title);
    fd.append("room", room);
    fd.append("duration", duration);
    fd.append("transcript", JSON.stringify(lines));
    return axios
        .post(`${API}/api/lectures`, fd, {
            onUploadProgress: (e) =>
                onProgress?.(e.total ? Math.round((e.loaded * 100) / e.total) : 0),
        })
        .then((r) => r.data);
};

export const listLectures = () => axios.get(`${API}/api/lectures`).then((r) => r.data);
export const getLecture = (id) => axios.get(`${API}/api/lectures/${id}`).then((r) => r.data);
export const deleteLecture = (id) => axios.delete(`${API}/api/lectures/${id}`);

export const videoUrl = (id) =>
    `${API}/api/lectures/${id}/video?token=${encodeURIComponent(sessionStorage.getItem("token") || "")}`;