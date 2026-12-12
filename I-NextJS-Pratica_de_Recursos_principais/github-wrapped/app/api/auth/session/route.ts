import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

/*
 * POST /api/auth/session: valida o access_token do Supabase Auth no servidor
 * e grava um cookie HttpOnly 'sb-access-token' usado pelo proxy.ts e por /meus-wrappeds.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    access_token?: string;
  } | null;

  const token = body?.access_token;
  if (!token) {
    return NextResponse.json({ error: "Token ausente." }, { status: 400 });
  }

  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return NextResponse.json({ error: "Sessão inválida." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set("sb-access-token", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}

/*
 * DELETE /api/auth/session: remove o cookie de sessão ao fazer logout.
 */
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete("sb-access-token");
  return response;
}
