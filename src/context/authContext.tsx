import React, { createContext, useContext, useState, FC } from "react";
import api from "../api/axiosInstance";

type User = {
  [x: string]: string;
  idUser: string;
  firstName: string;
  email: string;
};

type AuthContextType = {
  user?: User;
  login: (email: string, password: string) => Promise<User>;
  /** Pending: the API can't send the email yet, so the page (PasswordReset.tsx) has no route */
  passwordReset: (email: string) => void;
  logout: () => Promise<void>;
  loading: boolean;
};

const AuthContext = createContext<Partial<AuthContextType>>({});

export const useAuth = () => useContext(AuthContext);

const getSavedUser = (): User | undefined => {
  try {
    return JSON.parse(localStorage.getItem("user") ?? "") || undefined;
  } catch {
    return undefined;
  }
};

type AuthProviderProps = {
  children: React.ReactNode;
};

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | undefined>(getSavedUser);
  const [loading, setLoading] = useState<boolean>(false);

  const login = async (email: string, password: string): Promise<User> => {
    setLoading(true);
    try {
      const response = await api.post(`/auth/login`, {
        email,
        password,
      });

      const { user: userData } = response.data;
      const newUser: User = {
        idUser: userData.idUser,
        firstName: `${userData.firstName} ${userData.lastName}`,
        email: userData.email,
        roleName: userData.roleName,
      };

      localStorage.setItem("user", JSON.stringify(newUser));
      setUser(newUser);
      return newUser;
    } catch (error) {
      console.error("Error en el inicio de sesión", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (_) {}
    setUser(undefined);
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>{children}</AuthContext.Provider>
  );
};
