"use client";

import { useDataProvider } from "@/providers";
import { useUpdate } from "@refinedev/core";
import { Col, Form, Input, message, Row, Select, Switch } from "antd";
import { useEffect, useState } from "react";
import { GeneralTabProps, TIMEZONE_OPTIONS } from "../../../../types";
import { BusinessHoursForm } from "../../../forms/BusinessHoursForm";
import { ContactInfoForm } from "../../../forms/ContactInfoForm";

const { TextArea } = Input;

export function GeneralTab({
  site,
  form,
  businessHours,
  contactInfo,
  currentTimezone,
  onBusinessHoursChange,
  onContactInfoChange,
  onTimezoneChange,
  canEdit,
}: GeneralTabProps) {
  const dataProvider = useDataProvider();
  const [enableChecked, setEnableChecked] = useState(site.enable);
  const [loadingEnable, setLoadingEnable] = useState(false);

  useEffect(() => {
    setEnableChecked(site.enable);
  }, [site.enable]);

  const { mutate: updateSite } = useUpdate({
    resource: "sites",
  });

  const handleEnableChange = async (checked: boolean) => {
    if (!canEdit || loadingEnable) return;

    setLoadingEnable(true);

    try {
      await dataProvider.custom({
        method: "patch",
        url: `sites/enable/${site.id}`,
        payload: { enable: checked },
      });

      setEnableChecked(checked);
      form.setFieldsValue({ enable: checked });
      message.success("Site updated successfully!");
    } catch (error: any) {
      console.error("Failed to update enable:", error);

      if (error?.response?.data?.message) {
        message.error(error.response.data.message);
      } else {
        message.error("Failed to update site enable status.");
      }
    } finally {
      setLoadingEnable(false);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={site}
      key={site?.id}
      disabled={!canEdit}
    >
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Site Name"
            name="name"
            rules={[{ required: true, message: "Site name is required" }]}
          >
            <Input placeholder="Enter site name" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Site URL"
            name="url"
            rules={[
              { required: true, message: "Site URL is required" },
              { type: "url", message: "Please enter a valid URL" },
            ]}
          >
            <Input placeholder="https://example.com" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Timezone"
            name="timezone"
            rules={[{ required: true, message: "Please select a timezone" }]}
          >
            <Select
              placeholder="Select timezone"
              onChange={onTimezoneChange}
              value={currentTimezone}
            >
              {TIMEZONE_OPTIONS.map(tz => (
                <Select.Option key={tz.value} value={tz.value}>
                  {tz.label}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item label="Enable Chatbot">
            <Switch
              disabled={!canEdit || loadingEnable}
              checked={enableChecked}
              onChange={handleEnableChange}
              loading={loadingEnable}
            />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item label="Description" name="description">
        <TextArea rows={3} placeholder="Brief description of your site" />
      </Form.Item>
      <Form.Item label="Chatbot Instructions" name="chatbotInstructions">
        <TextArea rows={3} placeholder="Instructions for the chatbot" />
      </Form.Item>

      <BusinessHoursForm
        value={businessHours}
        onChange={onBusinessHoursChange}
        hideTimezone={true}
        timezone={currentTimezone}
      />

      <ContactInfoForm value={contactInfo} onChange={onContactInfoChange} />
    </Form>
  );
}
