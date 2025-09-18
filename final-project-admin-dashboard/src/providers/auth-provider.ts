"use client";

import { AuthProvider } from "@refinedev/core";
import { message } from "antd";
import { signIn, signOut, useSession } from "next-auth/react";

import { AUTH_PROVIDERS } from "@/constants";

export const createAuthProvider = (): AuthProvider => {
  const { data: session, status } = useSession();
  const pathname = "/";

  return {
    login: async ({ providerName, email, password }: any) => {
      if (providerName) {
        await signIn(providerName, {
          callbackUrl: pathname || "/",
          redirect: true,
        });
        return { success: true };
      }

      const res = await signIn(AUTH_PROVIDERS.CREDENTIALS_LOGIN, {
        email,
        password,
        callbackUrl: pathname || "/",
        redirect: false,
      });

      if (!res) {
        message.error("Login failed: Unable to connect to server");
        return { success: false, error: new Error("Connection failed") };
      }

      if (res.ok) {
        message.success("Login successful!");
        return { success: true, redirectTo: "/" };
      }

      // Handle different types of login errors with specific messages
      let errorMessage = "Login failed";
      let errorDetails = res.error || "Unknown error";

      switch (res.error) {
        case "CredentialsSignin":
          errorMessage = "Invalid email or password";
          break;
        case "Configuration":
          errorMessage = "System configuration error";
          break;
        case "AccessDenied":
          errorMessage = "Access denied";
          break;
        case "Verification":
          errorMessage = "Account verification error";
          break;
        case "Default":
          errorMessage = "An error occurred during login";
          break;
        default:
          if (res.error) {
            errorMessage = `Login failed: ${res.error}`;
          }
      }

      // Show toast notification with error details
      message.error(`${errorMessage}. Details: ${errorDetails}`, 5);

      return { success: false, error: new Error(errorDetails) };
    },

    logout: async () => {
      await signOut({ redirect: true, callbackUrl: "/login" });
      return { success: true };
    },

    onError: async (error: any) => {
      console.error("Auth error:", error);

      if (error.response?.status === 401) {
        message.error("Session expired. Please login again.");
        return { logout: true };
      }

      // Show error toast for other authentication errors
      const errorMessage =
        error.message || error.toString() || "An error occurred";
      message.error(`Authentication error: ${errorMessage}`, 4);

      return { error };
    },

    check: async () => {
      console.log("🔧 Auth Check triggered");
      if (status === "unauthenticated" || !session) {
        return { authenticated: false, redirectTo: "/login" };
      }

      const accessToken = session.accessToken;
      if (!accessToken) {
        return { authenticated: false, redirectTo: "/login" };
      }

      return { authenticated: true };
    },

    getPermissions: async () => null,

    getIdentity: async () => {
      if (session?.user) {
        return {
          id: session.user.id,
          role: session.user.role,
          email: session.user.email,
          name: session.user.name,
          image: session.user.image,
        };
      }
      return null;
    },
  };
};
