import type { SupabaseClient, User } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Profile } from "@/lib/auth";

export function jsonError(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

type Authorized = {
  ok: true;
  supabase: SupabaseClient;
  user: User;
  profile: Profile | null;
};

type Denied = {
  ok: false;
  response: NextResponse;
};

export async function authorizeUser(): Promise<Authorized | Denied> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      response: jsonError(
        "الخدمة غير مهيأة. أضف إعدادات Supabase أولًا.",
        503,
      ),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      response: jsonError("سجّل الدخول أولًا.", 401),
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role")
    .eq("id", user.id)
    .maybeSingle();

  return {
    ok: true,
    supabase,
    user,
    profile: (profile as Profile | null) ?? null,
  };
}

export async function authorizeAdmin(): Promise<Authorized | Denied> {
  const result = await authorizeUser();
  if (!result.ok) return result;

  if (result.profile?.role !== "admin") {
    return {
      ok: false,
      response: jsonError("هذه الصفحة للمشرفين فقط.", 403),
    };
  }

  return result;
}
