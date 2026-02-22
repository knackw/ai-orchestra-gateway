"use client";

import { Card } from "@/components/ui/card";
import { TrendingUp, Users, MousePointerClick, FileText } from "lucide-react";

interface SocialStatsCardsProps {
  timeRange: string;
}

interface StatData {
  reach: number;
  engagementRate: number;
  interactions: number;
  posts: number;
  reachChange: number;
  engagementChange: number;
  interactionsChange: number;
  postsChange: number;
}

// Mock data based on time range
const getMockData = (timeRange: string): StatData => {
  const data: Record<string, StatData> = {
    "7": {
      reach: 5200,
      engagementRate: 4.8,
      interactions: 892,
      posts: 12,
      reachChange: 12.5,
      engagementChange: 8.3,
      interactionsChange: 15.2,
      postsChange: 20.0,
    },
    "30": {
      reach: 23800,
      engagementRate: 4.5,
      interactions: 3421,
      posts: 45,
      reachChange: 18.7,
      engagementChange: 5.4,
      interactionsChange: 22.1,
      postsChange: 12.5,
    },
    "90": {
      reach: 68500,
      engagementRate: 4.2,
      interactions: 9847,
      posts: 128,
      reachChange: 24.3,
      engagementChange: -2.1,
      interactionsChange: 19.8,
      postsChange: 8.5,
    },
  };

  return data[timeRange] || data["30"];
};

const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
};

export default function SocialStatsCards({ timeRange }: SocialStatsCardsProps) {
  const data = getMockData(timeRange);

  const stats = [
    {
      title: "Gesamtreichweite",
      value: formatNumber(data.reach),
      change: data.reachChange,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Engagement Rate",
      value: `${data.engagementRate.toFixed(1)}%`,
      change: data.engagementChange,
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Gesamte Interaktionen",
      value: formatNumber(data.interactions),
      change: data.interactionsChange,
      icon: MousePointerClick,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Veröffentlichte Posts",
      value: data.posts.toString(),
      change: data.postsChange,
      icon: FileText,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        const isPositive = stat.change >= 0;

        return (
          <Card key={index} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <span
                    className={`text-xs font-medium ${
                      isPositive ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {isPositive ? "+" : ""}
                    {stat.change.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-lg`}>
                <Icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
