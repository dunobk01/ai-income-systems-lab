export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      agent_specs: {
        Row: {
          created_at: string
          id: string
          inputs: NonNullable<Json>
          output: NonNullable<Json>
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inputs?: NonNullable<Json>
          output?: NonNullable<Json>
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          inputs?: NonNullable<Json>
          output?: NonNullable<Json>
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_chat_messages: {
        Row: {
          created_at: string
          id: string
          message: NonNullable<Json>
          role: string
          sdk_id: string | null
          thread_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: NonNullable<Json>
          role: string
          sdk_id?: string | null
          thread_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: NonNullable<Json>
          role?: string
          sdk_id?: string | null
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_chat_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "ai_chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_chat_threads: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_chat_usage: {
        Row: {
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      blog_pillars: {
        Row: {
          cover_image_url: string | null
          created_at: string
          description: string | null
          id: string
          intro: string | null
          published_at: string | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          intro?: string | null
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          intro?: string | null
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      community_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string | null
          thread_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id?: string | null
          thread_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string | null
          thread_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_likes_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "community_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      community_posts: {
        Row: {
          body: string
          created_at: string
          id: string
          thread_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          thread_id: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_posts_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "community_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      community_threads: {
        Row: {
          body: string
          category: string
          created_at: string
          id: string
          kind: string
          last_activity_at: string
          pinned: boolean
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          category?: string
          created_at?: string
          id?: string
          kind?: string
          last_activity_at?: string
          pinned?: boolean
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          kind?: string
          last_activity_at?: string
          pinned?: boolean
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      contact_entries: {
        Row: {
          author: string
          body: string
          created_at: string
          email_status: string | null
          id: string
          message_id: string
        }
        ComputedFields: never
        Insert: {
          author: string
          body: string
          created_at?: string
          email_status?: string | null
          id?: string
          message_id: string
        }
        Update: {
          author?: string
          body?: string
          created_at?: string
          email_status?: string | null
          id?: string
          message_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_entries_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "contact_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          campaign_id: string | null
          created_at: string
          email: string
          id: string
          ip_hash: string | null
          name: string
          status: string
          subject: string
          thread_token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string
          email: string
          id?: string
          ip_hash?: string | null
          name: string
          status?: string
          subject: string
          thread_token?: string
          updated_at?: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          email?: string
          id?: string
          ip_hash?: string | null
          name?: string
          status?: string
          subject?: string
          thread_token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_messages_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          created_at: string
          description: string | null
          id: string
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      digital_product_plans: {
        Row: {
          created_at: string
          id: string
          inputs: NonNullable<Json>
          output: NonNullable<Json>
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inputs?: NonNullable<Json>
          output?: NonNullable<Json>
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          inputs?: NonNullable<Json>
          output?: NonNullable<Json>
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      direct_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          read_at: string | null
          recipient_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          read_at?: string | null
          recipient_id: string
          sender_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          recipient_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      download_events: {
        Row: {
          created_at: string
          id: string
          page: string | null
          resource: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          page?: string | null
          resource: string
        }
        Update: {
          created_at?: string
          id?: string
          page?: string | null
          resource?: string
        }
        Relationships: []
      }
      email_campaign_recipients: {
        Row: {
          campaign_id: string
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_campaign_recipients_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      email_campaigns: {
        Row: {
          audience: NonNullable<Json>
          body: string
          button_label: string | null
          button_url: string | null
          created_at: string
          created_by: string | null
          excluded: NonNullable<Json>
          id: string
          last_error: string | null
          mailerlite_campaign_id: string | null
          mailerlite_group_id: string | null
          preview_text: string
          recipient_count: number
          reply_token: string
          sent_at: string | null
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience?: NonNullable<Json>
          body?: string
          button_label?: string | null
          button_url?: string | null
          created_at?: string
          created_by?: string | null
          excluded?: NonNullable<Json>
          id?: string
          last_error?: string | null
          mailerlite_campaign_id?: string | null
          mailerlite_group_id?: string | null
          preview_text?: string
          recipient_count?: number
          reply_token?: string
          sent_at?: string | null
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          audience?: NonNullable<Json>
          body?: string
          button_label?: string | null
          button_url?: string | null
          created_at?: string
          created_by?: string | null
          excluded?: NonNullable<Json>
          id?: string
          last_error?: string | null
          mailerlite_campaign_id?: string | null
          mailerlite_group_id?: string | null
          preview_text?: string
          recipient_count?: number
          reply_token?: string
          sent_at?: string | null
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      funnel_plans: {
        Row: {
          created_at: string
          id: string
          inputs: NonNullable<Json>
          output: NonNullable<Json>
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inputs?: NonNullable<Json>
          output?: NonNullable<Json>
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          inputs?: NonNullable<Json>
          output?: NonNullable<Json>
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          created_at: string
          email: string
          id: string
          lead_magnet: string | null
          source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          lead_magnet?: string | null
          source?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          lead_magnet?: string | null
          source?: string | null
        }
        Relationships: []
      }
      lesson_progress: {
        Row: {
          completed: boolean
          completed_at: string
          id: string
          lesson_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string
          id?: string
          lesson_id: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string
          id?: string
          lesson_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          action_steps: string | null
          content: string | null
          created_at: string
          duration_minutes: number | null
          id: string
          is_preview: boolean
          module_id: string
          order_index: number
          resource_url: string | null
          slug: string
          title: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          action_steps?: string | null
          content?: string | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          is_preview?: boolean
          module_id: string
          order_index?: number
          resource_url?: string | null
          slug: string
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          action_steps?: string | null
          content?: string | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          is_preview?: boolean
          module_id?: string
          order_index?: number
          resource_url?: string | null
          slug?: string
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      mailerlite_sync_jobs: {
        Row: {
          attempt_count: number
          completed_at: string | null
          created_at: string
          email: string
          event_type: string
          id: string
          last_error: string | null
          next_attempt_at: string
          payload: NonNullable<Json>
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          completed_at?: string | null
          created_at?: string
          email: string
          event_type: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string
          payload?: NonNullable<Json>
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          attempt_count?: number
          completed_at?: string | null
          created_at?: string
          email?: string
          event_type?: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string
          payload?: NonNullable<Json>
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      modules: {
        Row: {
          course_id: string
          created_at: string
          id: string
          is_preview: boolean
          order_index: number
          required_tier: Database["public"]["Enums"]["subscription_tier"]
          slug: string
          summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          is_preview?: boolean
          order_index?: number
          required_tier?: Database["public"]["Enums"]["subscription_tier"]
          slug: string
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          is_preview?: boolean
          order_index?: number
          required_tier?: Database["public"]["Enums"]["subscription_tier"]
          slug?: string
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_post_comments: {
        Row: {
          body: string
          created_at: string
          id: string
          post_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          post_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          post_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "newsletter_post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "newsletter_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_post_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "newsletter_post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "newsletter_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_post_saves: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "newsletter_post_saves_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "newsletter_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_posts: {
        Row: {
          audience: string[]
          author_id: string | null
          content: string
          cover_image_url: string | null
          created_at: string
          difficulty: string | null
          email_sent_at: string | null
          excerpt: string | null
          id: string
          pain_point: string | null
          pillar_slug: string | null
          post_type: string
          problem_solved: string | null
          published_at: string | null
          reading_minutes: number | null
          seo_description: string | null
          seo_title: string | null
          share_count: number
          slug: string
          tags: string[]
          time_to_implement: string | null
          title: string
          tools_used: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience?: string[]
          author_id?: string | null
          content?: string
          cover_image_url?: string | null
          created_at?: string
          difficulty?: string | null
          email_sent_at?: string | null
          excerpt?: string | null
          id?: string
          pain_point?: string | null
          pillar_slug?: string | null
          post_type?: string
          problem_solved?: string | null
          published_at?: string | null
          reading_minutes?: number | null
          seo_description?: string | null
          seo_title?: string | null
          share_count?: number
          slug: string
          tags?: string[]
          time_to_implement?: string | null
          title: string
          tools_used?: string[]
          updated_at?: string
        }
        Update: {
          audience?: string[]
          author_id?: string | null
          content?: string
          cover_image_url?: string | null
          created_at?: string
          difficulty?: string | null
          email_sent_at?: string | null
          excerpt?: string | null
          id?: string
          pain_point?: string | null
          pillar_slug?: string | null
          post_type?: string
          problem_solved?: string | null
          published_at?: string | null
          reading_minutes?: number | null
          seo_description?: string | null
          seo_title?: string | null
          share_count?: number
          slug?: string
          tags?: string[]
          time_to_implement?: string | null
          title?: string
          tools_used?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      os_sequence_sends: {
        Row: {
          email: string
          id: string
          sent_at: string
          step: string
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: string
          sent_at?: string
          step: string
        }
        Update: {
          email?: string
          id?: string
          sent_at?: string
          step?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          onboarded_at: string | null
          referral_code: string | null
          referred_by: string | null
          tier: Database["public"]["Enums"]["subscription_tier"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          onboarded_at?: string | null
          referral_code?: string | null
          referred_by?: string | null
          tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          onboarded_at?: string | null
          referral_code?: string | null
          referred_by?: string | null
          tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      prompts: {
        Row: {
          category: string
          created_at: string
          id: string
          is_preview: boolean
          prompt_text: string
          required_tier: Database["public"]["Enums"]["subscription_tier"]
          title: string
          tool: string
          updated_at: string
          use_case: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          is_preview?: boolean
          prompt_text: string
          required_tier?: Database["public"]["Enums"]["subscription_tier"]
          title: string
          tool: string
          updated_at?: string
          use_case?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          is_preview?: boolean
          prompt_text?: string
          required_tier?: Database["public"]["Enums"]["subscription_tier"]
          title?: string
          tool?: string
          updated_at?: string
          use_case?: string | null
        }
        Relationships: []
      }
      saved_prompts: {
        Row: {
          created_at: string
          id: string
          prompt_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          prompt_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          prompt_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_prompts_prompt_id_fkey"
            columns: ["prompt_id"]
            isOneToOne: false
            referencedRelation: "prompts"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_events: {
        Row: {
          claimed_at: string | null
          environment: string
          event_type: string
          id: string
          processed_at: string
          processing_state: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string | null
          environment: string
          event_type: string
          id: string
          processed_at?: string
          processing_state?: string
        }
        Update: {
          claimed_at?: string | null
          environment?: string
          event_type?: string
          id?: string
          processed_at?: string
          processing_state?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          amount_cents: number
          cancel_at_period_end: boolean | null
          created_at: string | null
          currency: string
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          price_id: string
          product_id: string
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          currency?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id: string
          product_id: string
          status?: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount_cents?: number
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          currency?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id?: string
          product_id?: string
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      tool_ai_usage: {
        Row: {
          created_at: string
          id: string
          ip_hash: string
          tool_slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_hash: string
          tool_slug: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_hash?: string
          tool_slug?: string
        }
        Relationships: []
      }
      tool_leads: {
        Row: {
          answers: NonNullable<Json>
          business_type: string | null
          created_at: string
          email: string
          first_name: string | null
          id: string
          mailerlite_error: string | null
          mailerlite_synced_at: string | null
          report_json: Json | null
          report_token: string | null
          result_summary: string | null
          score: number | null
          tool_slug: string
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          business_type?: string | null
          created_at?: string
          email: string
          first_name?: string | null
          id?: string
          mailerlite_error?: string | null
          mailerlite_synced_at?: string | null
          report_json?: Json | null
          report_token?: string | null
          result_summary?: string | null
          score?: number | null
          tool_slug: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          business_type?: string | null
          created_at?: string
          email?: string
          first_name?: string | null
          id?: string
          mailerlite_error?: string | null
          mailerlite_synced_at?: string | null
          report_json?: Json | null
          report_token?: string | null
          result_summary?: string | null
          score?: number | null
          tool_slug?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      tool_visibility_cache: {
        Row: {
          cache_key: string
          created_at: string
          expires_at: string
          id: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          created_at?: string
          expires_at: string
          id?: string
          payload: NonNullable<Json>
        }
        Update: {
          cache_key?: string
          created_at?: string
          expires_at?: string
          id?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      user_notes: {
        Row: {
          content: string
          created_at: string
          id: string
          lesson_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          id?: string
          lesson_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          lesson_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_notes_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      win_comments: {
        Row: {
          author_name: string
          body: string
          created_at: string
          id: string
          user_id: string
          win_id: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string
          body: string
          created_at?: string
          id?: string
          user_id: string
          win_id: string
        }
        Update: {
          author_name?: string
          body?: string
          created_at?: string
          id?: string
          user_id?: string
          win_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "win_comments_win_id_fkey"
            columns: ["win_id"]
            isOneToOne: false
            referencedRelation: "wins"
            referencedColumns: ["id"]
          },
        ]
      }
      win_likes: {
        Row: {
          created_at: string
          id: string
          user_id: string
          win_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          user_id: string
          win_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
          win_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "win_likes_win_id_fkey"
            columns: ["win_id"]
            isOneToOne: false
            referencedRelation: "wins"
            referencedColumns: ["id"]
          },
        ]
      }
      win_notifications: {
        Row: {
          actor_id: string
          actor_name: string
          comment_id: string | null
          created_at: string
          id: string
          kind: string
          like_id: string | null
          read_at: string | null
          recipient_id: string
          win_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          actor_name: string
          comment_id?: string | null
          created_at?: string
          id?: string
          kind: string
          like_id?: string | null
          read_at?: string | null
          recipient_id: string
          win_id: string
        }
        Update: {
          actor_id?: string
          actor_name?: string
          comment_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          like_id?: string | null
          read_at?: string | null
          recipient_id?: string
          win_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "win_notifications_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: true
            referencedRelation: "win_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "win_notifications_like_id_fkey"
            columns: ["like_id"]
            isOneToOne: true
            referencedRelation: "win_likes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "win_notifications_win_id_fkey"
            columns: ["win_id"]
            isOneToOne: false
            referencedRelation: "wins"
            referencedColumns: ["id"]
          },
        ]
      }
      wins: {
        Row: {
          amount: number | null
          created_at: string
          id: string
          note: string | null
          system: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          id?: string
          note?: string | null
          system: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          id?: string
          note?: string | null
          system?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_stripe_event: {
        Args: { p_environment: string; p_id: string; p_type: string }
        Returns: string
      }
      generate_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_permission_diagnostics: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_tool_report: {
        Args: { _token: string }
        Returns: {
          business_type: string
          created_at: string
          first_name: string
          report_json: Json
          result_summary: string
          score: number
          tool_slug: string
        }[]
      }
      has_builder_content_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_lab_share: { Args: { _post_id: string }; Returns: number }
      lab_save_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          post_id: string
          save_count: number
        }[]
      }
      lesson_catalog: {
        Args: Record<PropertyKey, never>
        Returns: {
          duration_minutes: number
          id: string
          is_preview: boolean
          module_id: string
          order_index: number
          slug: string
          title: string
        }[]
      }
      prompt_catalog: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          id: string
          is_preview: boolean
          required_tier: Database["public"]["Enums"]["subscription_tier"]
          title: string
          tool: string
          use_case: string
        }[]
      }
      tier_rank: {
        Args: { _tier: Database["public"]["Enums"]["subscription_tier"] }
        Returns: number
      }
      user_has_tier: {
        Args: {
          _required: Database["public"]["Enums"]["subscription_tier"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      subscription_tier:
        | "none"
        | "monthly"
        | "starter"
        | "builder"
        | "pro"
        | "accelerator"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
      subscription_tier: [
        "none",
        "monthly",
        "starter",
        "builder",
        "pro",
        "accelerator",
      ],
    },
  },
} as const
