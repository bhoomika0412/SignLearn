import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_SERVER_URL || "http://localhost:5000",
});

export const getRevise = (student) =>
  api.get(`/revise/${encodeURIComponent(student)}`).then((r) => r.data);