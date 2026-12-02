import React from "react";
import { getCurrentSessionAction } from "@/features/auth/actions";
import { SettingsProfileView } from "@/features/settings/components/settings-profile-view";

export const metadata = { title: "My Profile | Settings" };

export default async function SettingsProfilePage() {
  const session = await getCurrentSessionAction();
  const user = session ? { id: session.id, name: session.name, email: session.email, role: session.role } : null;
  return <SettingsProfileView user={user} />;
}
