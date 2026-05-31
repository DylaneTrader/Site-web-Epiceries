import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Routes protégées par rôle
const SUPPLIER_ROUTES = ["/supplier"];
const ADMIN_ROUTES = ["/admin"];

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });

  // Rafraîchit la session Supabase (nécessaire pour @supabase/ssr)
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // Protéger les routes supplier
  if (SUPPLIER_ROUTES.some((r) => pathname.startsWith(r))) {
    if (!user) {
      return NextResponse.redirect(new URL("/auth/login?redirect=" + pathname, request.url));
    }
    const appRole = (user.user_metadata?.app_role as string | undefined) ?? "buyer";
    if (appRole !== "supplier" && appRole !== "admin") {
      return NextResponse.redirect(new URL("/supplier/apply", request.url));
    }
  }

  // Protéger les routes admin
  if (ADMIN_ROUTES.some((r) => pathname.startsWith(r))) {
    if (!user) {
      return NextResponse.redirect(new URL("/auth/login?redirect=" + pathname, request.url));
    }
    const appRole = (user.user_metadata?.app_role as string | undefined) ?? "buyer";
    if (appRole !== "admin") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    // Exclure les fichiers statiques et les routes API Next.js
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
