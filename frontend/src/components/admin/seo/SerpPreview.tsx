'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

interface SerpPreviewProps {
  title: string
  description: string
  url: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
}

export function SerpPreview({
  title,
  description,
  url,
  ogTitle,
  ogDescription,
  ogImage,
}: SerpPreviewProps) {
  // Extract domain from URL
  const getDomain = (fullUrl: string) => {
    try {
      return new URL(fullUrl).hostname
    } catch {
      return 'kihub.app'
    }
  }

  // Truncate text with ellipsis
  const truncate = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text
    return text.slice(0, maxLength - 3) + '...'
  }

  return (
    <div className="space-y-6">
      {/* Google SERP Preview */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Google Suche</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-white rounded-lg p-4 border">
            {/* URL breadcrumb */}
            <div className="flex items-center gap-1 text-sm text-[#202124]">
              <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                <span className="text-xs font-bold text-gray-600">K</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-[#4d5156]">{getDomain(url)}</span>
                <span className="text-xs text-[#4d5156]">{url}</span>
              </div>
            </div>

            {/* Title */}
            <h3 className="text-xl text-[#1a0dab] hover:underline cursor-pointer mt-2 leading-tight">
              {truncate(title, 60)}
            </h3>

            {/* Description */}
            <p className="text-sm text-[#4d5156] mt-1 leading-snug">
              {truncate(description, 160)}
            </p>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Facebook/LinkedIn Preview */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Facebook / LinkedIn</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-white rounded-lg border overflow-hidden max-w-lg">
            {/* Image area */}
            <div className="h-[157px] bg-gray-100 flex items-center justify-center">
              {ogImage ? (
                <img
                  src={ogImage}
                  alt="OG Preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none'
                  }}
                />
              ) : (
                <div className="text-gray-400 text-sm">
                  Kein Bild konfiguriert
                </div>
              )}
            </div>

            {/* Content area */}
            <div className="p-3 bg-[#f2f3f5]">
              <div className="text-xs text-[#606770] uppercase tracking-wide">
                {getDomain(url)}
              </div>
              <h4 className="font-semibold text-[#1d2129] mt-1 text-base leading-tight">
                {truncate(ogTitle || title, 65)}
              </h4>
              <p className="text-sm text-[#606770] mt-0.5 leading-snug">
                {truncate(ogDescription || description, 110)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Twitter Preview */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">X (Twitter)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-white rounded-2xl border overflow-hidden max-w-lg">
            {/* Image area - large image card */}
            <div className="h-[250px] bg-gray-100 flex items-center justify-center">
              {ogImage ? (
                <img
                  src={ogImage}
                  alt="Twitter Preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none'
                  }}
                />
              ) : (
                <div className="text-gray-400 text-sm">
                  Kein Bild konfiguriert
                </div>
              )}
            </div>

            {/* Content area */}
            <div className="p-3 border-t">
              <h4 className="font-bold text-[#0f1419] text-base leading-tight">
                {truncate(ogTitle || title, 70)}
              </h4>
              <p className="text-[#536471] text-sm mt-1 leading-snug">
                {truncate(ogDescription || description, 125)}
              </p>
              <div className="flex items-center gap-1 text-[#536471] text-sm mt-2">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.96 14.945c-.067 0-.136-.01-.203-.027-1.13-.318-2.097-.986-2.795-1.932a5.089 5.089 0 01-.975-3.006c0-1.482.564-2.87 1.588-3.911C10.6 5.028 11.97 4.5 13.432 4.5c.456 0 .91.058 1.353.172.133.036.267.072.4.112l.046.014c.408.127.813.275 1.204.467.391.191.766.418 1.12.678.354.26.682.552.98.872.297.32.561.668.789 1.04.228.371.42.765.57 1.175.15.41.26.833.327 1.263.066.43.098.867.098 1.307 0 .44-.032.877-.098 1.307-.067.43-.176.854-.327 1.263-.15.41-.342.803-.57 1.175-.228.371-.492.72-.79 1.04-.297.32-.625.611-.979.871-.354.26-.729.487-1.12.678-.391.192-.796.34-1.204.467l-.046.014c-.133.04-.267.076-.4.112-.443.114-.897.172-1.353.172H12c-.032 0-.064-.002-.096-.005a5.065 5.065 0 01-.968-.12z"/>
                </svg>
                <span>{getDomain(url)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
