"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  DesktopOutlined,
  MobileOutlined,
} from "@ant-design/icons";
import { Button } from "antd";
import { useParams } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import { WidgetContainer } from "./preview/widget-container";
import "./SitePreview.css";

interface SitePreviewProps {
  siteId?: string;
}

export function SitePreview({ siteId: propSiteId }: SitePreviewProps) {
  const params = useParams();
  const siteId = params.siteId as string;
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [position, setPosition] = useState<"left" | "right">("right");
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    const testVisitorData = {
      name: "Admin Preview Test",
      email: "admin.preview.test@company.com",
      isTestMode: true,
      testType: "admin_preview",
    };

    // Store test visitor data for widget to use
    try {
      localStorage.setItem(
        `widget-visitor-name-${siteId}`,
        testVisitorData.name
      );
      localStorage.setItem(
        `widget-visitor-email-${siteId}`,
        testVisitorData.email
      );
      localStorage.setItem(`widget-test-mode-${siteId}`, "true");
      sessionStorage.setItem(
        `widget-visitor-name-${siteId}`,
        testVisitorData.name
      );
      sessionStorage.setItem(
        `widget-visitor-email-${siteId}`,
        testVisitorData.email
      );
      sessionStorage.setItem(`widget-test-mode-${siteId}`, "true");

      // Set on window object for immediate access
      (window as any).testVisitorData = testVisitorData;
      (window as any).isWidgetPreviewMode = true;
    } catch (error) {
      console.warn("Failed to set storage data:", error);
    }

    return () => {
      // Cleanup when component unmounts
      if (typeof window === "undefined") return;

      try {
        localStorage.removeItem(`widget-visitor-name-${siteId}`);
        localStorage.removeItem(`widget-visitor-email-${siteId}`);
        localStorage.removeItem(`widget-test-mode-${siteId}`);
        sessionStorage.removeItem(`widget-visitor-name-${siteId}`);
        sessionStorage.removeItem(`widget-visitor-email-${siteId}`);
        sessionStorage.removeItem(`widget-test-mode-${siteId}`);
        delete (window as any).testVisitorData;
        delete (window as any).isWidgetPreviewMode;
      } catch (error) {
        console.warn("Failed to cleanup storage data:", error);
      }
    };
  }, [siteId]);

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${viewMode === "mobile" ? "mobile-preview" : ""
        } position-${position} ${isDark ? "dark" : ""}`}
      data-theme={isDark ? "dark" : "light"}
      style={{
        background: isDark
          ? "linear-gradient(to bottom right, #0f172a, #1e293b, #334155)"
          : "linear-gradient(to bottom right, #f9fafb, #e5e7eb)",
      }}
    >
      {/* Header Section */}
      <div
        className="absolute top-0 left-0 right-0 p-4"
        style={{
          background: isDark ? "#111827" : "#1f2937",
          color: "#ffffff",
        }}
      >
        <div className="text-center">
          <h1 className="text-xl font-semibold mb-1 flex items-center justify-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            Live Chatbot Preview
          </h1>
          <p className="text-gray-300 text-sm">
            This is how your chatbot will appear to visitors on your website.
            You can interact with it to test the appearance.
          </p>
        </div>
      </div>

      {/* View Mode Toggle */}
      <div className="absolute top-4 right-4">
        <Button.Group>
          <Button
            type={viewMode === "desktop" ? "primary" : "default"}
            icon={<DesktopOutlined />}
            onClick={() => setViewMode("desktop")}
            size="small"
          >
            Desktop
          </Button>
          <Button
            type={viewMode === "mobile" ? "primary" : "default"}
            icon={<MobileOutlined />}
            onClick={() => setViewMode("mobile")}
            size="small"
          >
            Mobile
          </Button>
        </Button.Group>
      </div>

      {/* Device Frame */}
      <div
        className={`
                mx-auto h-full flex items-center justify-center p-4 pt-24 pb-20
                ${viewMode === "mobile" ? "max-w-sm" : "max-w-full"}
            `}
      >
        <div
          className={`
                        relative w-full shadow-2xl overflow-hidden mock-website-bg
                        ${viewMode === "mobile"
              ? "h-[600px] rounded-3xl border-8"
              : "h-full rounded-lg border"
            }
                    `}
          style={{
            background: isDark ? "#1f2937" : "#ffffff",
            borderColor: isDark ? "#374151" : "#e5e7eb",
          }}
        >
          {/* Simulated website content */}
          <div className="h-full overflow-auto">
            {/* Mock website header */}
            <div
              className="p-4 mock-header"
              style={{
                background: isDark ? "#374151" : "#2563eb",
                color: "#ffffff",
              }}
            >
              <div className="container mx-auto">
                <h1
                  className={`font-bold ${viewMode === "mobile" ? "text-lg" : "text-xl"
                    }`}
                >
                  Your Website
                </h1>
                <p
                  className="text-sm"
                  style={{ color: isDark ? "#d1d5db" : "#bfdbfe" }}
                >
                  This is how your chatbot will appear to visitors
                </p>
              </div>
            </div>

            {/* Mock website content */}
            <div className="container mx-auto p-4 md:p-6">
              <div className="space-y-4 md:space-y-6">
                {/* Hero Section */}
                <div
                  className="p-6 md:p-8 rounded-xl border"
                  style={{
                    background: isDark
                      ? "linear-gradient(to right, #1e293b, #334155)"
                      : "linear-gradient(to right, #dbeafe, #e0e7ff)",
                    borderColor: isDark ? "#374151" : "#e5e7eb",
                  }}
                >
                  <h2
                    className={`font-bold mb-4 ${viewMode === "mobile" ? "text-xl" : "text-3xl"
                      }`}
                    style={{ color: isDark ? "#f9fafb" : "#1f2937" }}
                  >
                    Welcome to Our Website
                  </h2>
                  <p
                    className="mb-4 text-sm md:text-lg"
                    style={{ color: isDark ? "#d1d5db" : "#4b5563" }}
                  >
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed
                    do eiusmod tempor incididunt ut labore et dolore magna
                    aliqua.
                  </p>
                  <p
                    className="text-sm md:text-base mb-6"
                    style={{ color: isDark ? "#d1d5db" : "#4b5563" }}
                  >
                    Try out our chatbot in the bottom right corner! It's ready
                    to help you with any questions you might have.
                  </p>
                  <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                    Get Started
                  </button>
                </div>

                {/* Services Grid */}
                <div
                  className={`grid gap-4 md:gap-6 ${viewMode === "mobile"
                    ? "grid-cols-1"
                    : "grid-cols-1 md:grid-cols-3"
                    }`}
                >
                  <div
                    className="p-4 md:p-6 rounded-lg shadow-sm border"
                    style={{
                      backgroundColor: isDark ? "#374151" : "#ffffff",
                      borderColor: isDark ? "#4b5563" : "#e5e7eb",
                    }}
                  >
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                      style={{
                        backgroundColor: isDark ? "#1e3a8a" : "#dbeafe",
                      }}
                    >
                      <span className="text-blue-600 text-xl">💬</span>
                    </div>
                    <h3
                      className="text-lg font-semibold mb-2"
                      style={{ color: isDark ? "#f9fafb" : "#1f2937" }}
                    >
                      24/7 Chat Support
                    </h3>
                    <p
                      className="text-sm md:text-base"
                      style={{ color: isDark ? "#d1d5db" : "#4b5563" }}
                    >
                      We provide excellent customer service and support through
                      our AI-powered chatbot available around the clock.
                    </p>
                  </div>
                  <div
                    className="p-4 md:p-6 rounded-lg shadow-sm border"
                    style={{
                      backgroundColor: isDark ? "#374151" : "#ffffff",
                      borderColor: isDark ? "#4b5563" : "#e5e7eb",
                    }}
                  >
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                      style={{
                        backgroundColor: isDark ? "#166534" : "#dcfce7",
                      }}
                    >
                      <span className="text-green-600 text-xl">🚀</span>
                    </div>
                    <h3
                      className="text-lg font-semibold mb-2"
                      style={{ color: isDark ? "#f9fafb" : "#1f2937" }}
                    >
                      Fast Response
                    </h3>
                    <p
                      className="text-sm md:text-base"
                      style={{ color: isDark ? "#d1d5db" : "#4b5563" }}
                    >
                      Get instant responses to your questions with our advanced
                      AI technology that understands your needs.
                    </p>
                  </div>
                  <div
                    className="p-4 md:p-6 rounded-lg shadow-sm border"
                    style={{
                      backgroundColor: isDark ? "#374151" : "#ffffff",
                      borderColor: isDark ? "#4b5563" : "#e5e7eb",
                    }}
                  >
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                      style={{
                        backgroundColor: isDark ? "#6b21a8" : "#f3e8ff",
                      }}
                    >
                      <span className="text-purple-600 text-xl">🎯</span>
                    </div>
                    <h3
                      className="text-lg font-semibold mb-2"
                      style={{ color: isDark ? "#f9fafb" : "#1f2937" }}
                    >
                      Smart Solutions
                    </h3>
                    <p
                      className="text-sm md:text-base"
                      style={{ color: isDark ? "#d1d5db" : "#4b5563" }}
                    >
                      Our intelligent chatbot provides personalized solutions
                      tailored to your specific requirements.
                    </p>
                  </div>
                </div>

                {/* About Section */}
                <div
                  className="p-6 md:p-8 rounded-xl shadow-sm border"
                  style={{
                    backgroundColor: isDark ? "#374151" : "#ffffff",
                    borderColor: isDark ? "#4b5563" : "#e5e7eb",
                  }}
                >
                  <h2
                    className={`font-bold mb-6 ${viewMode === "mobile" ? "text-xl" : "text-2xl"
                      }`}
                    style={{ color: isDark ? "#f9fafb" : "#1f2937" }}
                  >
                    About Our Company
                  </h2>
                  <div
                    className={`grid gap-6 ${viewMode === "mobile"
                      ? "grid-cols-1"
                      : "grid-cols-1 md:grid-cols-2"
                      }`}
                  >
                    <div>
                      <p
                        className="text-sm md:text-base mb-4"
                        style={{ color: isDark ? "#d1d5db" : "#4b5563" }}
                      >
                        We are a leading provider of innovative solutions that
                        help businesses connect with their customers more
                        effectively. Our state-of-the-art chatbot technology
                        enables seamless communication and enhanced customer
                        experience.
                      </p>
                      <p
                        className="text-sm md:text-base mb-4"
                        style={{ color: isDark ? "#d1d5db" : "#4b5563" }}
                      >
                        With years of experience in the industry, we understand
                        the importance of reliable customer support and quick
                        response times. That's why we've developed this
                        intelligent chatbot that can handle various inquiries
                        efficiently.
                      </p>
                    </div>
                    <div>
                      <p
                        className="text-sm md:text-base mb-4"
                        style={{ color: isDark ? "#d1d5db" : "#4b5563" }}
                      >
                        Our mission is to revolutionize customer service through
                        AI-powered conversations that feel natural and helpful.
                        We believe in making technology accessible and
                        user-friendly for everyone.
                      </p>
                      <p
                        className="text-sm md:text-base"
                        style={{ color: isDark ? "#d1d5db" : "#4b5563" }}
                      >
                        Try our chatbot now and experience the difference in
                        customer service quality. Click on the chat icon to
                        start your conversation!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Features Section */}
                <div
                  className="p-6 md:p-8 rounded-xl"
                  style={{ backgroundColor: isDark ? "#374151" : "#f9fafb" }}
                >
                  <h2
                    className={`font-bold mb-6 text-center ${viewMode === "mobile" ? "text-xl" : "text-2xl"
                      }`}
                    style={{ color: isDark ? "#f9fafb" : "#1f2937" }}
                  >
                    Why Choose Our Chatbot?
                  </h2>
                  <div
                    className={`grid gap-4 ${viewMode === "mobile"
                      ? "grid-cols-1"
                      : "grid-cols-2 md:grid-cols-4"
                      }`}
                  >
                    {[
                      {
                        icon: "⚡",
                        title: "Lightning Fast",
                        desc: "Instant responses to all your queries",
                      },
                      {
                        icon: "🤖",
                        title: "AI Powered",
                        desc: "Advanced machine learning algorithms",
                      },
                      {
                        icon: "🔒",
                        title: "Secure",
                        desc: "Your data is protected and encrypted",
                      },
                      {
                        icon: "🌍",
                        title: "Multilingual",
                        desc: "Support for multiple languages",
                      },
                    ].map((feature, index) => (
                      <div key={index} className="text-center p-4">
                        <div className="text-3xl mb-3">{feature.icon}</div>
                        <h3
                          className="font-semibold mb-2"
                          style={{ color: isDark ? "#f9fafb" : "#1f2937" }}
                        >
                          {feature.title}
                        </h3>
                        <p
                          className="text-sm"
                          style={{ color: isDark ? "#d1d5db" : "#4b5563" }}
                        >
                          {feature.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Testimonials */}
                <div
                  className="p-6 md:p-8 rounded-xl shadow-sm border"
                  style={{
                    backgroundColor: isDark ? "#374151" : "#ffffff",
                    borderColor: isDark ? "#4b5563" : "#e5e7eb",
                  }}
                >
                  <h2
                    className={`font-bold mb-6 text-center ${viewMode === "mobile" ? "text-xl" : "text-2xl"
                      }`}
                    style={{ color: isDark ? "#f9fafb" : "#1f2937" }}
                  >
                    What Our Customers Say
                  </h2>
                  <div
                    className={`grid gap-6 ${viewMode === "mobile"
                      ? "grid-cols-1"
                      : "grid-cols-1 md:grid-cols-2"
                      }`}
                  >
                    <div
                      className="p-4 rounded-lg"
                      style={{
                        backgroundColor: isDark ? "#1e3a8a" : "#dbeafe",
                      }}
                    >
                      <p
                        className="text-sm md:text-base mb-3 italic"
                        style={{ color: isDark ? "#dbeafe" : "#4b5563" }}
                      >
                        "The chatbot helped me resolve my issue in seconds.
                        Amazing customer service experience!"
                      </p>
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                          J
                        </div>
                        <div className="ml-3">
                          <p
                            className="font-semibold text-sm"
                            style={{ color: isDark ? "#f9fafb" : "#1f2937" }}
                          >
                            John Smith
                          </p>
                          <p
                            className="text-xs"
                            style={{ color: isDark ? "#d1d5db" : "#6b7280" }}
                          >
                            Happy Customer
                          </p>
                        </div>
                      </div>
                    </div>
                    <div
                      className="p-4 rounded-lg"
                      style={{
                        backgroundColor: isDark ? "#166534" : "#dcfce7",
                      }}
                    >
                      <p
                        className="text-sm md:text-base mb-3 italic"
                        style={{ color: isDark ? "#dcfce7" : "#4b5563" }}
                      >
                        "I love how responsive and helpful the AI assistant is.
                        It's like talking to a real person!"
                      </p>
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                          S
                        </div>
                        <div className="ml-3">
                          <p
                            className="font-semibold text-sm"
                            style={{ color: isDark ? "#f9fafb" : "#1f2937" }}
                          >
                            Sarah Johnson
                          </p>
                          <p
                            className="text-xs"
                            style={{ color: isDark ? "#d1d5db" : "#6b7280" }}
                          >
                            Satisfied User
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contact Section */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 md:p-8 rounded-xl">
                  <div className="text-center">
                    <h2
                      className={`font-bold mb-4 ${viewMode === "mobile" ? "text-xl" : "text-2xl"
                        }`}
                    >
                      Ready to Get Started?
                    </h2>
                    <p className="text-blue-100 text-sm md:text-base mb-6">
                      Click on the chatbot icon to begin your conversation. Our
                      AI assistant is ready to help you 24/7.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <button className="bg-white text-blue-600 px-6 py-3 rounded-lg hover:bg-gray-100 transition-colors font-semibold">
                        Contact Sales
                      </button>
                      <button className="border-2 border-white text-white px-6 py-3 rounded-lg hover:bg-white hover:text-blue-600 transition-colors font-semibold">
                        Learn More
                      </button>
                    </div>
                  </div>
                </div>

                {/* FAQ Section */}
                <div
                  className="p-6 md:p-8 rounded-xl shadow-sm border"
                  style={{
                    backgroundColor: isDark ? "#374151" : "#ffffff",
                    borderColor: isDark ? "#4b5563" : "#e5e7eb",
                  }}
                >
                  <h2
                    className={`font-bold mb-6 ${viewMode === "mobile" ? "text-xl" : "text-2xl"
                      }`}
                    style={{ color: isDark ? "#f9fafb" : "#1f2937" }}
                  >
                    Frequently Asked Questions
                  </h2>
                  <div className="space-y-4">
                    {[
                      {
                        q: "How does the chatbot work?",
                        a: "Our AI-powered chatbot uses natural language processing to understand your questions and provide accurate, helpful responses in real-time.",
                      },
                      {
                        q: "Is the chatbot available 24/7?",
                        a: "Yes! Our chatbot is available around the clock to assist you with any questions or concerns you may have.",
                      },
                      {
                        q: "Can I speak to a human agent?",
                        a: "Absolutely! If you need human assistance, our chatbot can seamlessly transfer you to one of our live support agents.",
                      },
                      {
                        q: "Is my conversation data secure?",
                        a: "Yes, we take privacy seriously. All conversations are encrypted and we follow strict data protection protocols.",
                      },
                    ].map((faq, index) => (
                      <div
                        key={index}
                        className="pb-4"
                        style={{
                          borderBottom: `1px solid ${isDark ? "#4b5563" : "#e5e7eb"
                            }`,
                        }}
                      >
                        <h3
                          className="font-semibold mb-2"
                          style={{ color: isDark ? "#f9fafb" : "#1f2937" }}
                        >
                          {faq.q}
                        </h3>
                        <p
                          className="text-sm md:text-base"
                          style={{ color: isDark ? "#d1d5db" : "#4b5563" }}
                        >
                          {faq.a}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom spacer for better widget visibility */}
                <div className="h-32"></div>
              </div>
            </div>
          </div>

          {/* Chat widget overlay */}
          <div className="absolute inset-0 pointer-events-none">
            <div
              id="widget-root-preview"
              className="pointer-events-auto h-full"
            >
              <WidgetContainer clientKey={siteId} />
            </div>
          </div>
        </div>
      </div>

      {/* Position Controls Footer */}
      <div className="absolute bottom-0 left-0 right-0 z-40 bg-gray-900 text-white p-4">
        <div className="flex justify-center">
          <Button.Group>
            <Button
              type={position === "left" ? "primary" : "default"}
              icon={<ArrowLeftOutlined />}
              onClick={() => setPosition("left")}
              className="text-white border-gray-600"
            >
              Left Position
            </Button>
            <Button
              type={position === "right" ? "primary" : "default"}
              icon={<ArrowRightOutlined />}
              onClick={() => setPosition("right")}
              className="text-white border-gray-600"
            >
              Right Position
            </Button>
          </Button.Group>
        </div>
      </div>
    </div>
  );
}
