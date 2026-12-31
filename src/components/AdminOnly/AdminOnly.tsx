import React, { FC } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import { Pages } from "../../types/Pages";

// Pages that only work for an administrator: the API rejects what the others ask for
const AdminOnly: FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  return user?.roleName === "administrador" ? children : <Navigate to={Pages.Home} replace />;
};

export default AdminOnly;
