import { useCallback, useMemo, useState } from "react";
import { AuthContext } from "./authcontext";
import { api } from "../services/api";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );

  const persist = useCallback((userData) => {
    const safeUser = userData ? { ...userData, password: undefined } : null;
    setUser(safeUser);
    if (safeUser) localStorage.setItem("user", JSON.stringify(safeUser));
  }, []);

  const login = useCallback(
    async (email, password) => {
      const normalizedEmail = email.trim().toLowerCase();
      const users = await api.get(`/users?email=${encodeURIComponent(normalizedEmail)}`);
      const found = users.find((item) => item.password === password);
      if (!found) throw new Error("Имэйл эсвэл нууц үг буруу байна");
      if (found.isActive === false || found.active === false) {
        throw new Error("Энэ хэрэглэгч идэвхгүй байна");
      }
      persist(found);
      return found;
    },
    [persist]
  );

  const register = useCallback(
    async (payload) => {
      const exists = await api.get(`/users?email=${encodeURIComponent(payload.email)}`);
      if (exists.length) throw new Error("Энэ имэйл бүртгэлтэй байна");
      const created = await api.post("/users", {
        ...payload,
        role: payload.role || "student",
        isActive: true,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      persist(created);
      return created;
    },
    [persist]
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("user");
  }, []);

  const value = useMemo(
    () => ({ user, login, register, logout, isAuthenticated: Boolean(user) }),
    [user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
