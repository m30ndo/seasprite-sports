import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const GATE_COOKIE = "ss_preview";

async function gateToken(password: string) {
  const data = new TextEncoder().encode(`seasprite-preview:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Private preview: when PREVIEW_PASSWORD is set, the whole site (not the API, which uses keys) needs the password.
  const pw = process.env.PREVIEW_PASSWORD;
  if (pw && !path.startsWith("/api/") && path !== "/preview") {
    if (request.cookies.get(GATE_COOKIE)?.value !== (await gateToken(pw))) {
      const to = request.nextUrl.clone();
      to.pathname = "/preview";
      to.search = `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
      return NextResponse.redirect(to);
    }
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let response = NextResponse.next({ request });
  if (!url || !anon) return response;
  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser(); // refreshes the session cookie
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt).*)"] };
