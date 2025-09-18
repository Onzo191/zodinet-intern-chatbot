import { ColorModeContext } from "@/contexts/color-mode";
import { formatDateLocal } from "@/lib/formatDate";
import {
    CalendarOutlined,
    GlobalOutlined,
    IdcardOutlined,
    TeamOutlined,
    UserOutlined
} from "@ant-design/icons";
import { useShow } from "@refinedev/core";
import { Drawer } from "antd";
import { useContext } from "react";
import { IOrganization } from "../../types";

interface OrganizationViewDrawerProps {
    selectedOrgId: string;
    open: boolean;
    onClose: () => void;
}

export function OrganizationViewDrawer({ selectedOrgId, open, onClose }: OrganizationViewDrawerProps) {
    const { mode } = useContext(ColorModeContext);
    const isDark = mode === 'dark';

    return (
        <Drawer
            title={
                <div className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    Organization Details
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
            {selectedOrgId && <OrganizationDetailsContent orgId={selectedOrgId} />}
        </Drawer>
    );
}

function OrganizationDetailsContent({ orgId }: { orgId: string }) {
    const { mode } = useContext(ColorModeContext);
    const isDark = mode === 'dark';

    const { query } = useShow<IOrganization>({
        resource: "organizations",
        id: orgId,
    });

    const { data, isLoading } = query;
    const organization = data?.data;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Loading...
                </div>
            </div>
        );
    }

    if (!organization) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Organization not found
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Basic Information */}
            <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-4">
                    <IdcardOutlined className={isDark ? 'text-green-400' : 'text-green-600'} />
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Basic Information</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Organization ID
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {organization.id}
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Name
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {organization.name}
                        </div>
                    </div>
                    <div className="md:col-span-2">
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Slug
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {organization.slug}
                        </div>
                    </div>
                </div>
            </div>

            {/* Statistics */}
            <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-4">
                    <TeamOutlined className={isDark ? 'text-purple-400' : 'text-purple-600'} />
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Statistics</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
                        <div className="flex items-center gap-3">
                            <div className={`p-3 rounded-full ${isDark ? 'bg-blue-900' : 'bg-blue-100'}`}>
                                <GlobalOutlined className={`text-xl ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                            </div>
                            <div>
                                <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    {organization.sites?.length || 0}
                                </div>
                                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                    Sites
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
                        <div className="flex items-center gap-3">
                            <div className={`p-3 rounded-full ${isDark ? 'bg-green-900' : 'bg-green-100'}`}>
                                <UserOutlined className={`text-xl ${isDark ? 'text-green-400' : 'text-green-600'}`} />
                            </div>
                            <div>
                                <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    {organization.users?.length || 0}
                                </div>
                                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                    Users
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Audit Information */}
            <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-4">
                    <CalendarOutlined className={isDark ? 'text-indigo-400' : 'text-indigo-600'} />
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Audit Information</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Created At
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {organization.createdAt ? formatDateLocal(organization.createdAt) : 'Not available'}
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            Updated At
                        </label>
                        <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                            {organization.updatedAt ? formatDateLocal(organization.updatedAt) : 'Not available'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
