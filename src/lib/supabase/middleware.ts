import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseAnonKey, supabaseUrl } from "./env";

export async function updateSession(request: NextRequest) {
  try {
    let response = NextResponse.next({
      request: { headers: request.headers },
    });

    const url = supabaseUrl();
    const key = supabaseAnonKey();
    if (!url || !key) return response;

    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              if (!name) return;
              if (value == null || value === "") {
                try {
                  response.cookies.delete(name);
                } catch {
                  /* ignore */
                }
                return;
              }
              try {
                response.cookies.set(name, value, options ?? {});
              } catch {
                /* ignore single-cookie failures */
              }
            });
          } catch (cookieErr) {
            console.error("[middleware] Cookie write failed:", cookieErr);
          }
        },
      },
    });

    await Promise.race([
      supabase.auth.getUser(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("getUser timeout")), 2500)
      ),
    ]).catch((e) => console.warn("[middleware] getUser:", e));

    return response;
  } catch (err) {
    console.error("[middleware] Fatal:", err);
    return NextResponse.next({
      request: { headers: request.headers },
    });
  }
}
