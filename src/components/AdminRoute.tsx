import React from "react";
import { redirect } from 'next/navigation';
import { useAuth } from "@/lib/AuthContext";
import AdminDashboard from "@/screens/admin/Dashboard";

export default function AdminRoute() {
  const { user } = useAuth();
  return user?.role === "admin" ? <AdminDashboard /> : redirect('/');
}