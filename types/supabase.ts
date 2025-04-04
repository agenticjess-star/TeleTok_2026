export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: number
          username: string
          password: string
        }
        Insert: {
          id?: number
          username: string
          password: string
        }
        Update: {
          id?: number
          username?: string
          password?: string
        }
        Relationships: []
      }
      transcriptions: {
        Row: {
          id: number
          tiktok_url: string
          transcription_text: string
          formatted_text: string | null
          video_type: string | null
          key_takeaway: string | null
          content_tags: string[] | null
          content_title: string | null
          created_at: string
        }
        Insert: {
          id?: number
          tiktok_url: string
          transcription_text: string
          formatted_text?: string | null
          video_type?: string | null
          key_takeaway?: string | null
          content_tags?: string[] | null
          content_title?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          tiktok_url?: string
          transcription_text?: string
          formatted_text?: string | null
          video_type?: string | null
          key_takeaway?: string | null
          content_tags?: string[] | null
          content_title?: string | null
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}