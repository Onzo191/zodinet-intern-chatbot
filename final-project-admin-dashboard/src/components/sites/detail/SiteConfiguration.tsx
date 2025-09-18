"use client";
import { useRefineCan } from "@/hooks/use-refine-can";
import { Button, Card, message, Tabs, Typography } from "antd";
import { useEffect, useState } from "react";
import {
  BusinessHours,
  ContactInfo,
  SiteConfigurationProps,
  SiteFormData,
} from "../../../types";
import {
  AppearanceTab,
  GeneralTab,
} from "./configuration-tabs";

const { Text, Title } = Typography;

export function SiteConfiguration({
  site,
  siteForm,
  isUpdating,
  onSaveSiteConfig,
}: SiteConfigurationProps) {
  const [businessHours, setBusinessHours] = useState<BusinessHours | undefined>(
    site?.businessHours
  );
  const [contactInfo, setContactInfo] = useState<ContactInfo | undefined>(
    site?.contactInfo
  );
  const [currentTimezone, setCurrentTimezone] = useState<string>(
    site?.timezone || "UTC"
  );

  const { data: canEdit } = useRefineCan({
    resource: "sites",
    action: "edit",
  });

  useEffect(() => {
    setBusinessHours(site?.businessHours);
    setContactInfo(site?.contactInfo);
    if (site?.timezone) {
      setCurrentTimezone(site.timezone);
    }
  }, [site?.id, site?.businessHours, site?.contactInfo, site?.timezone]);

  const handleSiteConfigSave = (values: SiteFormData) => {
    const submitData: SiteFormData = {
      ...values,
      businessHours:
        businessHours && Object.keys(businessHours).length > 1
          ? businessHours
          : undefined,
      contactInfo:
        contactInfo && Object.keys(contactInfo).length > 0
          ? contactInfo
          : undefined,
    };
    onSaveSiteConfig(submitData);
  };

  const handleTimezoneChange = (newTimezone: string) => {
    setCurrentTimezone(newTimezone);

    const currentBusinessHours = siteForm.getFieldValue(
      "businessHours"
    ) as BusinessHours;
    if (currentBusinessHours) {
      siteForm.setFieldValue("businessHours", {
        ...currentBusinessHours,
        timezone: newTimezone,
      });
    }
  };

  const tabItems = [
    {
      key: "general",
      label: "General",
      children: (
        <GeneralTab
          site={site}
          form={siteForm}
          businessHours={businessHours}
          contactInfo={contactInfo}
          currentTimezone={currentTimezone}
          onBusinessHoursChange={setBusinessHours}
          onContactInfoChange={setContactInfo}
          onTimezoneChange={handleTimezoneChange}
          canEdit={canEdit?.can}
        />
      ),
    },
    {
      key: "appearance",
      label: "Appearance",
      children: <AppearanceTab />,
    },
  ];

  const handleSaveAll = () => {
    // Get current form values
    const siteValues = siteForm.getFieldsValue();

    const siteHasChanges =
      siteValues.name !== site.name ||
      siteValues.url !== site.url ||
      siteValues.timezone !== site.timezone ||
      siteValues.description !== site.description ||
      siteValues.chatbotInstructions !== site.chatbotInstructions ||
      JSON.stringify(businessHours) !== JSON.stringify(site.businessHours) ||
      JSON.stringify(contactInfo) !== JSON.stringify(site.contactInfo);


    // Only call handlers if there are actual changes
    if (siteHasChanges) {
      handleSiteConfigSave(siteValues);
    }
    // If no changes at all, show a message
    if (!siteHasChanges) {
      message.info("No changes to save");
    }
  };

  return (
    <Card
      title={
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Site Configuration
          </Title>
          <Text type="secondary">
            Configure how the chatbot appears and behaves on your website
          </Text>
        </div>
      }
      extra={
        <Button type="primary" loading={isUpdating} onClick={handleSaveAll}>
          Save Changes
        </Button>
      }
    >
      <Tabs items={tabItems} defaultActiveKey="general" type="line" />
    </Card>
  );
}
