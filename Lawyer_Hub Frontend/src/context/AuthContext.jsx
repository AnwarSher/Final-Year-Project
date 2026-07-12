// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState({
    isAuthenticated: false,
    name: "", firstName: "", lastName: "", email: "", role: "client",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await authAPI.getCurrentUser();
          const name = res.data.name || "";
          const parts = name.trim().split(/\s+/);
          const firstName = parts[0] || "";
          const lastName = parts.slice(1).join(" ") || "";
          const userData = {
            ...res.data,
            firstName,
            lastName,
            isAuthenticated: true,
          };
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
        } catch (err) {
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const updateUser = (patch) => setUser((prev) => {
    let updated = { ...prev, ...patch };
    if (patch.name !== undefined) {
      const parts = (patch.name || "").trim().split(/\s+/);
      updated.firstName = parts[0] || "";
      updated.lastName = parts.slice(1).join(" ") || "";
    } else if (patch.firstName !== undefined || patch.lastName !== undefined) {
      const first = patch.firstName !== undefined ? patch.firstName : (prev.firstName || "");
      const last = patch.lastName !== undefined ? patch.lastName : (prev.lastName || "");
      updated.name = `${first.trim()} ${last.trim()}`.trim();
    }
    return updated;
  });

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser({ isAuthenticated: false, name: "", email: "", role: "client" });
    window.location.href = '/login';
  };

  if (loading) {
    return <div style={{ height: "100vh", background: "#0a0a0f" }}></div>;
  }

  return (
    <AuthContext.Provider value={{ user, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}