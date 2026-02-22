"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, Calendar } from "lucide-react";
import SocialStatsCards from "@/components/admin/social/SocialStatsCards";
import PlatformComparison from "@/components/admin/social/PlatformComparison";
import TopPostsTable from "@/components/admin/social/TopPostsTable";
import EngagementChart from "@/components/admin/social/EngagementChart";
import SocialExportDialog from "@/components/admin/social/SocialExportDialog";

type TimeRange = "7" | "30" | "90";

export default function SocialAnalyticsPage() {
  const [timeRange, setTimeRange] = useState<TimeRange>("30");
  const [showExportDialog, setShowExportDialog] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Social Media Analytics
          </h1>
          <p className="text-muted-foreground">
            Übersicht über die Performance Ihrer Social Media Kanäle
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Time Range Filter */}
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <Select
              value={timeRange}
              onValueChange={(value) => setTimeRange(value as TimeRange)}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Zeitraum wählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Letzte 7 Tage</SelectItem>
                <SelectItem value="30">Letzte 30 Tage</SelectItem>
                <SelectItem value="90">Letzte 90 Tage</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Export Button */}
          <Button
            variant="outline"
            onClick={() => setShowExportDialog(true)}
          >
            <Download className="mr-2 h-4 w-4" />
            Exportieren
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <SocialStatsCards timeRange={timeRange} />

      {/* Platform Comparison & Engagement Chart */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Plattform-Vergleich</h2>
          <PlatformComparison timeRange={timeRange} />
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Engagement pro Plattform</h2>
          <EngagementChart timeRange={timeRange} />
        </Card>
      </div>

      {/* Top Posts */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">Top-Performance Posts</h2>
        <TopPostsTable timeRange={timeRange} />
      </Card>

      {/* Export Dialog */}
      <SocialExportDialog
        open={showExportDialog}
        onOpenChange={setShowExportDialog}
        timeRange={timeRange}
      />
    </div>
  );
}
