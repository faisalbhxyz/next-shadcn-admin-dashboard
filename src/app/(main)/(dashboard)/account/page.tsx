import { redirect } from "next/navigation";

import { getCurrentUser } from "@/server/auth/session";
import { AccountForm } from "./_components/account-form";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/v2/login");

  return (
    <div className="@container/main flex flex-col gap-6">
      <h1 className="font-semibold text-2xl">Account</h1>
      <AccountForm user={{ id: user.id, email: user.email, name: user.name }} />
    </div>
  );
}
