import { NextResponse, type NextRequest } from "next/server";

/**
 * Временная защита внутренних разделов (до полноценного входа на Этапе 3):
 * HTTP Basic Auth с паролем из ADMIN_PASSWORD (логин любой).
 * Без пароля: в разработке доступ открыт, в продакшене — закрыт.
 */
export function middleware(req: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;

  if (!password) {
    if (process.env.NODE_ENV !== "production") return NextResponse.next();
    return new NextResponse("Раздел закрыт: задайте ADMIN_PASSWORD в переменных окружения.", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const header = req.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      const given = decoded.slice(decoded.indexOf(":") + 1);
      if (given === password) return NextResponse.next();
    } catch {
      /* битый заголовок — просим авторизоваться */
    }
  }

  return new NextResponse("Требуется пароль", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Koktal Admin", charset="UTF-8"' },
  });
}

export const config = {
  matcher: ["/admin/:path*", "/api/agents/:path*"],
};
