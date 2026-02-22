export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string;
          name: string;
          api_key_hash: string;
          created_at: string;
          updated_at: string;
          is_active: boolean;
          allowed_ips: string[] | null;
          avv_signed: boolean;
          avv_signed_at: string | null;
          avv_signed_by: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          api_key_hash: string;
          created_at?: string;
          updated_at?: string;
          is_active?: boolean;
          allowed_ips?: string[] | null;
          avv_signed?: boolean;
          avv_signed_at?: string | null;
          avv_signed_by?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          api_key_hash?: string;
          created_at?: string;
          updated_at?: string;
          is_active?: boolean;
          allowed_ips?: string[] | null;
          avv_signed?: boolean;
          avv_signed_at?: string | null;
          avv_signed_by?: string | null;
        };
      };
      licenses: {
        Row: {
          id: string;
          tenant_id: string;
          plan_type: string;
          credits_total: number;
          credits_used: number;
          credits_remaining: number;
          valid_from: string;
          valid_until: string;
          is_active: boolean;
          stripe_subscription_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          plan_type: string;
          credits_total: number;
          credits_used?: number;
          credits_remaining?: number;
          valid_from?: string;
          valid_until: string;
          is_active?: boolean;
          stripe_subscription_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          plan_type?: string;
          credits_total?: number;
          credits_used?: number;
          credits_remaining?: number;
          valid_from?: string;
          valid_until?: string;
          is_active?: boolean;
          stripe_subscription_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      usage_logs: {
        Row: {
          id: string;
          tenant_id: string;
          request_id: string;
          model: string;
          input_tokens: number;
          output_tokens: number;
          total_tokens: number;
          credits_used: number;
          pii_detected: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          request_id: string;
          model: string;
          input_tokens: number;
          output_tokens: number;
          total_tokens: number;
          credits_used: number;
          pii_detected?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          request_id?: string;
          model?: string;
          input_tokens?: number;
          output_tokens?: number;
          total_tokens?: number;
          credits_used?: number;
          pii_detected?: boolean;
          created_at?: string;
        };
      };
      audit_logs: {
        Row: {
          id: string;
          tenant_id: string;
          user_id: string | null;
          action: string;
          resource_type: string;
          resource_id: string | null;
          details: Json | null;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          user_id?: string | null;
          action: string;
          resource_type: string;
          resource_id?: string | null;
          details?: Json | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          user_id?: string | null;
          action?: string;
          resource_type?: string;
          resource_id?: string | null;
          details?: Json | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
      };
      invoices: {
        Row: {
          id: string;
          tenant_id: string;
          invoice_number: string;
          period_start: string;
          period_end: string;
          total_amount: number;
          total_tokens: number;
          status: string;
          stripe_invoice_id: string | null;
          pdf_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          invoice_number: string;
          period_start: string;
          period_end: string;
          total_amount: number;
          total_tokens: number;
          status?: string;
          stripe_invoice_id?: string | null;
          pdf_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          invoice_number?: string;
          period_start?: string;
          period_end?: string;
          total_amount?: number;
          total_tokens?: number;
          status?: string;
          stripe_invoice_id?: string | null;
          pdf_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      // Marketing & Analytics Tables (Migration 016)
      marketing_permissions: {
        Row: {
          id: string;
          user_id: string;
          tenant_id: string | null;
          analytics_view: boolean;
          analytics_export: boolean;
          seo_view: boolean;
          seo_edit: boolean;
          seo_sitemap_manage: boolean;
          seo_robots_edit: boolean;
          social_view: boolean;
          social_create_draft: boolean;
          social_publish: boolean;
          social_schedule: boolean;
          social_manage_accounts: boolean;
          social_analytics_view: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          tenant_id?: string | null;
          analytics_view?: boolean;
          analytics_export?: boolean;
          seo_view?: boolean;
          seo_edit?: boolean;
          seo_sitemap_manage?: boolean;
          seo_robots_edit?: boolean;
          social_view?: boolean;
          social_create_draft?: boolean;
          social_publish?: boolean;
          social_schedule?: boolean;
          social_manage_accounts?: boolean;
          social_analytics_view?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          tenant_id?: string | null;
          analytics_view?: boolean;
          analytics_export?: boolean;
          seo_view?: boolean;
          seo_edit?: boolean;
          seo_sitemap_manage?: boolean;
          seo_robots_edit?: boolean;
          social_view?: boolean;
          social_create_draft?: boolean;
          social_publish?: boolean;
          social_schedule?: boolean;
          social_manage_accounts?: boolean;
          social_analytics_view?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      marketing_roles: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          permissions: Json;
          is_system_role: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          permissions: Json;
          is_system_role?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          permissions?: Json;
          is_system_role?: boolean;
          created_at?: string;
        };
      };
      analytics_sessions: {
        Row: {
          id: string;
          session_id: string;
          country_code: string | null;
          region: string | null;
          city: string | null;
          device_type: string | null;
          browser: string | null;
          browser_version: string | null;
          os: string | null;
          os_version: string | null;
          screen_width: number | null;
          screen_height: number | null;
          utm_source: string | null;
          utm_medium: string | null;
          utm_campaign: string | null;
          utm_term: string | null;
          utm_content: string | null;
          referrer_url: string | null;
          referrer_domain: string | null;
          first_seen_at: string;
          last_seen_at: string;
          pageview_count: number;
          event_count: number;
          total_duration_seconds: number;
          is_bounced: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          country_code?: string | null;
          region?: string | null;
          city?: string | null;
          device_type?: string | null;
          browser?: string | null;
          browser_version?: string | null;
          os?: string | null;
          os_version?: string | null;
          screen_width?: number | null;
          screen_height?: number | null;
          utm_source?: string | null;
          utm_medium?: string | null;
          utm_campaign?: string | null;
          utm_term?: string | null;
          utm_content?: string | null;
          referrer_url?: string | null;
          referrer_domain?: string | null;
          first_seen_at?: string;
          last_seen_at?: string;
          pageview_count?: number;
          event_count?: number;
          total_duration_seconds?: number;
          is_bounced?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          country_code?: string | null;
          region?: string | null;
          city?: string | null;
          device_type?: string | null;
          browser?: string | null;
          browser_version?: string | null;
          os?: string | null;
          os_version?: string | null;
          screen_width?: number | null;
          screen_height?: number | null;
          utm_source?: string | null;
          utm_medium?: string | null;
          utm_campaign?: string | null;
          utm_term?: string | null;
          utm_content?: string | null;
          referrer_url?: string | null;
          referrer_domain?: string | null;
          first_seen_at?: string;
          last_seen_at?: string;
          pageview_count?: number;
          event_count?: number;
          total_duration_seconds?: number;
          is_bounced?: boolean;
          created_at?: string;
        };
      };
      analytics_pageviews: {
        Row: {
          id: string;
          session_id: string;
          page_url: string;
          page_path: string;
          page_title: string | null;
          entered_at: string;
          exited_at: string | null;
          duration_seconds: number | null;
          max_scroll_depth: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          page_url: string;
          page_path: string;
          page_title?: string | null;
          entered_at?: string;
          exited_at?: string | null;
          duration_seconds?: number | null;
          max_scroll_depth?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          page_url?: string;
          page_path?: string;
          page_title?: string | null;
          entered_at?: string;
          exited_at?: string | null;
          duration_seconds?: number | null;
          max_scroll_depth?: number | null;
          created_at?: string;
        };
      };
      analytics_events: {
        Row: {
          id: string;
          session_id: string;
          event_name: string;
          event_category: string | null;
          event_data: Json | null;
          page_path: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          event_name: string;
          event_category?: string | null;
          event_data?: Json | null;
          page_path?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          event_name?: string;
          event_category?: string | null;
          event_data?: Json | null;
          page_path?: string | null;
          created_at?: string;
        };
      };
      analytics_daily_stats: {
        Row: {
          id: string;
          stat_date: string;
          total_sessions: number;
          unique_visitors: number;
          new_visitors: number;
          returning_visitors: number;
          total_pageviews: number;
          avg_session_duration_seconds: number;
          avg_pages_per_session: number;
          bounce_rate: number;
          desktop_sessions: number;
          mobile_sessions: number;
          tablet_sessions: number;
          top_pages: Json | null;
          top_referrers: Json | null;
          top_countries: Json | null;
          top_browsers: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          stat_date: string;
          total_sessions?: number;
          unique_visitors?: number;
          new_visitors?: number;
          returning_visitors?: number;
          total_pageviews?: number;
          avg_session_duration_seconds?: number;
          avg_pages_per_session?: number;
          bounce_rate?: number;
          desktop_sessions?: number;
          mobile_sessions?: number;
          tablet_sessions?: number;
          top_pages?: Json | null;
          top_referrers?: Json | null;
          top_countries?: Json | null;
          top_browsers?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          stat_date?: string;
          total_sessions?: number;
          unique_visitors?: number;
          new_visitors?: number;
          returning_visitors?: number;
          total_pageviews?: number;
          avg_session_duration_seconds?: number;
          avg_pages_per_session?: number;
          bounce_rate?: number;
          desktop_sessions?: number;
          mobile_sessions?: number;
          tablet_sessions?: number;
          top_pages?: Json | null;
          top_referrers?: Json | null;
          top_countries?: Json | null;
          top_browsers?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      analytics_goals: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          goal_type: string;
          event_name: string | null;
          page_path_pattern: string | null;
          min_duration_seconds: number | null;
          min_pages: number | null;
          value_per_conversion: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          goal_type: string;
          event_name?: string | null;
          page_path_pattern?: string | null;
          min_duration_seconds?: number | null;
          min_pages?: number | null;
          value_per_conversion?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          goal_type?: string;
          event_name?: string | null;
          page_path_pattern?: string | null;
          min_duration_seconds?: number | null;
          min_pages?: number | null;
          value_per_conversion?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      analytics_goal_conversions: {
        Row: {
          id: string;
          goal_id: string;
          session_id: string;
          converted_at: string;
          conversion_value: number;
        };
        Insert: {
          id?: string;
          goal_id: string;
          session_id: string;
          converted_at?: string;
          conversion_value?: number;
        };
        Update: {
          id?: string;
          goal_id?: string;
          session_id?: string;
          converted_at?: string;
          conversion_value?: number;
        };
      };
      analytics_realtime: {
        Row: {
          id: string;
          session_id: string;
          current_page_path: string | null;
          country_code: string | null;
          device_type: string | null;
          last_activity_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          current_page_path?: string | null;
          country_code?: string | null;
          device_type?: string | null;
          last_activity_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          current_page_path?: string | null;
          country_code?: string | null;
          device_type?: string | null;
          last_activity_at?: string;
          created_at?: string;
        };
      };
      marketing_audit_log: {
        Row: {
          id: string;
          user_id: string;
          user_email: string | null;
          action: string;
          resource_type: string | null;
          resource_id: string | null;
          old_values: Json | null;
          new_values: Json | null;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          user_email?: string | null;
          action: string;
          resource_type?: string | null;
          resource_id?: string | null;
          old_values?: Json | null;
          new_values?: Json | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          user_email?: string | null;
          action?: string;
          resource_type?: string | null;
          resource_id?: string | null;
          old_values?: Json | null;
          new_values?: Json | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
      };
      // SEO Tables
      seo_pages: {
        Row: {
          id: string;
          path: string;
          page_type: string;
          meta_title: string | null;
          meta_description: string | null;
          meta_keywords: string | null;
          canonical_url: string | null;
          robots: string;
          og_title: string | null;
          og_description: string | null;
          og_image: string | null;
          og_type: string;
          og_locale: string;
          twitter_card: string;
          twitter_title: string | null;
          twitter_description: string | null;
          twitter_image: string | null;
          twitter_site: string | null;
          twitter_creator: string | null;
          sitemap_include: boolean;
          sitemap_priority: number;
          sitemap_changefreq: string;
          sitemap_lastmod: string | null;
          structured_data: Json | null;
          hreflang_tags: Json | null;
          custom_head_tags: string | null;
          is_auto_generated: boolean;
          last_crawled_at: string | null;
          created_at: string;
          updated_at: string;
          created_by: string | null;
          updated_by: string | null;
        };
        Insert: {
          id?: string;
          path: string;
          page_type?: string;
          meta_title?: string | null;
          meta_description?: string | null;
          meta_keywords?: string | null;
          canonical_url?: string | null;
          robots?: string;
          og_title?: string | null;
          og_description?: string | null;
          og_image?: string | null;
          og_type?: string;
          og_locale?: string;
          twitter_card?: string;
          twitter_title?: string | null;
          twitter_description?: string | null;
          twitter_image?: string | null;
          twitter_site?: string | null;
          twitter_creator?: string | null;
          sitemap_include?: boolean;
          sitemap_priority?: number;
          sitemap_changefreq?: string;
          sitemap_lastmod?: string | null;
          structured_data?: Json | null;
          hreflang_tags?: Json | null;
          custom_head_tags?: string | null;
          is_auto_generated?: boolean;
          last_crawled_at?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by?: string | null;
          updated_by?: string | null;
        };
        Update: {
          id?: string;
          path?: string;
          page_type?: string;
          meta_title?: string | null;
          meta_description?: string | null;
          meta_keywords?: string | null;
          canonical_url?: string | null;
          robots?: string;
          og_title?: string | null;
          og_description?: string | null;
          og_image?: string | null;
          og_type?: string;
          og_locale?: string;
          twitter_card?: string;
          twitter_title?: string | null;
          twitter_description?: string | null;
          twitter_image?: string | null;
          twitter_site?: string | null;
          twitter_creator?: string | null;
          sitemap_include?: boolean;
          sitemap_priority?: number;
          sitemap_changefreq?: string;
          sitemap_lastmod?: string | null;
          structured_data?: Json | null;
          hreflang_tags?: Json | null;
          custom_head_tags?: string | null;
          is_auto_generated?: boolean;
          last_crawled_at?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by?: string | null;
          updated_by?: string | null;
        };
      };
      seo_settings: {
        Row: {
          id: string;
          setting_key: string;
          setting_value: string | null;
          setting_type: string;
          description: string | null;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          id?: string;
          setting_key: string;
          setting_value?: string | null;
          setting_type?: string;
          description?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          id?: string;
          setting_key?: string;
          setting_value?: string | null;
          setting_type?: string;
          description?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
      };
      seo_ai_crawlers: {
        Row: {
          id: string;
          crawler_name: string;
          user_agent: string;
          company: string | null;
          description: string | null;
          is_allowed: boolean;
          crawl_delay: number;
          allow_paths: string[];
          disallow_paths: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          crawler_name: string;
          user_agent: string;
          company?: string | null;
          description?: string | null;
          is_allowed?: boolean;
          crawl_delay?: number;
          allow_paths?: string[];
          disallow_paths?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          crawler_name?: string;
          user_agent?: string;
          company?: string | null;
          description?: string | null;
          is_allowed?: boolean;
          crawl_delay?: number;
          allow_paths?: string[];
          disallow_paths?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      seo_redirects: {
        Row: {
          id: string;
          source_path: string;
          target_path: string;
          redirect_type: number;
          is_active: boolean;
          match_type: string;
          preserve_query: boolean;
          hit_count: number;
          last_hit_at: string | null;
          created_at: string;
          updated_at: string;
          created_by: string | null;
        };
        Insert: {
          id?: string;
          source_path: string;
          target_path: string;
          redirect_type?: number;
          is_active?: boolean;
          match_type?: string;
          preserve_query?: boolean;
          hit_count?: number;
          last_hit_at?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by?: string | null;
        };
        Update: {
          id?: string;
          source_path?: string;
          target_path?: string;
          redirect_type?: number;
          is_active?: boolean;
          match_type?: string;
          preserve_query?: boolean;
          hit_count?: number;
          last_hit_at?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by?: string | null;
        };
      };
      seo_audit_log: {
        Row: {
          id: string;
          entity_type: string;
          entity_id: string | null;
          action: string;
          changes: Json | null;
          user_id: string | null;
          user_email: string | null;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          entity_type: string;
          entity_id?: string | null;
          action: string;
          changes?: Json | null;
          user_id?: string | null;
          user_email?: string | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          entity_type?: string;
          entity_id?: string | null;
          action?: string;
          changes?: Json | null;
          user_id?: string | null;
          user_email?: string | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      check_marketing_permission: {
        Args: {
          p_user_id: string;
          p_permission: string;
          p_tenant_id?: string;
        };
        Returns: boolean;
      };
      grant_marketing_role: {
        Args: {
          p_user_id: string;
          p_role_name: string;
          p_tenant_id?: string;
        };
        Returns: boolean;
      };
      aggregate_analytics_daily_stats: {
        Args: {
          p_date?: string;
        };
        Returns: void;
      };
      cleanup_analytics_realtime: {
        Args: Record<string, never>;
        Returns: void;
      };
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
