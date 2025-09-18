"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import { Switch } from "antd";
import { useContext } from "react";

export default function ModeSwitch() {
  const { mode, setMode } = useContext(ColorModeContext);

  return (
    <div
      style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        zIndex: 1000,
      }}
    >
      <Switch
        checkedChildren="🌛"
        unCheckedChildren="🔆"
        onChange={() => setMode(mode === "light" ? "dark" : "light")}
        defaultChecked={mode === "dark"}
      />
    </div>
  );
}
