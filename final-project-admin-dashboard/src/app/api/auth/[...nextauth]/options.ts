import type { NextAuthOptions, User } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

import { privateEnv, publicEnv } from "@/config/env";
import { AUTH_PROVIDERS } from "@/constants";
import { api } from "@/lib/axios";

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterCredentials extends LoginCredentials {
  name: string;
}

interface ApiResponse<T> {
  statusCode: boolean;
  message: string;
  data: T;
}

interface LoginResponseData {
  accessToken: string;
  refreshToken: string;
}

interface DecodedToken {
  id: string;
  email: string;
  role: string;
  exp: number; // seconds
  iat: number;
}

interface UserData {
  id: string;
  role: string | null;
  name: string | null;
  email: string | null;
  image: string | null;
  organizationId: string | null;
}

interface ExtendedUser extends User {
  role: string;
  organizationId?: string;
  accessToken: string;
  refreshToken: string;
}

const TOKEN_BUFFER_TIME = 60 * 5 * 1000 + 5 * 1000; // =)) trick lord for interval refresh
const DEFAULT_ACCESS_TOKEN_EXPIRY = 15 * 60 * 1000;
const DEFAULT_REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 1000;

function decodeJwt<T = any>(token: string): T | null {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload) as T;
  } catch {
    return null;
  }
}

async function refreshAccessToken(token: any) {
  try {
    console.log("🔧 Refreshing access token...");
    const res = await api.public.post(`${publicEnv.API_BASE_URL}/auth/token`, {
      grantType: "refreshToken",
      refreshToken: token.refreshToken,
    });

    const data: ApiResponse<LoginResponseData> = res.data;

    const decoded = decodeJwt<DecodedToken>(data.data.accessToken);
    const accessTokenExpires = decoded?.exp
      ? decoded.exp * 1000
      : Date.now() + DEFAULT_ACCESS_TOKEN_EXPIRY;

    return {
      ...token,
      accessToken: data.data.accessToken,
      refreshToken: data.data.refreshToken ?? token.refreshToken,
      accessTokenExpires,
      error: undefined,
    };
  } catch (err: any) {
    return { ...token, error: "RefreshAccessTokenError" };
  }
}

async function fetchCurrentUser(accessToken: string): Promise<UserData> {
  try {
    const res = await api.get(`${publicEnv.API_BASE_URL}/users/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = res.data?.data ?? res.data;

    const userData = {
      id: data?.id ?? data?._id ?? "",
      role: data?.role ?? null,
      name: data?.name ?? null,
      email: data?.email ?? null,
      image: data?.avatar ?? data?.image ?? null,
      organizationId: data?.organization?.id ?? data?.organizationId ?? null,
    };

    return userData;
  } catch (e) {
    return {
      id: "",
      role: null,
      name: null,
      email: null,
      image: null,
      organizationId: null,
    };
  }
}

function validateCredentials(
  credentials: any,
  requiredFields: string[]
): boolean {
  return requiredFields.every(
    field =>
      credentials?.[field] &&
      typeof credentials[field] === "string" &&
      credentials[field].trim().length > 0
  );
}

async function createAuthProvider(
  endpoint: string,
  credentials: any,
  requiredFields: string[]
): Promise<User | null> {
  if (!validateCredentials(credentials, requiredFields)) {
    return null;
  }

  const payload = requiredFields.reduce((acc, field) => {
    acc[field] = credentials[field];
    return acc;
  }, {} as Record<string, string>);

  try {
    const response = await api.public.post(
      `${publicEnv.API_BASE_URL}/auth/${endpoint}`,
      payload,
      { timeout: 10000 } // 10 second timeout
    );

    const result: ApiResponse<LoginResponseData> = response.data;

    if (!result.data?.accessToken) {
      return null;
    }

    const userData = await fetchCurrentUser(result.data.accessToken);

    if (!userData.id) {
      return null;
    }

    return {
      id: userData.id,
      role: userData.role,
      name: userData.name,
      email: userData.email,
      image: userData.image,
      organizationId: userData.organizationId,
      accessToken: result.data.accessToken,
      refreshToken: result.data.refreshToken,
    } as ExtendedUser;
  } catch (error: any) {
    console.error(
      "🚀 ~ createAuthProvider ~ error:",
      error.response?.data || error.message
    );
    return null;
  }
}

const authOptions: NextAuthOptions = {
  secret: privateEnv.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      id: AUTH_PROVIDERS.CREDENTIALS_LOGIN,
      name: "Sign In",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials): Promise<User | null> {
        return createAuthProvider("login", credentials, ["email", "password"]);
      },
    }),
    CredentialsProvider({
      id: AUTH_PROVIDERS.CREDENTIALS_REGISTER,
      name: "Sign Up",
      credentials: {
        name: { label: "Name", type: "text" },
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials): Promise<User | null> {
        return createAuthProvider("register", credentials, [
          "name",
          "email",
          "password",
        ]);
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as ExtendedUser;
        token.id = u.id;
        token.organizationId = u.organizationId;
        token.user = {
          id: u.id,
          role: u.role ?? null,
          name: u.name ?? null,
          email: u.email ?? null,
          image: u.image ?? null,
          organizationId: u.organizationId ?? null,
        };
        token.accessToken = u.accessToken;
        token.refreshToken = u.refreshToken;

        const decoded = decodeJwt<DecodedToken>(u.accessToken);
        token.accessTokenExpires = decoded?.exp
          ? decoded.exp * 1000
          : Date.now() + DEFAULT_ACCESS_TOKEN_EXPIRY;

        return token;
      }

      if (
        Date.now() <
        (token.accessTokenExpires as number) - TOKEN_BUFFER_TIME
      ) {
        return token;
      }

      // return await refreshAccessToken(token);
      const refreshedToken = await refreshAccessToken(token);
      if (refreshedToken.error === "RefreshAccessTokenError") {
        return null;
      }
      return refreshedToken;
    },
    async session({ session, token }) {
      session.user = {
        id: (token.user as any)?.id ?? (token.id as string),
        role: (token.user as any)?.role ?? null,
        name: (token.user as any)?.name ?? null,
        email: (token.user as any)?.email ?? null,
        image: (token.user as any)?.image ?? null,
        organizationId:
          (token.user as any)?.organizationId ?? token.organizationId ?? null,
      };
      session.accessToken = token.accessToken as string | undefined;
      if (token.error) {
        (session as any).error = token.error;
      }

      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/auth/error",
  },
};

export default authOptions;
