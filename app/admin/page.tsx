import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/admin-app";
import { AdminLogin } from "@/components/admin/admin-login";
import { isAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Team", robots: { index: false } };

export default async function AdminPage() {
  return (await isAdmin()) ? <AdminApp /> : <AdminLogin />;
}
