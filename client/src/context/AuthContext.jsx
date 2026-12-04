import React, { createContext, useContext, useState, useEffect } from "react";
import {
  adminLogin,
  adminLogout,
  adminGetMe,
  customerLogin as apiCustomerLogin,
  customerRegister as apiCustomerRegister,
  customerLogout as apiCustomerLogout,
  customerGetMe,
} from "../services/api.js";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  // Admin user state
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Customer user state
  const [customer, setCustomer] = useState(null);
  const [customerLoading, setCustomerLoading] = useState(true);

  useEffect(() => {
    async function checkAdminAuth() {
      const isAdminRoute = window.location.pathname.startsWith("/admin");
      const hadAdminSession = localStorage.getItem("hm_is_admin") === "1";

      if (!isAdminRoute && !hadAdminSession) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const res = await adminGetMe();
        if (res.success && res.user) {
          setUser(res.user);
          localStorage.setItem("hm_is_admin", "1");
        } else {
          setUser(null);
          localStorage.removeItem("hm_is_admin");
        }
      } catch {
        setUser(null);
        localStorage.removeItem("hm_is_admin");
      } finally {
        setLoading(false);
      }
    }

    async function checkCustomerAuth() {
      try {
        const res = await customerGetMe();
        setCustomer(res.success && res.customer ? res.customer : null);
      } catch {
        setCustomer(null);
      } finally {
        setCustomerLoading(false);
      }
    }

    checkAdminAuth();
    checkCustomerAuth();
  }, []);

  const login = async (emailOrCredentials, maybePassword) => {
    const credentials =
      typeof emailOrCredentials === "object" && emailOrCredentials !== null
        ? emailOrCredentials
        : { email: emailOrCredentials, password: maybePassword };
    const res = await adminLogin(credentials);
    if (res.success && res.user) {
      setUser(res.user);
      localStorage.setItem("hm_is_admin", "1");
      return res.user;
    }
    throw new Error(res.error || "Login failed");
  };

  const logout = async () => {
    try {
      await adminLogout();
    } finally {
      localStorage.removeItem("hm_is_admin");
      setUser(null);
    }
  };

  const loginCustomer = async (email, password) => {
    const res = await apiCustomerLogin({ email, password });
    if (res.success && res.customer) {
      setCustomer(res.customer);
      return res.customer;
    }
    throw new Error(res.error || "Login failed");
  };

  const registerCustomer = async (payload) => {
    const res = await apiCustomerRegister(payload);
    if (res.success && res.customer) {
      setCustomer(res.customer);
      return res.customer;
    }
    throw new Error(res.error || "Registration failed");
  };

  const logoutCustomer = async () => {
    try {
      await apiCustomerLogout();
    } finally {
      setCustomer(null);
    }
  };

  const refreshCustomer = async () => {
    try {
      const res = await customerGetMe();
      if (res.success && res.customer) setCustomer(res.customer);
    } catch {}
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: Boolean(user),
        loading,
        login,
        logout,
        customer,
        isCustomerLoggedIn: Boolean(customer),
        customerLoading,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        refreshCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
