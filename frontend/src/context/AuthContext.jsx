import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../lib/api.js";

const AuthContext = createContext(null);

// admin is undefined while checking, null when signed out
export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(undefined);

  useEffect(() => {
    api.get("/auth/me").then(setAdmin, () => setAdmin(null));
  }, []);

  const login = async (email, password) =>
    setAdmin(await api.post("/auth/login", { email, password }));
  const logout = async () => {
    await api.post("/auth/logout").catch(() => {});
    setAdmin(null);
  };

  return <AuthContext value={{ admin, login, logout }}>{children}</AuthContext>;
}

export const useAuth = () => useContext(AuthContext);
