import type { User } from "@supabase/supabase-js";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: "customer" | "admin";
};

export type AuthContext = {
  configured: boolean;
  user: User | null;
  profile: Profile | null;
};

export const getAuthContext = cache(async (): Promise<AuthContext> => {
  if (!isSupabaseConfigured()) {
    return { configured: false, user: null, profile: null };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { configured: true, user: null, profile: null };
    }

    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, phone, role")
      .eq("id", user.id)
      .maybeSingle();

    return {
      configured: true,
      user,
      profile: (data as Profile | null) ?? null,
    };
  } catch {
    return { configured: true, user: null, profile: null };
  }
});

export function isAdmin(context: AuthContext): boolean {
  return context.profile?.role === "admin";
}
