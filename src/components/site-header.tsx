import { getAuthContext, isAdmin } from "@/lib/auth";
import { SiteHeaderClient } from "./site-header-client";

export async function SiteHeader() {
  const auth = await getAuthContext();

  return (
    <SiteHeaderClient
      displayName={
        auth.profile?.full_name ?? auth.user?.email?.split("@")[0] ?? null
      }
      signedIn={Boolean(auth.user)}
      isAdmin={isAdmin(auth)}
    />
  );
}
