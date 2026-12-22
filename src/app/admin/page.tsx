import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionFromCookie } from "@/lib/auth";
import AdminApp from "@/components/admin/AdminApp";
export default async function Admin() {
  const c = await sessionFromCookie((await cookies()).toString());
  if (!c) redirect("/admin/login");
  const { user, session } = c;
  return <AdminApp user={{ id: user.id, email: user.email, name: user.name, role: user.role, totp: user.totpEnabled }} csrf={session.csrf} />;
}
