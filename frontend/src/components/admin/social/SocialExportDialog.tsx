"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Download, FileJson, FileSpreadsheet } from "lucide-react";

interface SocialExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  timeRange: string;
}

type ExportFormat = "csv" | "json";

interface ExportData {
  platform: string;
  reach: number;
  engagement: number;
  clicks: number;
  posts: number;
}

// Mock data generator
const generateExportData = (timeRange: string): ExportData[] => {
  const data: Record<string, ExportData[]> = {
    "7": [
      { platform: "Facebook", reach: 3200, engagement: 4.5, clicks: 89, posts: 4 },
      { platform: "LinkedIn", reach: 1800, engagement: 6.8, clicks: 67, posts: 5 },
      { platform: "X (Twitter)", reach: 900, engagement: 2.3, clicks: 34, posts: 3 },
    ],
    "30": [
      { platform: "Facebook", reach: 12500, engagement: 4.2, clicks: 234, posts: 15 },
      { platform: "LinkedIn", reach: 8200, engagement: 6.1, clicks: 189, posts: 18 },
      { platform: "X (Twitter)", reach: 3100, engagement: 2.8, clicks: 87, posts: 12 },
    ],
    "90": [
      { platform: "Facebook", reach: 38200, engagement: 3.9, clicks: 678, posts: 43 },
      { platform: "LinkedIn", reach: 22100, engagement: 5.7, clicks: 512, posts: 52 },
      { platform: "X (Twitter)", reach: 8200, engagement: 2.5, clicks: 234, posts: 33 },
    ],
  };

  return data[timeRange] || data["30"];
};

export default function SocialExportDialog({
  open,
  onOpenChange,
  timeRange,
}: SocialExportDialogProps) {
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [includeMetrics, setIncludeMetrics] = useState({
    reach: true,
    engagement: true,
    clicks: true,
    posts: true,
  });
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);

    // Simulate export delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const data = generateExportData(timeRange);

    if (format === "csv") {
      exportAsCSV(data);
    } else {
      exportAsJSON(data);
    }

    setIsExporting(false);
    onOpenChange(false);
  };

  const exportAsCSV = (data: ExportData[]) => {
    // Build CSV header
    const headers = ["Plattform"];
    if (includeMetrics.reach) headers.push("Reichweite");
    if (includeMetrics.engagement) headers.push("Engagement (%)");
    if (includeMetrics.clicks) headers.push("Clicks");
    if (includeMetrics.posts) headers.push("Posts");

    // Build CSV rows
    const rows = data.map((item) => {
      const row = [item.platform];
      if (includeMetrics.reach) row.push(item.reach.toString());
      if (includeMetrics.engagement) row.push(item.engagement.toFixed(1));
      if (includeMetrics.clicks) row.push(item.clicks.toString());
      if (includeMetrics.posts) row.push(item.posts.toString());
      return row.join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    downloadFile(csv, "social-analytics.csv", "text/csv");
  };

  const exportAsJSON = (data: ExportData[]) => {
    // Filter data based on selected metrics
    const filteredData = data.map((item) => {
      const filtered: Partial<ExportData> = { platform: item.platform };
      if (includeMetrics.reach) filtered.reach = item.reach;
      if (includeMetrics.engagement) filtered.engagement = item.engagement;
      if (includeMetrics.clicks) filtered.clicks = item.clicks;
      if (includeMetrics.posts) filtered.posts = item.posts;
      return filtered;
    });

    const json = JSON.stringify(
      {
        exported_at: new Date().toISOString(),
        time_range: `${timeRange} Tage`,
        data: filteredData,
      },
      null,
      2
    );
    downloadFile(json, "social-analytics.json", "application/json");
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const hasSelectedMetrics = Object.values(includeMetrics).some((v) => v);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Analytics exportieren</DialogTitle>
          <DialogDescription>
            Exportieren Sie Ihre Social Media Analytics für externe Analysen.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Format Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Format</Label>
            <RadioGroup value={format} onValueChange={(v) => setFormat(v as ExportFormat)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="csv" id="csv" />
                <Label htmlFor="csv" className="flex items-center gap-2 cursor-pointer">
                  <FileSpreadsheet className="h-4 w-4" />
                  CSV (Excel kompatibel)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="json" id="json" />
                <Label htmlFor="json" className="flex items-center gap-2 cursor-pointer">
                  <FileJson className="h-4 w-4" />
                  JSON (API kompatibel)
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Metrics Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Metriken einschließen</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="reach"
                  checked={includeMetrics.reach}
                  onCheckedChange={(checked) =>
                    setIncludeMetrics((prev) => ({ ...prev, reach: checked as boolean }))
                  }
                />
                <Label htmlFor="reach" className="cursor-pointer">
                  Reichweite
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="engagement"
                  checked={includeMetrics.engagement}
                  onCheckedChange={(checked) =>
                    setIncludeMetrics((prev) => ({ ...prev, engagement: checked as boolean }))
                  }
                />
                <Label htmlFor="engagement" className="cursor-pointer">
                  Engagement Rate
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="clicks"
                  checked={includeMetrics.clicks}
                  onCheckedChange={(checked) =>
                    setIncludeMetrics((prev) => ({ ...prev, clicks: checked as boolean }))
                  }
                />
                <Label htmlFor="clicks" className="cursor-pointer">
                  Clicks
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="posts"
                  checked={includeMetrics.posts}
                  onCheckedChange={(checked) =>
                    setIncludeMetrics((prev) => ({ ...prev, posts: checked as boolean }))
                  }
                />
                <Label htmlFor="posts" className="cursor-pointer">
                  Anzahl Posts
                </Label>
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
            <p>
              Zeitraum: <span className="font-medium">Letzte {timeRange} Tage</span>
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isExporting}>
            Abbrechen
          </Button>
          <Button onClick={handleExport} disabled={!hasSelectedMetrics || isExporting}>
            <Download className="mr-2 h-4 w-4" />
            {isExporting ? "Exportiere..." : "Exportieren"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
