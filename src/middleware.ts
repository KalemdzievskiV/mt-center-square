import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { DEFAULT_LOCALE, LOCALES } from "@/i18n/config";

const SESSION_COOKIE = "mtcs_session";

// Duplicated from src/lib/auth.ts rather than imported: that module is
// `server-only` and pulls in next/headers, which middleware cannot load.
async function hasValidSession(token: string | undefined) {
  if (!token) return false;
  const secret = process.env.AUTH_SECRET;
  if (!secret) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ["HS256"],
    });
    return true;
  } catch {
    return false;
  }
}

function firstHeaderValue(request: NextRequest, name: string) {
  return request.headers.get(name)?.split(",")[0]?.trim() || null;
}

/**
 * The origin the *visitor* used, which is not what Next reports.
 *
 * `request.url` and `request.nextUrl` both carry the server's own origin
 * (`localhost:$PORT`). Redirecting against those would send Railway visitors
 * to `https://localhost:3000/...`, so reconstruct the public origin from the
 * proxy's forwarded headers instead. Only proxy-set headers are trusted here.
 */
function publicOrigin(request: NextRequest): string {
  const proto =
    firstHeaderValue(request, "x-forwarded-proto") ??
    request.nextUrl.protocol.replace(":", "");
  const host =
    firstHeaderValue(request, "x-forwarded-host") ??
    firstHeaderValue(request, "host") ??
    request.nextUrl.host;
  return `${proto}://${host}`;
}

function redirectTo(request: NextRequest, path: string) {
  return NextResponse.redirect(new URL(path, publicOrigin(request)));
}

/** Best-effort locale from Accept-Language, falling back to Macedonian. */
function preferredLocale(request: NextRequest) {
  const header = request.headers.get("accept-language") ?? "";
  for (const part of header.split(",")) {
    const tag = part.split(";")[0]!.trim().toLowerCase();
    const base = tag.split("-")[0]!;
    const match = LOCALES.find((locale) => locale === base);
    if (match) return match;
  }
  return DEFAULT_LOCALE;
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/") {
    return redirectTo(request, `/${preferredLocale(request)}`);
  }

  const authed = await hasValidSession(
    request.cookies.get(SESSION_COOKIE)?.value,
  );

  if (pathname === "/admin/login") {
    return authed ? redirectTo(request, "/admin") : NextResponse.next();
  }

  if (!authed) {
    const next = encodeURIComponent(pathname + search);
    return redirectTo(request, `/admin/login?next=${next}`);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/admin/:path*"],
};
