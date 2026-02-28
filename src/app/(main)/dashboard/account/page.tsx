import { redirect } from "next/navigation";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/server/auth/session";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/v2/login");

  return (
    <div className="@container/main flex flex-col gap-6">
      <h1 className="font-semibold text-2xl">Account</h1>
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your admin account details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-muted-foreground text-sm font-medium">Name</p>
            <p className="font-medium">{user.name ?? "—"}</p>
          </div>
          <div className="space-y-2">
            <p className="text-muted-foreground text-sm font-medium">Email</p>
            <p className="font-medium">{user.email}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
