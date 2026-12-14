import type { Metadata } from "next";
import { AdminLoginForm } from "@/features/admin/components/AdminLoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  // Covers the public header/footer, same as the panel.
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-background px-4">
      <AdminLoginForm />
    </div>
  );
}
