"use client";

interface EngagementChartProps {
  timeRange: string;
}

interface ChartData {
  platform: string;
  icon: string;
  engagement: number;
  color: string;
  bgColor: string;
}

// Mock data based on time range
const getMockData = (timeRange: string): ChartData[] => {
  const data: Record<string, ChartData[]> = {
    "7": [
      {
        platform: "LinkedIn",
        icon: "💼",
        engagement: 6.8,
        color: "bg-sky-600",
        bgColor: "bg-sky-100",
      },
      {
        platform: "Facebook",
        icon: "📘",
        engagement: 4.5,
        color: "bg-blue-600",
        bgColor: "bg-blue-100",
      },
      {
        platform: "X (Twitter)",
        icon: "🐦",
        engagement: 2.3,
        color: "bg-slate-600",
        bgColor: "bg-slate-100",
      },
    ],
    "30": [
      {
        platform: "LinkedIn",
        icon: "💼",
        engagement: 6.1,
        color: "bg-sky-600",
        bgColor: "bg-sky-100",
      },
      {
        platform: "Facebook",
        icon: "📘",
        engagement: 4.2,
        color: "bg-blue-600",
        bgColor: "bg-blue-100",
      },
      {
        platform: "X (Twitter)",
        icon: "🐦",
        engagement: 2.8,
        color: "bg-slate-600",
        bgColor: "bg-slate-100",
      },
    ],
    "90": [
      {
        platform: "LinkedIn",
        icon: "💼",
        engagement: 5.7,
        color: "bg-sky-600",
        bgColor: "bg-sky-100",
      },
      {
        platform: "Facebook",
        icon: "📘",
        engagement: 3.9,
        color: "bg-blue-600",
        bgColor: "bg-blue-100",
      },
      {
        platform: "X (Twitter)",
        icon: "🐦",
        engagement: 2.5,
        color: "bg-slate-600",
        bgColor: "bg-slate-100",
      },
    ],
  };

  return data[timeRange] || data["30"];
};

export default function EngagementChart({ timeRange }: EngagementChartProps) {
  const chartData = getMockData(timeRange);
  const maxEngagement = Math.max(...chartData.map((d) => d.engagement));

  return (
    <div className="space-y-4">
      {chartData.map((item, index) => {
        const percentage = (item.engagement / maxEngagement) * 100;

        return (
          <div key={index} className="space-y-2">
            {/* Platform Label */}
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="text-base">{item.icon}</span>
                <span className="font-medium">{item.platform}</span>
              </div>
              <span className="font-semibold text-green-600">
                {item.engagement.toFixed(1)}%
              </span>
            </div>

            {/* Bar */}
            <div className={`w-full h-8 rounded-lg ${item.bgColor} relative overflow-hidden`}>
              <div
                className={`h-full ${item.color} transition-all duration-500 ease-out rounded-lg flex items-center justify-end pr-3`}
                style={{ width: `${percentage}%` }}
              >
                <span className="text-white text-xs font-medium">
                  {item.engagement.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        );
      })}

      {/* Legend */}
      <div className="pt-4 border-t">
        <p className="text-xs text-muted-foreground">
          Engagement Rate = (Likes + Kommentare + Shares) / Reichweite × 100
        </p>
      </div>
    </div>
  );
}
