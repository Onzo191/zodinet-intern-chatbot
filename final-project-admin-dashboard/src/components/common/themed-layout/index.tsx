"use client";

import { Header } from "@/components/common/header";
import { ThemedLayoutV2, ThemedSiderV2 } from "@refinedev/antd";
import React from "react";

export const ThemedLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <ThemedLayoutV2
      Header={() => <Header sticky />}
      Sider={(props) => (
        <ThemedSiderV2
          {...props}
          fixed
          render={({ items, logout, dashboard, collapsed }) => {
            // Return only the navigation items, exclude logout
            return (
              <>
                {dashboard}
                {items}
              </>
            );
          }}
        />
      )}
    >
      {children}
    </ThemedLayoutV2>
  );
};
