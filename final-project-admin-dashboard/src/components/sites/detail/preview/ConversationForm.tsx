import { useSiteInfo } from "@/hooks/socket/chatbot-behavior/useSiteInfo";
import {
  EnvironmentOutlined,
  MailOutlined,
  PhoneOutlined,
} from "@ant-design/icons";

interface ConversationFormProps {
  visitorName: string;
  visitorEmail: string;
  initialMessage: string;
  isCreatingConversation: boolean;
  isFormValid: boolean;
  onVisitorNameChange: (name: string) => void;
  onVisitorEmailChange: (email: string) => void;
  onInitialMessageChange: (message: string) => void;
  onSubmit: () => void;
  onClose: () => void;
  siteId: string;
}

export function ConversationForm({
  visitorName,
  visitorEmail,
  initialMessage,
  isCreatingConversation,
  isFormValid,
  onVisitorNameChange,
  onVisitorEmailChange,
  onInitialMessageChange,
  onSubmit,
  onClose,
  siteId,
}: ConversationFormProps) {
  const { siteInfo, loading } = useSiteInfo(siteId);

  // Check if we're in preview mode
  const isPreviewMode =
    typeof window !== "undefined" &&
    window.location.pathname.includes("/sites/") &&
    window.location.pathname.includes("/preview");

  // Force preview values in preview mode
  const finalName = isPreviewMode ? "Admin Preview Test" : visitorName;
  const finalEmail = isPreviewMode
    ? "admin.preview.test@company.com"
    : visitorEmail;

  return (
    <div className="widget-conversation-layer">
      {/* Header */}
      <div className="widget-header">
        <div className="widget-header-info">
          <div className="conversation-form-avatar">
            {siteInfo?.logo ? (
              <img
                src={siteInfo.logo}
                alt={siteInfo.name}
                className="conversation-form-avatar-img"
              />
            ) : (
              <div className="conversation-form-avatar-text">
                {siteInfo?.name?.[0] || "?"}
              </div>
            )}
          </div>

          <div className="widget-header-text">
            <h3 className="conversation-layer-title">
              {loading
                ? "Loading..."
                : siteInfo?.name || "Start a conversation"}
            </h3>
            <p className="conversation-layer-subtitle">
              {siteInfo?.description || "Let us know how to reach you"}
            </p>
          </div>
        </div>

        {/* Close Button */}
        <div className="widget-header-actions">
          <button
            className="widget-close-button"
            onClick={onClose}
            aria-label="Close chat"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Form Content */}
      <div className="conversation-layer-content">
        <form
          className="conversation-layer-form"
          onSubmit={e => {
            e.preventDefault();
            onSubmit();
          }}
        >
          {/* Name */}
          <div className="conversation-layer-field">
            <label className="conversation-layer-label">Name</label>
            <input
              type="text"
              className="conversation-layer-input"
              placeholder="Your name"
              value={finalName}
              onChange={
                isPreviewMode
                  ? undefined
                  : e => onVisitorNameChange(e.target.value)
              }
              readOnly={isPreviewMode}
              disabled={isPreviewMode}
              style={
                isPreviewMode
                  ? { backgroundColor: "#f5f5f5", cursor: "not-allowed" }
                  : {}
              }
            />
          </div>

          {/* Email */}
          <div className="conversation-layer-field">
            <label className="conversation-layer-label">Email</label>
            <input
              type="email"
              className="conversation-layer-input"
              placeholder="your@email.com"
              value={finalEmail}
              onChange={
                isPreviewMode
                  ? undefined
                  : e => onVisitorEmailChange(e.target.value)
              }
              readOnly={isPreviewMode}
              disabled={isPreviewMode}
              style={
                isPreviewMode
                  ? { backgroundColor: "#f5f5f5", cursor: "not-allowed" }
                  : {}
              }
            />
          </div>

          {/* First Message */}
          <div className="conversation-layer-field">
            <label className="conversation-layer-label">First Message</label>
            <textarea
              className="conversation-layer-input conversation-layer-textarea"
              placeholder="Write your message..."
              value={initialMessage}
              onChange={e => onInitialMessageChange(e.target.value)}
              required
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="conversation-layer-button"
            disabled={isCreatingConversation}
          >
            {isCreatingConversation ? (
              <div className="conversation-layer-spinner"></div>
            ) : (
              "Start Test Conversation"
            )}
          </button>
        </form>

        {/* Footer Info */}
        <div className="conversation-layer-footer">
          {siteInfo?.contactInfo && (
            <div className="conversation-layer-contact-info">
              {/* Email */}
              {siteInfo.contactInfo.email && (
                <a
                  href={`mailto:${siteInfo.contactInfo.email}`}
                  className="conversation-layer-contact-item"
                >
                  <MailOutlined size={16} /> {siteInfo.contactInfo.email}
                </a>
              )}

              {/* Phone */}
              {siteInfo.contactInfo.phone && (
                <a
                  href={`tel:${siteInfo.contactInfo.phone}`}
                  className="conversation-layer-contact-item"
                >
                  <PhoneOutlined size={16} /> {siteInfo.contactInfo.phone}
                </a>
              )}

              {/* Address */}
              {siteInfo.contactInfo.address && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    siteInfo.contactInfo.address
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="conversation-layer-contact-item"
                >
                  <EnvironmentOutlined style={{ fontSize: 16 }} />{" "}
                  {siteInfo.contactInfo.address}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
