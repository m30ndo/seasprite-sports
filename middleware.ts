import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { canSee, homeFor, isExpired, sectionForPath, type StaffAccess } from "./lib/access";

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const backOffice = path === "/admin" || path.startsWith("/admin/") || path === "/hq" || path.startsWith("/hq/");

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
  const { data: { user } } = await supabase.auth.getUser(); // also refreshes the session cookie

  // Back office: each login only gets the sections ticked for it on Admin > Team logins.
  const section = sectionForPath(path);
  if (user && section && (backOffice || path.startsWith("/api/xero"))) {
    const { data: staff } = await supabase.from("staff").select("role, sections, active, expires_at").eq("user_id", user.id).maybeSingle();
    if (staff) {
      const access = staff as StaffAccess;
      const go = (to: string) => {
        const url = request.nextUrl.clone();
        const [p, q] = to.split("?");
        url.pathname = p; url.search = q ? `?${q}` : "";
        const res = NextResponse.redirect(url);
        response.cookies.getAll().forEach((c) => res.cookies.set(c));
        return res;
      };
      if (isExpired(access)) return go("/admin/login?error=expired");
      if (!canSee(access, section)) {
        const home = homeFor(access);
        return go(home.split("?")[0] === path ? "/admin/login?error=no-access" : home);
      }
    }
  }
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt).*)"] };
