"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface PlatformComparisonProps {
  timeRange: string;
}

interface PlatformData {
  name: string;
  icon: string;
  reach: string;
  engagement: string;
  clicks: number;
  posts: number;
  color: string;
}

// Mock data based on time range
const getMockData = (timeRange: string): PlatformData[] => {
  const data: Record<string, PlatformData[]> = {
    "7": [
      {
        name: "Facebook",
        icon: "📘",
        reach: "3.2K",
        engagement: "4.5%",
        clicks: 89,
        posts: 4,
        color: "bg-blue-100 text-blue-800",
      },
      {
        name: "LinkedIn",
        icon: "💼",
        reach: "1.8K",
        engagement: "6.8%",
        clicks: 67,
        posts: 5,
        color: "bg-sky-100 text-sky-800",
      },
      {
        name: "X (Twitter)",
        icon: "🐦",
        reach: "0.9K",
        engagement: "2.3%",
        clicks: 34,
        posts: 3,
        color: "bg-slate-100 text-slate-800",
      },
    ],
    "30": [
      {
        name: "Facebook",
        icon: "📘",
        reach: "12.5K",
        engagement: "4.2%",
        clicks: 234,
        posts: 15,
        color: "bg-blue-100 text-blue-800",
      },
      {
        name: "LinkedIn",
        icon: "💼",
        reach: "8.2K",
        engagement: "6.1%",
        clicks: 189,
        posts: 18,
        color: "bg-sky-100 text-sky-800",
      },
      {
        name: "X (Twitter)",
        icon: "🐦",
        reach: "3.1K",
        engagement: "2.8%",
        clicks: 87,
        posts: 12,
        color: "bg-slate-100 text-slate-800",
      },
    ],
    "90": [
      {
        name: "Facebook",
        icon: "📘",
        reach: "38.2K",
        engagement: "3.9%",
        clicks: 678,
        posts: 43,
        color: "bg-blue-100 text-blue-800",
      },
      {
        name: "LinkedIn",
        icon: "💼",
        reach: "22.1K",
        engagement: "5.7%",
        clicks: 512,
        posts: 52,
        color: "bg-sky-100 text-sky-800",
      },
      {
        name: "X (Twitter)",
        icon: "🐦",
        reach: "8.2K",
        engagement: "2.5%",
        clicks: 234,
        posts: 33,
        color: "bg-slate-100 text-slate-800",
      },
    ],
  };

  return data[timeRange] || data["30"];
};

export default function PlatformComparison({
  timeRange,
}: PlatformComparisonProps) {
  const platforms = getMockData(timeRange);

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Plattform</TableHead>
            <TableHead className="text-right">Reichweite</TableHead>
            <TableHead className="text-right">Engagement</TableHead>
            <TableHead className="text-right">Clicks</TableHead>
            <TableHead className="text-right">Posts</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {platforms.map((platform, index) => (
            <TableRow key={index}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{platform.icon}</span>
                  <Badge variant="secondary" className={platform.color}>
                    {platform.name}
                  </Badge>
                </div>
              </TableCell>
              <TableCell className="text-right font-medium">
                {platform.reach}
              </TableCell>
              <TableCell className="text-right">
                <span className="text-green-600 font-medium">
                  {platform.engagement}
                </span>
              </TableCell>
              <TableCell className="text-right font-medium">
                {platform.clicks.toLocaleString("de-DE")}
              </TableCell>
              <TableCell className="text-right text-muted-foreground">
                {platform.posts}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
