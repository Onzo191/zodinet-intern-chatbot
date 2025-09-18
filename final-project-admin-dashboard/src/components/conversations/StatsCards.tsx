import { ColorModeContext } from "@/contexts/color-mode";
import {
    CheckCircleOutlined,
    CloseCircleOutlined,
    InboxOutlined,
    MessageOutlined,
    RobotOutlined,
    UserOutlined
} from "@ant-design/icons";
import { useContext } from "react";

interface StatsCardsProps {
    stats: {
        total: number;
        active: number;
        unassigned: number;
        botHandled: number;
        agentAssigned: number;
        closedByAgent: number;
        closedByVisitor: number;
        archived: number;
    };
}

export function StatsCards({ stats }: StatsCardsProps) {
    const { mode } = useContext(ColorModeContext);
    const isDark = mode === 'dark';

    const cards = [
        {
            title: "Total Conversations",
            value: stats.total,
            icon: <MessageOutlined className="text-blue-500" />,
            bgColor: isDark ? "bg-blue-900/20" : "bg-blue-50",
            borderColor: "border-blue-200",
        },
        {
            title: "Active Chats",
            value: stats.active,
            icon: <UserOutlined className="text-green-500" />,
            bgColor: isDark ? "bg-green-900/20" : "bg-green-50",
            borderColor: "border-green-200",
        },
        {
            title: "Waiting for Agent",
            value: stats.unassigned,
            icon: <InboxOutlined className="text-yellow-500" />,
            bgColor: isDark ? "bg-yellow-900/20" : "bg-yellow-50",
            borderColor: "border-yellow-200",
        },
        {
            title: "Bot Handled",
            value: stats.botHandled,
            icon: <RobotOutlined className="text-purple-500" />,
            bgColor: isDark ? "bg-purple-900/20" : "bg-purple-50",
            borderColor: "border-purple-200",
        },
        {
            title: "Agent Assigned",
            value: stats.agentAssigned,
            icon: <CheckCircleOutlined className="text-indigo-500" />,
            bgColor: isDark ? "bg-indigo-900/20" : "bg-indigo-50",
            borderColor: "border-indigo-200",
        },
        {
            title: "Closed Chats",
            value: stats.closedByAgent + stats.closedByVisitor,
            icon: <CloseCircleOutlined className="text-gray-500" />,
            bgColor: isDark ? "bg-gray-800/20" : "bg-gray-50",
            borderColor: "border-gray-200",
        },
    ];

    return (
        <div className="px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {cards.map((card, index) => (
                    <div
                        key={index}
                        className={`
              ${card.bgColor}
              ${isDark ? 'border-gray-700' : card.borderColor}
              border rounded-lg p-4 transition-all hover:shadow-md
            `}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                    {card.title}
                                </p>
                                <p className={`text-2xl font-bold mt-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    {card.value}
                                </p>
                            </div>
                            <div className="text-2xl">
                                {card.icon}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
