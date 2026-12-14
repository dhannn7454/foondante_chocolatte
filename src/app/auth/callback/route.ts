import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/mode";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const nextParam = url.searchParams.get("next") ?? "/account";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/account";

  if (!isSupabaseConfigured) {
    return NextResponse.redirect(new URL("/login", url.origin));
  }

  const code = url.searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(new URL("/login", url.origin));
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error || !data.user) {
      return NextResponse.redirect(new URL("/login", url.origin));
    }

    const email = data.user.email ?? "";
    const meta = data.user.user_metadata ?? {};
    const { data: existing } = await supabase
      .from("customers")
      .select("id")
      .eq("id", data.user.id)
      .maybeSingle();

    if (!existing) {
      await supabase.from("customers").upsert({
        id: data.user.id,
        name: String(meta.full_name ?? meta.name ?? "Member Fondante"),
        email,
        phone: String(meta.phone ?? ""),
        member_code: `FNDM-${randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()}`,
        provider: "google",
        updated_at: new Date().toISOString(),
      });
    }

    return NextResponse.redirect(new URL(next, url.origin));
  } catch {
    return NextResponse.redirect(new URL("/login", url.origin));
  }
}
