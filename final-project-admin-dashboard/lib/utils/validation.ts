// Validation utilities
import { UserRole } from "../../src/types";

// Email validation
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// URL validation
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Password strength validation
export const validatePasswordStrength = (
  password: string
): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }

  if (!/\d/.test(password)) {
    errors.push("Password must contain at least one number");
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push("Password must contain at least one special character");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Slug validation (for organization slugs)
export const isValidSlug = (slug: string): boolean => {
  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  return slugRegex.test(slug);
};

// Generate slug from name
export const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "") // Remove special characters
    .replace(/[\s_-]+/g, "-") // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, ""); // Remove leading/trailing hyphens
};

// Validate file type for document uploads
export const isValidDocumentType = (fileName: string): boolean => {
  const allowedExtensions = [
    ".pdf",
    ".docx",
    ".txt",
    ".md",
    ".html",
    ".csv",
    ".json",
  ];
  const extension = fileName.toLowerCase().substring(fileName.lastIndexOf("."));
  return allowedExtensions.includes(extension);
};

// Get file type from filename
export const getFileType = (fileName: string): string => {
  const extension = fileName
    .toLowerCase()
    .substring(fileName.lastIndexOf(".") + 1);
  return extension;
};

// Validate timezone
export const isValidTimezone = (timezone: string): boolean => {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
};

// Validate user role
export const isValidUserRole = (role: string): role is UserRole => {
  return Object.values(UserRole).includes(role as UserRole);
};

// Sanitize HTML content
export const sanitizeHtml = (html: string): string => {
  // Basic HTML sanitization - in production, use a proper library like DOMPurify
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+\s*=/gi, "");
};

// Validate phone number (basic)
export const isValidPhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

// Validate business hours format
export const isValidBusinessHours = (hours: string): boolean => {
  // Basic validation for formats like "Mon-Fri 9AM-5PM" or "24/7"
  if (hours.toLowerCase() === "24/7") return true;

  const businessHoursRegex =
    /^[A-Za-z\-,\s]+\s+\d{1,2}(AM|PM|am|pm)\-\d{1,2}(AM|PM|am|pm)$/;
  return businessHoursRegex.test(hours);
};

// Form field validation rules
export const getValidationRules = (fieldType: string) => {
  switch (fieldType) {
    case "email":
      return [
        { required: true, message: "Email is required" },
        { type: "email" as const, message: "Please enter a valid email" },
        { max: 255, message: "Email must be less than 255 characters" },
      ];

    case "url":
      return [
        { required: true, message: "URL is required" },
        { type: "url" as const, message: "Please enter a valid URL" },
        { max: 255, message: "URL must be less than 255 characters" },
      ];

    case "name":
      return [
        { required: true, message: "Name is required" },
        { min: 2, message: "Name must be at least 2 characters" },
        { max: 150, message: "Name must be less than 150 characters" },
      ];

    case "password":
      return [
        { required: true, message: "Password is required" },
        { min: 8, message: "Password must be at least 8 characters" },
        {
          validator: (_: any, value: string) => {
            if (!value) return Promise.resolve();
            const { isValid, errors } = validatePasswordStrength(value);
            return isValid
              ? Promise.resolve()
              : Promise.reject(new Error(errors[0]));
          },
        },
      ];

    case "slug":
      return [
        { required: true, message: "Slug is required" },
        { min: 3, message: "Slug must be at least 3 characters" },
        { max: 100, message: "Slug must be less than 100 characters" },
        {
          validator: (_: any, value: string) => {
            if (!value) return Promise.resolve();
            return isValidSlug(value)
              ? Promise.resolve()
              : Promise.reject(
                  new Error(
                    "Slug can only contain lowercase letters, numbers, and hyphens"
                  )
                );
          },
        },
      ];

    default:
      return [{ required: true, message: "This field is required" }];
  }
};
