import { NextResponse } from "next/server";
import { getWrappedByUsernameFresh } from "@/lib/wrapped";

/*
 * Route Handler GET /api/wrapped/[usuario].
 * Retorna o JSON salvo da retrospectiva do usuário ou 404 caso ainda não exista no banco.
 */
export async function GET(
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

  return NextResponse.json({
    id: record.id,
    username: record.username,
    year: record.year,
    views: record.views,
    updated_at: record.updated_at,
    data: record.data,
  });
}
