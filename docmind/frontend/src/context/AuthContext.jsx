import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { api, getToken, setToken } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!getToken()) {
      setLoading(false);
      return undefined;
    }
    api
      .me()
      .then((profile) => {
        if (active) setUser(profile);
      })
      .catch(() => {
        setToken(null);
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handler = () => setUser(null);
    window.addEventListener("docmind:unauthorized", handler);
    return () => window.removeEventListener("docmind:unauthorized", handler);
  }, []);

  const applySession = useCallback((session) => {
    setToken(session.access_token);
    setUser(session.user);
    return session.user;
  }, []);

  const login = useCallback(
    async (credentials) => {
      const session = await api.login(credentials);
      return applySession(session);
    },
    [applySession],
  );

  const register = useCallback(
    async (payload) => {
      const session = await api.register(payload);
      return applySession(session);
    },
    [applySession],
  );

  const demoLogin = useCallback(async () => {
    const session = await api.demo();
    return applySession(session);
  }, [applySession]);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const refresh = useCallback(async () => {
    if (!getToken()) return null;
    const profile = await api.me();
    setUser(profile);
    return profile;
  }, []);

  const value = useMemo(
    () => ({ user, setUser, loading, login, register, demoLogin, logout, refresh }),
    [user, loading, login, register, demoLogin, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
