import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { connectSocket, disconnectSocket } from "../socket";

const API = import.meta.env.VITE_SERVER_URL || "http://localhost:5000";
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

const setHeader = (token) => {
  if (token) axios.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete axios.defaults.headers.common.Authorization;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (!token) {
      setReady(true);
      return;
    }
    setHeader(token);
    axios
      .get(`${API}/api/auth/me`)
      .then((r) => {
        setUser(r.data.user);
        connectSocket(token);
      })
      .catch(() => {
        sessionStorage.removeItem("token");
        setHeader(null);
      })
      .finally(() => setReady(true));
  }, []);

  const finish = ({ token, user }) => {
    sessionStorage.setItem("token", token);
    setHeader(token);
    setUser(user);
    connectSocket(token);
    return user;
  };

  const login = async (email, password) =>
    finish((await axios.post(`${API}/api/auth/login`, { email, password })).data);

  const register = async (form) =>
    finish((await axios.post(`${API}/api/auth/register`, form)).data);

  const logout = () => {
    sessionStorage.removeItem("token");
    setHeader(null);
    disconnectSocket();
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, ready, login, register, logout }}>
      {children}
    </Ctx.Provider>
  );
}