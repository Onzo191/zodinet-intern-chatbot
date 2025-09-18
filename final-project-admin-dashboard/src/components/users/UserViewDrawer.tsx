import { ColorModeContext } from "@/contexts/color-mode";
import { formatDateLocal } from "@/lib/formatDate";
import {
    CalendarOutlined,
    CoffeeOutlined,
    IdcardOutlined,
    SafetyOutlined,
    TeamOutlined,
    UserOutlined
} from "@ant-design/icons";
import { useShow } from "@refinedev/core";
import { Drawer, Tag } from "antd";
import { useContext } from "react";
import { getUserRoleColor, getUserRoleLabel } from "../../../lib/utils/status";
import { IUser } from "../../types";

interface UserViewDrawerProps {
    selectedUserId: string;
    open: boolean;
    onClose: () => void;
}

export function UserViewDrawer({ selectedUserId, open, onClose }: UserViewDrawerProps) {
    const { mode } = useContext(ColorModeContext);
    const isDark = mode === 'dark';

    return (
        <Drawer
            title={
                <div className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    User Details
                </div>
            }
            open={open}
            onClose={onClose}
            width={720}
            className={isDark ? 'dark-drawer' : ''}
            style={{
                background: isDark ? '#1f2937' : '#ffffff'
            }}
        >
            {selectedUserId && <UserDetailsContent userId={selectedUserId} />}
        </Drawer>
    );
}

function UserDetailsContent({ userId }: { userId: string }) {
    const { mode } = useContext(ColorModeContext);
    const isDark = mode === 'dark';

    const { query } = useShow<IUser>({
        resource: "users",
        id: userId,
    });

    const { data, isLoading } = query;
    const user = data?.data;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Loading...
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    User not found
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Avatar & Basic Info */}
            {user.avatar && (
                <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <div className="flex items-center gap-2 mb-4">
                        <UserOutlined className={isDark ? 'text-blue-400' : 'text-blue-600'} />
                        <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Profile</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <img
                            src={user.avatar}
                            alt="Avatar"
                            className="w-16 h-16 rounded-full border-2 border-gray-300 object-cover"
                        />
                        <div>
                            <h3 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                {user.name}
                            </h3>
                            <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                {user.email}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Basic Information */}
            <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-4">
                    <IdcardOutlined className={isDark ? 'text-green-400' : 'text-green-600'} />
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Basic Information</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            User ID
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {user.id}
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Name
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {user.name}
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Email
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {user.email}
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Role
                        </label>
                        <div className="p-3">
                            <Tag color={getUserRoleColor(user.role)} className="text-sm font-medium">
                                {getUserRoleLabel(user.role)}
                            </Tag>
                        </div>
                    </div>
                    {user.bio && (
                        <div className="md:col-span-2">
                            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                Bio
                            </label>
                            <div className={`p-3 rounded border min-h-[80px] ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                                {user.bio}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Organization */}
            <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-4">
                    <TeamOutlined className={isDark ? 'text-purple-400' : 'text-purple-600'} />
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Organization</span>
                </div>
                <div>
                    <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        Organization
                    </label>
                    <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                        {user.organization ? user.organization.name : 'No organization assigned'}
                    </div>
                </div>
            </div>

            {/* Status & Security */}
            <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-4">
                    <SafetyOutlined className={isDark ? 'text-red-400' : 'text-red-600'} />
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Status & Security</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            On Break
                        </label>
                        <div className="p-3">
                            <Tag
                                color={user.isOnBreak ? 'orange' : 'green'}
                                icon={user.isOnBreak ? <CoffeeOutlined /> : undefined}
                                className="text-sm font-medium"
                            >
                                {user.isOnBreak ? 'Yes' : 'No'}
                            </Tag>
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            2FA Enabled
                        </label>
                        <div className="p-3">
                            <Tag
                                color={user.twoFactorEnabled ? 'green' : 'default'}
                                className="text-sm font-medium"
                            >
                                {user.twoFactorEnabled ? 'Enabled' : 'Disabled'}
                            </Tag>
                        </div>
                    </div>
                </div>
            </div>

            {/* Audit Information */}
            <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-4">
                    <CalendarOutlined className={isDark ? 'text-indigo-400' : 'text-indigo-600'} />
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Account Information</span>
                </div>
                <div>
                    <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        Created At
                    </label>
                    <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                        {user.createdAt ? formatDateLocal(user.createdAt) : 'Not available'}
                    </div>
                </div>
            </div>
        </div>
    );
}
