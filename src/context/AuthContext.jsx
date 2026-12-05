import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getMe, loginUser } from '../api/auth';
import { clearTokens, getAccessToken, setTokens } from '../api/axios';
import { useCart } from './CartContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { clearCart } = useCart();

  // Sahifa yangilanganda mavjud token orqali foydalanuvchini tiklash
  const restoreSession = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const me = await getMe();
      setUser(me);
    } catch {
      clearTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = useCallback(async (credentials) => {
    const tokens = await loginUser(credentials);
    setTokens(tokens.access, tokens.refresh);
    const me = await getMe();
    setUser(me);
    return me;
  }, []);

  const logout = useCallback(() => {
    clearTokens();
    clearCart();
    setUser(null);
  }, [clearCart]);

  const value = {
    user,
    setUser,
    loading,
    isAuthenticated: Boolean(user),
    isStaff: Boolean(user?.is_staff),
    login,
    logout,
    restoreSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth faqat AuthProvider ichida ishlatilishi kerak");
  }
  return ctx;
}
