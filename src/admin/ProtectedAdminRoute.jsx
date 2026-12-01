import { Navigate, Outlet } from "react-router-dom";
import { useShop } from "../context/ShopContext";

export default function ProtectedAdminRoute() {
  const { user } = useShop();
  const token = localStorage.getItem("token");

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}