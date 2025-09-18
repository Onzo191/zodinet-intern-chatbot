import { AntdRegistry } from "@ant-design/nextjs-registry";
import "antd/dist/reset.css";
import type { Metadata } from "next";
import { PublicEnvScript } from "next-runtime-env";
import { cookies } from "next/headers";
import React, { Suspense } from "react";
import { RefineContext } from "./_refine_context";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: "Zodibot - %s",
    default: "Zodibot",
  },
  description: "Super awesome admin dashboard",
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = cookies();
  const theme = cookieStore.get("theme");

  return (
    <html lang="en">
      <head>
        <PublicEnvScript />
      </head>
      <body style={{ padding: 0 }}>
        <Suspense>
          <AntdRegistry>
            <RefineContext defaultMode={theme?.value}>{children}</RefineContext>
          </AntdRegistry>
        </Suspense>
      </body>
    </html>
  );
}
