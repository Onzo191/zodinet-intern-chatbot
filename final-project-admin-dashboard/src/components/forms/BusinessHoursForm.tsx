import { Card, Col, Form, Row, Select, TimePicker, Typography } from "antd";
import dayjs from "dayjs";
import { BusinessHours, TIMEZONE_OPTIONS } from "../../types";

const { Text } = Typography;

interface BusinessHoursFormProps {
  value?: BusinessHours;
  onChange?: (value: BusinessHours) => void;
  hideTimezone?: boolean;
  timezone?: string;
}

const days = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
] as const;

export function BusinessHoursForm({
  value,
  onChange,
  hideTimezone = false,
  timezone,
}: BusinessHoursFormProps) {
  const handleDayChange = (
    day: keyof Omit<BusinessHours, "timezone">,
    field: "open" | "close",
    time: string | null
  ) => {
    if (!onChange) return;

    const newValue = { ...value } as BusinessHours;

    if (time) {
      if (!newValue[day]) {
        newValue[day] = { open: "09:00", close: "17:00" };
      }
      (newValue[day] as { open: string; close: string })[field] = time;

      // Auto-set close time if only open time is set
      if (
        field === "open" &&
        newValue[day] &&
        !(newValue[day] as { open: string; close: string }).close
      ) {
        const openHour = parseInt(time.split(":")[0]);
        const defaultCloseHour = openHour + 8; // 8-hour workday default
        const closeTime =
          defaultCloseHour > 23
            ? "23:59"
            : `${defaultCloseHour.toString().padStart(2, "0")}:00`;
        (newValue[day] as { open: string; close: string }).close = closeTime;
      }
    } else {
      if (field === "open") {
        // If clearing open time, remove the entire day
        delete newValue[day];
      } else {
        // If clearing close time, keep open time but set a default close
        if (newValue[day]) {
          (newValue[day] as { open: string; close: string }).close = "17:00";
        }
      }
    }

    // Use external timezone if provided, otherwise use existing or default
    newValue.timezone = timezone || value?.timezone || "UTC";

    onChange(newValue);
  };

  const handleTimezoneChange = (newTimezone: string) => {
    if (!onChange) return;
    onChange({ ...value, timezone: newTimezone });
  };

  const isValidBusinessHours = (
    openTime: string,
    closeTime: string
  ): boolean => {
    const open = dayjs(openTime, "HH:mm");
    const close = dayjs(closeTime, "HH:mm");
    return close.isAfter(open);
  };

  return (
    <Card title="Business Hours" size="small">
      {!hideTimezone && (
        <Form.Item label="Timezone" style={{ marginBottom: "16px" }}>
          <Select
            value={value?.timezone || timezone}
            onChange={handleTimezoneChange}
            placeholder="Select timezone"
            showSearch
            disabled={!!timezone} // Disable if timezone is controlled externally
          >
            {TIMEZONE_OPTIONS.map(option => (
              <Select.Option key={option.value} value={option.value}>
                {option.label}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
      )}

      {days.map(({ key, label }) => {
        const dayHours = value?.[key];
        const hasInvalidHours =
          dayHours &&
          dayHours.open &&
          dayHours.close &&
          !isValidBusinessHours(dayHours.open, dayHours.close);

        return (
          <Row key={key} gutter={16} style={{ marginBottom: "8px" }}>
            <Col span={6}>
              <Text strong>{label}</Text>
            </Col>
            <Col span={8}>
              <TimePicker
                value={dayHours?.open ? dayjs(dayHours.open, "HH:mm") : null}
                onChange={time =>
                  handleDayChange(key, "open", time?.format("HH:mm") || null)
                }
                format="HH:mm"
                placeholder="Open time"
                size="small"
                style={{ width: "100%" }}
                status={hasInvalidHours ? "error" : undefined}
              />
            </Col>
            <Col span={8}>
              <TimePicker
                value={dayHours?.close ? dayjs(dayHours.close, "HH:mm") : null}
                onChange={time =>
                  handleDayChange(key, "close", time?.format("HH:mm") || null)
                }
                format="HH:mm"
                placeholder="Close time"
                size="small"
                style={{ width: "100%" }}
                disabled={!dayHours?.open}
                status={hasInvalidHours ? "error" : undefined}
              />
            </Col>
            <Col span={2}>
              <Text
                type={
                  hasInvalidHours
                    ? "danger"
                    : dayHours
                    ? "success"
                    : "secondary"
                }
                style={{ fontSize: "12px" }}
              >
                {hasInvalidHours ? "⚠️" : dayHours ? "✓" : "—"}
              </Text>
            </Col>
          </Row>
        );
      })}
    </Card>
  );
}
