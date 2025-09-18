import { Spin } from "antd";

export default function Loading() {
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "rgba(255, 255, 255, 0.8)",
        zIndex: 1901,
      }}
    >
      <Spin size="large" tip="Loading...">
        <div style={{ width: "200px", height: "100px" }} />
      </Spin>
    </div>
  );
}
