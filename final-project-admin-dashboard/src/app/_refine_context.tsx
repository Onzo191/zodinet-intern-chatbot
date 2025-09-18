"use client";

import { Refine } from "@refinedev/core";
import routerProvider from "@refinedev/nextjs-router";
import type { Session } from "next-auth";
import { getSession, SessionProvider, useSession } from "next-auth/react";
import React from "react";

import Loading from "@/components/common/loading";
import { ColorModeContextProvider } from "@/contexts/color-mode";
import {
  createAccessControlProvider,
  createAuthProvider,
  useDataProvider,
} from "@/providers";
import { refineResources } from "@/resources/refine-resources";

type RefineContextProps = {
  initialSession?: Session | undefined;
  defaultMode?: string;
};

export const RefineContext = (
  props: React.PropsWithChildren<RefineContextProps>
) => {
  const { initialSession, ...rest } = props;

  return (
    <SessionProvider
      session={initialSession ?? undefined}
      refetchOnWindowFocus={false}
      refetchInterval={0}
    >
      <App {...props} />
    </SessionProvider>
  );
};

type AppProps = {
  defaultMode?: string;
};

const CustomIcon = () => (
  <img
    src="/zdn-mark.svg"
    alt="Zodinet Mark"
    style={{ width: 24, height: 24 }}
  />
);

const App = ({ children, defaultMode }: React.PropsWithChildren<AppProps>) => {
  const { data: session, status } = useSession();

  // =))) im too tired the time is up to fix this properly
  React.useEffect(() => {
    const interval = setInterval(() => {
      getSession();
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  const authProvider = createAuthProvider();
  const accessControlProvider = createAccessControlProvider();
  const dataProvider = useDataProvider();

  if (status === "loading") {
    return <Loading />;
  }

  return (
    <>
      <ColorModeContextProvider defaultMode={defaultMode}>
        <Refine
          options={{
            title: {
              icon: <CustomIcon />,
              text: "Zodibot",
            },
            syncWithLocation: true,
            warnWhenUnsavedChanges: true,
            useNewQueryKeys: true,
          }}
          routerProvider={routerProvider}
          dataProvider={dataProvider}
          notificationProvider={{
            open: () => {}, // Disable Refine notifications to avoid double toast
            close: () => {},
          }}
          authProvider={authProvider}
          accessControlProvider={accessControlProvider}
          resources={refineResources}
        >
          {children}
        </Refine>
      </ColorModeContextProvider>
    </>
  );
};
