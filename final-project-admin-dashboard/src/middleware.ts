import { isAllowed } from "@/lib/utils/permissions";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const routePermissions: Record<string, { resource: string; action: string }> = {
  // Dashboard
  "/dashboard": { resource: "dashboard", action: "view" },

  // Analytics
  "/analytics": { resource: "analytics", action: "view" },

  // Users
  "/users": { resource: "users", action: "list" },
  // "/users/create": { resource: "users", action: "create" },
  // "/users/edit": { resource: "users", action: "edit" },
  // "/users/show": { resource: "users", action: "show" },
  // "/users/delete": { resource: "users", action: "delete" },

  // Organizations
  "/organizations": { resource: "organizations", action: "list" },
  // "/organizations/create": { resource: "organizations", action: "create" },
  // "/organizations/edit": { resource: "organizations", action: "edit" },
  // "/organizations/show": { resource: "organizations", action: "show" },
  // "/organizations/delete": { resource: "organizations", action: "delete" },

  // Sites
  "/sites": { resource: "sites", action: "list" },
  // "/sites/create": { resource: "sites", action: "create" },
  // "/sites/edit": { resource: "sites", action: "edit" },
  // "/sites/show": { resource: "sites", action: "show" },

  // Documents
  "/documents": { resource: "documents", action: "list" },
  // "/documents/create": { resource: "documents", action: "create" },
  // "/documents/edit": { resource: "documents", action: "edit" },
  // "/documents/show": { resource: "documents", action: "show" },
  // "/documents/delete": { resource: "documents", action: "delete" },

  // Conversations
  "/conversations": { resource: "conversations", action: "list" },
  // "/conversations/create": { resource: "conversations", action: "create" },
  // "/conversations/edit": { resource: "conversations", action: "edit" },
  // "/conversations/show": { resource: "conversations", action: "show" },
  // "/conversations/delete": { resource: "conversations", action: "delete" },

  "/product-cards": { resource: "productCards", action: "list" },
};

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const userRole = (token.user as any)?.role as string | undefined;
  if (!userRole) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const { pathname } = req.nextUrl;

  const matched = Object.entries(routePermissions).find(([route]) =>
    pathname.startsWith(route)
  );

  if (matched) {
    const [, { resource, action }] = matched;

    if (!isAllowed(userRole, resource, action)) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/analytics/:path*",
    "/users/:path*",
    "/organizations/:path*",
    "/sites/:path*",
    "/documents/:path*",
    "/conversations/:path*",
    "/product-cards/:path*",
  ],
};
