import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getWrappedByUsernameFresh, incrementWrappedViews } from "@/lib/wrapped";

/*
 * Route Handler POST /api/wrapped/[usuario]/view.
 * Incrementa o contador de visualizações de forma atômica no Supabase
 * e marca o cache do ranking e do usuário para revalidação em segundo plano.
 */
export async function POST(
  _request: Request,
  context: { params: Promise<{ usuario: string }> }
) {
  const { usuario } = await context.params;
  const record = await getWrappedByUsernameFresh(usuario);

  if (!record) {
    return NextResponse.json(
      { error: `Wrapped não encontrado para "${usuario}".` },
      { status: 404 }
    );
  }

  await incrementWrappedViews(record.id);

  // Em Route Handlers usa-se revalidateTag com profile 'max' (updateTag é exclusivo de Server Actions)
  const normalized = usuario.trim().toLowerCase();
  revalidateTag(`wrapped-${normalized}`, "max");
  revalidateTag("ranking", "max");

  return NextResponse.json({
    ok: true,
    username: record.username,
    views: record.views + 1,
  });
}
