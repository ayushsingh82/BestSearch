import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({
    request: { headers: request.headers },
  });

  // Pages that need an account
  const { pathname } = request.nextUrl;
  const isPrivate = /^\/(dashboard|aeo)(\/|$)/.test(pathname);
  // Local design work only: DEV_SKIP_AUTH=1 opens these pages (never the APIs)
  const devSkip = process.env.NODE_ENV !== "production" && process.env.DEV_SKIP_AUTH === "1";
  const toLogin = () => {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return isPrivate && !devSkip ? toLogin() : response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          response.cookies.set(name, value)
        );
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  if (isPrivate && !data.user && !devSkip) return toLogin();

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
