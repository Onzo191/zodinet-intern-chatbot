import { Input, Select } from "antd";
import React, { useEffect, useState } from "react";

const { Option } = Select;

/**
 * Interface for the UrlInput component's props.
 */
interface UrlInputProps {
  value?: string;
  onChange?: (value: string) => void;
  defaultValue?: string;
  protocols?: string[];
  defaultProtocol?: string;
  disabled?: boolean;
  placeholder?: string;
}

/**
 * A scalable and reusable URL input component.
 * It allows selecting a protocol and entering the rest of the URL.
 */
const UrlInput: React.FC<UrlInputProps> = ({
  value,
  onChange,
  defaultValue = "",
  protocols = ["http://", "https://"],
  defaultProtocol = "https://",
  disabled = false,
  placeholder = "www.example.com",
}) => {
  // Internal state to manage the protocol and the rest of the URL separately.
  const [protocol, setProtocol] = useState(defaultProtocol);
  const [urlPath, setUrlPath] = useState("");

  // This effect synchronizes the internal state when the external 'value' prop changes.
  useEffect(() => {
    const initialValue = value || defaultValue;
    const foundProtocol = protocols.find(p => initialValue.startsWith(p));

    if (foundProtocol) {
      setProtocol(foundProtocol);
      setUrlPath(initialValue.substring(foundProtocol.length));
    } else {
      setProtocol(defaultProtocol);
      setUrlPath(initialValue);
    }
  }, [value, defaultValue, protocols, defaultProtocol]);

  // Triggers the onChange callback with the full URL.
  const triggerChange = (newProtocol: string, newUrlPath: string) => {
    if (onChange) {
      onChange(`${newProtocol}${newUrlPath}`);
    }
  };

  const handleProtocolChange = (newProtocol: string) => {
    if (disabled) return;
    setProtocol(newProtocol);
    triggerChange(newProtocol, urlPath);
  };

  const handleUrlPathChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    let newUrlPath = e.target.value;

    protocols.forEach(proto => {
      if (newUrlPath.startsWith(proto)) {
        newUrlPath = newUrlPath.slice(proto.length);
      }
    });

    setUrlPath(newUrlPath);
    triggerChange(protocol, newUrlPath);
  };

  const selectBefore = (
    <Select
      style={{ width: 100 }}
      value={protocol}
      onChange={handleProtocolChange}
      disabled={disabled}
      className="font-sans"
    >
      {protocols.map(p => (
        <Option key={p} value={p}>
          {p}
        </Option>
      ))}
    </Select>
  );

  return (
    <Input
      addonBefore={selectBefore}
      value={urlPath}
      onChange={handleUrlPathChange}
      placeholder={placeholder}
      disabled={disabled}
      size="large"
      className="rounded-md"
    />
  );
};
export default UrlInput;
