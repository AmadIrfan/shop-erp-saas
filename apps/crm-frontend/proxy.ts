import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { timingSafeEqual } from "crypto";

function isTokenValid(expectedToken: string | undefined, providedToken: string | null): boolean {
  if (!expectedToken || !providedToken) return false;
  const expectedBuf = Buffer.from(expectedToken, "utf8");
  const providedBuf = Buffer.from(providedToken, "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;
  return timingSafeEqual(expectedBuf, providedBuf);
}

const DESKTOP_ONLY_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Shop CRM Desktop Only</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #09090b; color: #fafafa; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
    .card { border: 1px solid #27272a; border-radius: 6px; padding: 28px 32px; max-width: 440px; background: #18181b; }
    h1 { font-size: 16px; margin: 0 0 8px; }
    p { font-size: 13px; color: #a1a1aa; margin: 0; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Electron Desktop Application Only</h1>
    <p>Shop CRM is configured to run exclusively inside the Electron desktop app. Direct browser access and dev mode are disabled.</p>
  </div>
</body>
</html>`;

export function proxy(request: NextRequest) {
  const expectedToken = process.env.ELECTRON_APP_TOKEN;
  const providedToken = request.headers.get("x-shop-electron-token");

  if (!isTokenValid(expectedToken, providedToken)) {
    const acceptsJson = request.headers.get("accept")?.includes("application/json");
    if (acceptsJson) {
      return NextResponse.json(
        { success: false, error: "Shop CRM runs exclusively inside the Electron desktop app." },
        { status: 403 }
      );
    }

    return new NextResponse(DESKTOP_ONLY_HTML, {
      status: 403,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
