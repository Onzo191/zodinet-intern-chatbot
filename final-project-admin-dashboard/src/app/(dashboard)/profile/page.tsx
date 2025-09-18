"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import { useDataProvider } from "@/providers";
import { IUpdateUserDTO, IUserDTO } from "@/types";
import {
  CameraOutlined,
  CheckCircleOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  LoadingOutlined,
  LockOutlined,
  SaveOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useSession } from "next-auth/react";
import { ChangeEvent, useContext, useEffect, useState } from "react";

export default function ProfilePage() {
  const { data: session } = useSession();
  const dataProvider = useDataProvider();
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";

  const [user, setUser] = useState<IUserDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [formData, setFormData] = useState<Partial<IUpdateUserDTO>>({});
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [showPasswordField, setShowPasswordField] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState("");
  const fetchProfile = async () => {
    try {
      const response = await dataProvider.custom<{ data: IUserDTO }>({
        url: "users/me",
        method: "get",
      });

      const userData = response.data.data;
      setUser(userData);

      const { name, bio } = userData;
      setFormData({ name, bio });
      setAvatarPreview(userData.avatar || null);
    } catch (err) {
      console.error("Failed to fetch profile:", err);
      setErrors({ general: "Failed to load profile." });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (!session?.user?.id) return;

    // const fetchProfile = async () => {
    //   try {
    //     const response = await dataProvider.custom<{ data: IUserDTO }>({
    //       url: "users/me",
    //       method: "get",
    //     });

    //     const userData = response.data.data;
    //     setUser(userData);

    //     const { name, bio } = userData;
    //     setFormData({ name, bio });
    //     setAvatarPreview(userData.avatar || null);
    //   } catch (err) {
    //     console.error("Failed to fetch profile:", err);
    //     setErrors({ general: "Failed to load profile." });
    //   } finally {
    //     setLoading(false);
    //   }
    // };

    fetchProfile();
  }, [session?.user?.id]);

  const handleChange = (key: keyof IUpdateUserDTO, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: "" }));
  };

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleUpdate = async () => {
    if (!user?.id) return;
    setUpdating(true);
    setErrors({});
    setSuccessMsg("");

    try {
      let updatedUser: IUserDTO = user;

      if (avatarFile) {
        const form = new FormData();
        form.append("avatar", avatarFile);
        const updatedAvatar = await dataProvider.custom<{ data: IUserDTO }>({
          url: "users/me/avatar",
          method: "patch",
          payload: form,
          headers: { "Content-Type": "multipart/form-data" },
        });
        updatedUser = updatedAvatar.data.data;
        setAvatarFile(null);
      }

      const payload: Partial<IUpdateUserDTO> = { ...formData };

      if (payload.password) {
        if (!payload.oldPassword) {
          setErrors({ oldPassword: "Old password is required" });
          setUpdating(false);
          return;
        }
        if (payload.password !== confirmPassword) {
          setErrors({ confirmPassword: "Passwords do not match" });
          setUpdating(false);
          return;
        }
      }

      Object.keys(payload).forEach(
        key =>
          (payload[key as keyof IUpdateUserDTO] === undefined ||
            payload[key as keyof IUpdateUserDTO] === null ||
            payload[key as keyof IUpdateUserDTO] === "") &&
          delete payload[key as keyof IUpdateUserDTO]
      );

      if (Object.keys(payload).length > 0) {
        const updatedUserResponse = await dataProvider.custom<{
          data: IUserDTO;
        }>({
          url: "users/me",
          method: "patch",
          payload,
        });
        updatedUser = updatedUserResponse.data.data;
      }

      // setUser(updatedUser);
      // const { name, bio } = updatedUser;
      // setFormData({ name, bio });
      // setAvatarPreview(updatedUser.avatar || null);
      // setConfirmPassword("");
      // setSuccessMsg("Profile updated successfully");

      await fetchProfile();
      setConfirmPassword("");
      setSuccessMsg("Profile updated successfully");
    } catch (err) {
      console.error("Failed to update profile:", err);
      setErrors({ general: "Failed to update profile. Please try again." });
    } finally {
      setUpdating(false);
    }
  };

  if (loading)
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          isDark ? "bg-gray-900" : "bg-gray-50"
        }`}
      >
        <div className="flex flex-col items-center space-y-4">
          <div className="relative">
            <div
              className={`w-16 h-16 border-4 border-t-transparent rounded-full animate-spin ${
                isDark ? "border-blue-400" : "border-blue-600"
              }`}
            ></div>
            <LoadingOutlined
              className={`absolute inset-0 m-auto text-2xl ${
                isDark ? "text-blue-400" : "text-blue-600"
              }`}
              style={{
                color: isDark ? "#60a5fa !important" : "#2563eb !important",
              }}
            />
          </div>
          <p
            className={`text-lg font-medium ${
              isDark ? "text-gray-300" : "text-gray-600"
            }`}
            style={{
              color: isDark ? "#d1d5db !important" : "#4b5563 !important",
            }}
          >
            Loading your profile...
          </p>
        </div>
      </div>
    );

  return (
    <>
      {isDark && (
        <style jsx>{`
          input::placeholder,
          textarea::placeholder {
            color: #9ca3af !important;
          }
        `}</style>
      )}
      <div
        className={`min-h-screen transition-all duration-300 ${
          isDark ? "!bg-gray-900" : "bg-gray-50"
        }`}
        style={{
          backgroundColor: isDark ? "#111827 !important" : "#f9fafb !important",
          minHeight: "100vh",
        }}
      >
        {/* Header Section */}
        <div
          className={`relative overflow-hidden ${
            isDark
              ? "bg-gradient-to-br from-gray-800 via-gray-900 to-black"
              : "bg-gradient-to-br from-blue-50 via-white to-purple-50"
          }`}
          style={{
            background: isDark
              ? "linear-gradient(to bottom right, #1f2937, #111827, #000000) !important"
              : "linear-gradient(to bottom right, #eff6ff, #ffffff, #faf5ff) !important",
          }}
        >
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <UserOutlined
                  className={`text-3xl ${
                    isDark ? "text-blue-400" : "text-blue-600"
                  }`}
                  style={{
                    color: isDark ? "#60a5fa !important" : "#2563eb !important",
                  }}
                />
                <h1
                  className={`text-4xl font-bold tracking-tight ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                  style={{
                    color: isDark ? "#ffffff !important" : "#111827 !important",
                  }}
                >
                  My Profile
                </h1>
              </div>
              <p
                className={`text-lg max-w-2xl mx-auto ${
                  isDark ? "text-gray-300" : "text-gray-600"
                }`}
                style={{
                  color: isDark ? "#d1d5db !important" : "#4b5563 !important",
                }}
              >
                Manage your account settings and personal information
              </p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="relative -mt-8 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div
            className={`rounded-2xl shadow-xl border transition-colors duration-300 ${
              isDark
                ? "!bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
            style={{
              backgroundColor: isDark
                ? "#1f2937 !important"
                : "#ffffff !important",
              borderColor: isDark ? "#374151 !important" : "#e5e7eb !important",
            }}
          >
            {/* Alert Messages */}
            {(errors.general || successMsg) && (
              <div
                className={`p-6 border-b ${
                  isDark ? "border-gray-700" : "border-gray-200"
                }`}
                style={{
                  borderBottomColor: isDark
                    ? "#374151 !important"
                    : "#e5e7eb !important",
                }}
              >
                {errors.general && (
                  <div
                    className={`flex items-center space-x-3 p-4 border rounded-xl ${
                      isDark
                        ? "bg-red-900/20 border-red-800"
                        : "bg-red-50 border-red-200"
                    }`}
                    style={{
                      backgroundColor: isDark
                        ? "rgba(127, 29, 29, 0.2) !important"
                        : "#fef2f2 !important",
                      borderColor: isDark
                        ? "#991b1b !important"
                        : "#fecaca !important",
                    }}
                  >
                    <ExclamationCircleOutlined
                      className={`text-lg ${
                        isDark ? "text-red-400" : "text-red-600"
                      }`}
                      style={{
                        color: isDark
                          ? "#f87171 !important"
                          : "#dc2626 !important",
                      }}
                    />
                    <p
                      className={`font-medium ${
                        isDark ? "text-red-200" : "text-red-800"
                      }`}
                      style={{
                        color: isDark
                          ? "#fecaca !important"
                          : "#991b1b !important",
                      }}
                    >
                      {errors.general}
                    </p>
                  </div>
                )}
                {successMsg && (
                  <div
                    className={`flex items-center space-x-3 p-4 border rounded-xl ${
                      isDark
                        ? "bg-green-900/20 border-green-800"
                        : "bg-green-50 border-green-200"
                    }`}
                    style={{
                      backgroundColor: isDark
                        ? "rgba(20, 83, 45, 0.2) !important"
                        : "#f0fdf4 !important",
                      borderColor: isDark
                        ? "#166534 !important"
                        : "#bbf7d0 !important",
                    }}
                  >
                    <CheckCircleOutlined
                      className={`text-lg ${
                        isDark ? "text-green-400" : "text-green-600"
                      }`}
                      style={{
                        color: isDark
                          ? "#4ade80 !important"
                          : "#16a34a !important",
                      }}
                    />
                    <p
                      className={`font-medium ${
                        isDark ? "text-green-200" : "text-green-800"
                      }`}
                      style={{
                        color: isDark
                          ? "#bbf7d0 !important"
                          : "#166534 !important",
                      }}
                    >
                      {successMsg}
                    </p>
                  </div>
                )}
              </div>
            )}{" "}
            <div
              className="p-8"
              style={{
                backgroundColor: isDark
                  ? "#1f2937 !important"
                  : "#ffffff !important",
              }}
            >
              {/* Avatar Section */}
              <div className="flex flex-col items-center mb-10">
                <div className="relative group">
                  <div className="relative">
                    <img
                      src={avatarPreview || "img/default-avatar.jpg"}
                      alt="Profile Avatar"
                      className={`w-32 h-32 rounded-full object-cover border-4 shadow-lg group-hover:scale-105 transition-all duration-300 ${
                        isDark ? "border-gray-700" : "border-white"
                      }`}
                      style={{
                        borderColor: isDark
                          ? "#374151 !important"
                          : "#ffffff !important",
                      }}
                    />
                    <div className="absolute inset-0 rounded-full bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <CameraOutlined className="text-white text-2xl" />
                    </div>
                  </div>
                  <label className="absolute -bottom-2 -right-2 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full cursor-pointer shadow-lg transition-all duration-200 hover:scale-110">
                    <CameraOutlined className="text-sm" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>
                </div>
                <h2
                  className={`mt-4 text-2xl font-bold ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                  style={{
                    color: isDark ? "#ffffff !important" : "#111827 !important",
                  }}
                >
                  {user?.name || "User"}
                </h2>
                <p
                  className={`text-sm ${
                    isDark ? "text-gray-400" : "text-gray-500"
                  }`}
                  style={{
                    color: isDark ? "#9ca3af !important" : "#6b7280 !important",
                  }}
                >
                  {user?.email}
                </p>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Personal Information */}
                <div className="space-y-6">
                  <div className="flex items-center space-x-2 mb-6">
                    <EditOutlined
                      className={`text-xl ${
                        isDark ? "text-blue-400" : "text-blue-600"
                      }`}
                      style={{
                        color: isDark
                          ? "#60a5fa !important"
                          : "#2563eb !important",
                      }}
                    />
                    <h3
                      className={`text-lg font-semibold ${
                        isDark ? "text-white" : "text-gray-900"
                      }`}
                      style={{
                        color: isDark
                          ? "#ffffff !important"
                          : "#111827 !important",
                      }}
                    >
                      Personal Information
                    </h3>
                  </div>

                  {/* Name Field */}
                  <div className="space-y-2">
                    <label
                      className={`block text-sm font-medium ${
                        isDark ? "text-gray-300" : "text-gray-700"
                      }`}
                      style={{
                        color: isDark
                          ? "#d1d5db !important"
                          : "#374151 !important",
                      }}
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={formData.name || ""}
                        onChange={e => handleChange("name", e.target.value)}
                        className={`w-full px-4 py-3 rounded-xl border-2 focus:ring-4 focus:outline-none transition-all duration-200 ${
                          isDark
                            ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                            : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                        }`}
                        style={{
                          backgroundColor: isDark
                            ? "#374151 !important"
                            : "#ffffff !important",
                          borderColor: isDark
                            ? "#4b5563 !important"
                            : "#d1d5db !important",
                          color: isDark
                            ? "#ffffff !important"
                            : "#111827 !important",
                        }}
                        placeholder="Enter your full name"
                      />
                    </div>
                  </div>

                  {/* Bio Field */}
                  <div className="space-y-2">
                    <label
                      className={`block text-sm font-medium ${
                        isDark ? "text-gray-300" : "text-gray-700"
                      }`}
                      style={{
                        color: isDark
                          ? "#d1d5db !important"
                          : "#374151 !important",
                      }}
                    >
                      Bio
                    </label>
                    <div className="relative">
                      <textarea
                        value={formData.bio || ""}
                        onChange={e => handleChange("bio", e.target.value)}
                        rows={4}
                        className={`w-full px-4 py-3 rounded-xl border-2 focus:ring-4 focus:outline-none transition-all duration-200 resize-none ${
                          isDark
                            ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                            : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                        }`}
                        style={{
                          backgroundColor: isDark
                            ? "#374151 !important"
                            : "#ffffff !important",
                          borderColor: isDark
                            ? "#4b5563 !important"
                            : "#d1d5db !important",
                          color: isDark
                            ? "#ffffff !important"
                            : "#111827 !important",
                        }}
                        placeholder="Tell us about yourself..."
                      />
                    </div>
                  </div>
                </div>

                {/* Security Settings */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-2">
                      <LockOutlined
                        className={`text-xl ${
                          isDark ? "text-blue-400" : "text-blue-600"
                        }`}
                        style={{
                          color: isDark
                            ? "#60a5fa !important"
                            : "#2563eb !important",
                        }}
                      />
                      <h3
                        className={`text-lg font-semibold ${
                          isDark ? "text-white" : "text-gray-900"
                        }`}
                        style={{
                          color: isDark
                            ? "#ffffff !important"
                            : "#111827 !important",
                        }}
                      >
                        Security Settings
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPasswordField(prev => !prev)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95 ${
                        showPasswordField
                          ? "bg-red-100 text-red-700 hover:bg-red-200"
                          : "bg-blue-100 !text-blue-700 hover:bg-blue-200"
                      }`}
                      style={{
                        backgroundColor: showPasswordField
                          ? isDark
                            ? "rgba(220, 38, 38, 0.15) !important"
                            : "#fee2e2 !important"
                          : isDark
                          ? "rgba(59, 130, 246, 0.15) !important"
                          : "#dbeafe !important",
                        color: showPasswordField
                          ? isDark
                            ? "#f87171 !important"
                            : "#b91c1c !important"
                          : isDark
                          ? "#000000 !important"
                          : "#1d4ed8 !important",
                        border: isDark
                          ? showPasswordField
                            ? "1px solid rgba(220, 38, 38, 0.3)"
                            : "1px solid rgba(59, 130, 246, 0.3)"
                          : "none",
                      }}
                      onMouseEnter={e => {
                        if (isDark) {
                          e.currentTarget.style.backgroundColor =
                            showPasswordField
                              ? "rgba(220, 38, 38, 0.25) !important"
                              : "rgba(59, 130, 246, 0.25) !important";
                        }
                      }}
                      onMouseLeave={e => {
                        if (isDark) {
                          e.currentTarget.style.backgroundColor =
                            showPasswordField
                              ? "rgba(220, 38, 38, 0.15) !important"
                              : "rgba(59, 130, 246, 0.15) !important";
                        }
                      }}
                    >
                      {showPasswordField ? "Cancel" : "Change Password"}
                    </button>
                  </div>

                  {showPasswordField && (
                    <div
                      className={`space-y-4 p-6 rounded-xl border ${
                        isDark
                          ? "bg-gray-700/50 border-gray-600"
                          : "bg-gray-50 border-gray-200"
                      }`}
                      style={{
                        backgroundColor: isDark
                          ? "rgba(55, 65, 81, 0.5) !important"
                          : "#f9fafb !important",
                        borderColor: isDark
                          ? "#4b5563 !important"
                          : "#e5e7eb !important",
                      }}
                    >
                      {/* Old Password */}
                      <div className="space-y-2">
                        <label
                          className={`block text-sm font-medium ${
                            isDark ? "text-gray-300" : "text-gray-700"
                          }`}
                          style={{
                            color: isDark
                              ? "#d1d5db !important"
                              : "#374151 !important",
                          }}
                        >
                          Current Password
                        </label>
                        <input
                          type="password"
                          value={formData.oldPassword || ""}
                          onChange={e =>
                            handleChange("oldPassword", e.target.value)
                          }
                          className={`w-full px-4 py-3 rounded-lg border-2 focus:ring-4 focus:outline-none transition-all duration-200 ${
                            isDark
                              ? "bg-gray-600 border-gray-500 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                              : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                          }`}
                          style={{
                            backgroundColor: isDark
                              ? "#4b5563 !important"
                              : "#ffffff !important",
                            borderColor: isDark
                              ? "#6b7280 !important"
                              : "#d1d5db !important",
                            color: isDark
                              ? "#ffffff !important"
                              : "#111827 !important",
                          }}
                          placeholder="Enter current password"
                        />
                        {errors.oldPassword && (
                          <p className="text-sm text-red-500 mt-1">
                            {errors.oldPassword}
                          </p>
                        )}
                      </div>

                      {/* New Password */}
                      <div className="space-y-2">
                        <label
                          className={`block text-sm font-medium ${
                            isDark ? "text-gray-300" : "text-gray-700"
                          }`}
                          style={{
                            color: isDark
                              ? "#d1d5db !important"
                              : "#374151 !important",
                          }}
                        >
                          New Password
                        </label>
                        <input
                          type="password"
                          value={formData.password || ""}
                          onChange={e =>
                            handleChange("password", e.target.value)
                          }
                          className={`w-full px-4 py-3 rounded-lg border-2 focus:ring-4 focus:outline-none transition-all duration-200 ${
                            isDark
                              ? "bg-gray-600 border-gray-500 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                              : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                          }`}
                          style={{
                            backgroundColor: isDark
                              ? "#4b5563 !important"
                              : "#ffffff !important",
                            borderColor: isDark
                              ? "#6b7280 !important"
                              : "#d1d5db !important",
                            color: isDark
                              ? "#ffffff !important"
                              : "#111827 !important",
                          }}
                          placeholder="Enter new password"
                        />
                      </div>

                      {/* Confirm Password */}
                      <div className="space-y-2">
                        <label
                          className={`block text-sm font-medium ${
                            isDark ? "text-gray-300" : "text-gray-700"
                          }`}
                          style={{
                            color: isDark
                              ? "#d1d5db !important"
                              : "#374151 !important",
                          }}
                        >
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={e => setConfirmPassword(e.target.value)}
                          className={`w-full px-4 py-3 rounded-lg border-2 focus:ring-4 focus:outline-none transition-all duration-200 ${
                            isDark
                              ? "bg-gray-600 border-gray-500 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                              : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                          }`}
                          style={{
                            backgroundColor: isDark
                              ? "#4b5563 !important"
                              : "#ffffff !important",
                            borderColor: isDark
                              ? "#6b7280 !important"
                              : "#d1d5db !important",
                            color: isDark
                              ? "#ffffff !important"
                              : "#111827 !important",
                          }}
                          placeholder="Confirm new password"
                        />
                        {errors.confirmPassword && (
                          <p className="text-sm text-red-500 mt-1">
                            {errors.confirmPassword}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {!showPasswordField && (
                    <div
                      className={`p-6 border-2 border-dashed rounded-xl text-center ${
                        isDark
                          ? "border-gray-600 bg-gray-700/30"
                          : "border-gray-300 bg-gray-50"
                      }`}
                      style={{
                        backgroundColor: isDark
                          ? "rgba(55, 65, 81, 0.3) !important"
                          : "#f9fafb !important",
                        borderColor: isDark
                          ? "#4b5563 !important"
                          : "#d1d5db !important",
                      }}
                    >
                      <LockOutlined
                        className={`text-3xl mb-3 ${
                          isDark ? "text-gray-500" : "text-gray-400"
                        }`}
                        style={{
                          color: isDark
                            ? "#6b7280 !important"
                            : "#9ca3af !important",
                        }}
                      />
                      <p
                        className={`text-sm ${
                          isDark ? "text-gray-400" : "text-gray-500"
                        }`}
                        style={{
                          color: isDark
                            ? "#9ca3af !important"
                            : "#6b7280 !important",
                        }}
                      >
                        Your password is secure. Click "Change Password" to
                        update it.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-center mt-10">
                <button
                  onClick={handleUpdate}
                  disabled={updating}
                  className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${
                    isDark
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-blue-500/25"
                      : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-blue-500/25"
                  }`}
                >
                  {updating ? (
                    <span className="flex items-center space-x-3">
                      <LoadingOutlined className="text-xl animate-spin" />
                      <span>Updating Profile...</span>
                    </span>
                  ) : (
                    <span className="flex items-center space-x-3">
                      <SaveOutlined className="text-xl" />
                      <span>Save Changes</span>
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
