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
import { Button } from "@/components/ui/button";
import { ExternalLink, Heart, MessageCircle, Share2 } from "lucide-react";

interface TopPostsTableProps {
  timeRange: string;
}

interface PostData {
  id: string;
  platform: string;
  platformIcon: string;
  platformColor: string;
  preview: string;
  date: string;
  reach: number;
  likes: number;
  comments: number;
  shares: number;
  engagement: number;
  url: string;
}

// Mock data based on time range
const getMockData = (timeRange: string): PostData[] => {
  const data: Record<string, PostData[]> = {
    "7": [
      {
        id: "1",
        platform: "LinkedIn",
        platformIcon: "💼",
        platformColor: "bg-sky-100 text-sky-800",
        preview: "🚀 Neue Funktion: KI-gestützte Dokumentenanalyse jetzt verfügbar!",
        date: "2025-12-09",
        reach: 1850,
        likes: 127,
        comments: 23,
        shares: 15,
        engagement: 8.9,
        url: "https://linkedin.com/post/123",
      },
      {
        id: "2",
        platform: "Facebook",
        platformIcon: "📘",
        platformColor: "bg-blue-100 text-blue-800",
        preview: "💡 5 Tipps für effektives Vertragsmanagement",
        date: "2025-12-08",
        reach: 2340,
        likes: 89,
        comments: 12,
        shares: 8,
        engagement: 4.7,
        url: "https://facebook.com/post/456",
      },
      {
        id: "3",
        platform: "LinkedIn",
        platformIcon: "💼",
        platformColor: "bg-sky-100 text-sky-800",
        preview: "Webinar Ankündigung: Datenschutz in der Cloud",
        date: "2025-12-07",
        reach: 1120,
        likes: 67,
        comments: 18,
        shares: 12,
        engagement: 8.7,
        url: "https://linkedin.com/post/789",
      },
    ],
    "30": [
      {
        id: "1",
        platform: "LinkedIn",
        platformIcon: "💼",
        platformColor: "bg-sky-100 text-sky-800",
        preview: "🚀 Neue Funktion: KI-gestützte Dokumentenanalyse jetzt verfügbar!",
        date: "2025-12-09",
        reach: 1850,
        likes: 127,
        comments: 23,
        shares: 15,
        engagement: 8.9,
        url: "https://linkedin.com/post/123",
      },
      {
        id: "2",
        platform: "LinkedIn",
        platformIcon: "💼",
        platformColor: "bg-sky-100 text-sky-800",
        preview: "Webinar Ankündigung: Datenschutz in der Cloud",
        date: "2025-12-07",
        reach: 1120,
        likes: 67,
        comments: 18,
        shares: 12,
        engagement: 8.7,
        url: "https://linkedin.com/post/789",
      },
      {
        id: "3",
        platform: "Facebook",
        platformIcon: "📘",
        platformColor: "bg-blue-100 text-blue-800",
        preview: "📊 Case Study: 40% Zeitersparnis bei der Vertragsprüfung",
        date: "2025-11-28",
        reach: 3420,
        likes: 156,
        comments: 31,
        shares: 24,
        engagement: 6.2,
        url: "https://facebook.com/post/234",
      },
      {
        id: "4",
        platform: "Facebook",
        platformIcon: "📘",
        platformColor: "bg-blue-100 text-blue-800",
        preview: "💡 5 Tipps für effektives Vertragsmanagement",
        date: "2025-12-08",
        reach: 2340,
        likes: 89,
        comments: 12,
        shares: 8,
        engagement: 4.7,
        url: "https://facebook.com/post/456",
      },
      {
        id: "5",
        platform: "X",
        platformIcon: "🐦",
        platformColor: "bg-slate-100 text-slate-800",
        preview: "Künstliche Intelligenz revolutioniert Legal Tech 🤖⚖️",
        date: "2025-12-01",
        reach: 890,
        likes: 34,
        comments: 8,
        shares: 5,
        engagement: 5.3,
        url: "https://x.com/post/567",
      },
    ],
    "90": [
      {
        id: "1",
        platform: "LinkedIn",
        platformIcon: "💼",
        platformColor: "bg-sky-100 text-sky-800",
        preview: "🚀 Neue Funktion: KI-gestützte Dokumentenanalyse jetzt verfügbar!",
        date: "2025-12-09",
        reach: 1850,
        likes: 127,
        comments: 23,
        shares: 15,
        engagement: 8.9,
        url: "https://linkedin.com/post/123",
      },
      {
        id: "2",
        platform: "LinkedIn",
        platformIcon: "💼",
        platformColor: "bg-sky-100 text-sky-800",
        preview: "Webinar Ankündigung: Datenschutz in der Cloud",
        date: "2025-12-07",
        reach: 1120,
        likes: 67,
        comments: 18,
        shares: 12,
        engagement: 8.7,
        url: "https://linkedin.com/post/789",
      },
      {
        id: "3",
        platform: "LinkedIn",
        platformIcon: "💼",
        platformColor: "bg-sky-100 text-sky-800",
        preview: "🎯 Produktupdate Q4 2024: Was ist neu?",
        date: "2025-10-15",
        reach: 2100,
        likes: 142,
        comments: 28,
        shares: 19,
        engagement: 9.0,
        url: "https://linkedin.com/post/321",
      },
      {
        id: "4",
        platform: "Facebook",
        platformIcon: "📘",
        platformColor: "bg-blue-100 text-blue-800",
        preview: "📊 Case Study: 40% Zeitersparnis bei der Vertragsprüfung",
        date: "2025-11-28",
        reach: 3420,
        likes: 156,
        comments: 31,
        shares: 24,
        engagement: 6.2,
        url: "https://facebook.com/post/234",
      },
      {
        id: "5",
        platform: "X",
        platformIcon: "🐦",
        platformColor: "bg-slate-100 text-slate-800",
        preview: "Künstliche Intelligenz revolutioniert Legal Tech 🤖⚖️",
        date: "2025-12-01",
        reach: 890,
        likes: 34,
        comments: 8,
        shares: 5,
        engagement: 5.3,
        url: "https://x.com/post/567",
      },
    ],
  };

  return data[timeRange] || data["30"];
};

const formatNumber = (num: number): string => {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
};

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export default function TopPostsTable({ timeRange }: TopPostsTableProps) {
  const posts = getMockData(timeRange);

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[40%]">Post</TableHead>
            <TableHead className="text-right">Reichweite</TableHead>
            <TableHead className="text-right">Likes</TableHead>
            <TableHead className="text-right">Kommentare</TableHead>
            <TableHead className="text-right">Shares</TableHead>
            <TableHead className="text-right">Engagement</TableHead>
            <TableHead className="text-right">Aktion</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {posts.map((post) => (
            <TableRow key={post.id}>
              <TableCell>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{post.platformIcon}</span>
                    <Badge variant="secondary" className={post.platformColor}>
                      {post.platform}
                    </Badge>
                  </div>
                  <p className="text-sm line-clamp-2">{post.preview}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(post.date)}
                  </p>
                </div>
              </TableCell>
              <TableCell className="text-right font-medium">
                {formatNumber(post.reach)}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1 text-muted-foreground">
                  <Heart className="h-3.5 w-3.5" />
                  <span>{post.likes}</span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1 text-muted-foreground">
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>{post.comments}</span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1 text-muted-foreground">
                  <Share2 className="h-3.5 w-3.5" />
                  <span>{post.shares}</span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <span className="text-green-600 font-semibold">
                  {post.engagement.toFixed(1)}%
                </span>
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(post.url, "_blank")}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
