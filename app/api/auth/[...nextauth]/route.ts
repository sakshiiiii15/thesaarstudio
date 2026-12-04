import { NextRequest, NextResponse } from "next/server";
import { handlers } from "../../../../lib/auth";

export async function GET(req: NextRequest) {
  const isDevWithoutAuth =
    process.env.NODE_ENV !== "production" &&
    !(process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET);

  if (isDevWithoutAuth && req.nextUrl.pathname.endsWith("/session")) {
    return NextResponse.json(null, { status: 200 });
  }

  return handlers.GET(req);
}

export const { POST } = handlers;
