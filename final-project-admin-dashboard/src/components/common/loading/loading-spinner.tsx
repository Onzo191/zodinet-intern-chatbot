import { Spin } from "antd";

export function LoadingSpinner({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] py-8">
      <Spin size="large" />
      <div className="mt-4 text-base text-gray-500 font-medium animate-pulse">
        {text}
      </div>
    </div>
  );
}
