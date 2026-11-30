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
      activities: {
        Row: {
          blocks_progress: boolean
          created_at: string
          external_ref: string | null
          id: string
          instructions: string | null
          lesson_id: string
          max_attempts: number | null
          show_feedback_after_submit: boolean
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          blocks_progress?: boolean
          created_at?: string
          external_ref?: string | null
          id?: string
          instructions?: string | null
          lesson_id: string
          max_attempts?: number | null
          show_feedback_after_submit?: boolean
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          blocks_progress?: boolean
          created_at?: string
          external_ref?: string | null
          id?: string
          instructions?: string | null
          lesson_id?: string
          max_attempts?: number | null
          show_feedback_after_submit?: boolean
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_answers: {
        Row: {
          attempt_id: string
          checked_at: string | null
          created_at: string
          first_is_correct: boolean | null
          first_selected_option_ids: string[] | null
          id: string
          is_correct: boolean | null
          question_id: string
          selected_option_ids: string[]
        }
        Insert: {
          attempt_id: string
          checked_at?: string | null
          created_at?: string
          first_is_correct?: boolean | null
          first_selected_option_ids?: string[] | null
          id?: string
          is_correct?: boolean | null
          question_id: string
          selected_option_ids?: string[]
        }
        Update: {
          attempt_id?: string
          checked_at?: string | null
          created_at?: string
          first_is_correct?: boolean | null
          first_selected_option_ids?: string[] | null
          id?: string
          is_correct?: boolean | null
          question_id?: string
          selected_option_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "activity_answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "activity_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "question_bank"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_attempts: {
        Row: {
          activity_id: string
          correct_count: number | null
          created_at: string
          enrollment_id: string
          id: string
          started_at: string
          status: string
          submitted_at: string | null
          total_count: number | null
        }
        Insert: {
          activity_id: string
          correct_count?: number | null
          created_at?: string
          enrollment_id: string
          id?: string
          started_at?: string
          status?: string
          submitted_at?: string | null
          total_count?: number | null
        }
        Update: {
          activity_id?: string
          correct_count?: number | null
          created_at?: string
          enrollment_id?: string
          id?: string
          started_at?: string
          status?: string
          submitted_at?: string | null
          total_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_attempts_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_attempts_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_questions: {
        Row: {
          activity_id: string
          order_index: number
          question_id: string
        }
        Insert: {
          activity_id: string
          order_index: number
          question_id: string
        }
        Update: {
          activity_id?: string
          order_index?: number
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_questions_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_questions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "question_bank"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          audience: string
          body: string
          class_id: string | null
          created_at: string
          created_by: string
          expires_at: string | null
          id: string
          is_urgent: boolean
          module_id: string | null
          published_at: string
          title: string
        }
        Insert: {
          audience?: string
          body: string
          class_id?: string | null
          created_at?: string
          created_by: string
          expires_at?: string | null
          id?: string
          is_urgent?: boolean
          module_id?: string | null
          published_at?: string
          title: string
        }
        Update: {
          audience?: string
          body?: string
          class_id?: string | null
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: string
          is_urgent?: boolean
          module_id?: string | null
          published_at?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcements_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_answers: {
        Row: {
          answered_at: string
          attempt_id: string
          id: string
          is_correct: boolean
          question_id: string
          selected_option_ids: Json
        }
        Insert: {
          answered_at?: string
          attempt_id: string
          id?: string
          is_correct: boolean
          question_id: string
          selected_option_ids?: Json
        }
        Update: {
          answered_at?: string
          attempt_id?: string
          id?: string
          is_correct?: boolean
          question_id?: string
          selected_option_ids?: Json
        }
        Relationships: [
          {
            foreignKeyName: "assessment_answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "assessment_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "question_bank"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_attempt_questions: {
        Row: {
          attempt_id: string
          correct_option_ids_snapshot: Json
          created_at: string
          id: string
          options_snapshot: Json
          points: number
          position: number
          prompt: string
          question_id: string
          question_type: string
          selection_mode: string
        }
        Insert: {
          attempt_id: string
          correct_option_ids_snapshot: Json
          created_at?: string
          id?: string
          options_snapshot: Json
          points: number
          position: number
          prompt: string
          question_id: string
          question_type: string
          selection_mode: string
        }
        Update: {
          attempt_id?: string
          correct_option_ids_snapshot?: Json
          created_at?: string
          id?: string
          options_snapshot?: Json
          points?: number
          position?: number
          prompt?: string
          question_id?: string
          question_type?: string
          selection_mode?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_attempt_questions_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "assessment_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_attempt_questions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "question_bank"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_attempts: {
        Row: {
          assessment_id: string
          attempt_kind: string
          cancel_reason: string | null
          canceled_at: string | null
          canceled_by: string | null
          correct_count: number | null
          created_at: string
          deadline_at: string
          enrollment_id: string
          id: string
          score: number | null
          started_at: string
          status: Database["public"]["Enums"]["assessment_attempt_status"]
          submitted_at: string | null
          total_count: number | null
        }
        Insert: {
          assessment_id: string
          attempt_kind?: string
          cancel_reason?: string | null
          canceled_at?: string | null
          canceled_by?: string | null
          correct_count?: number | null
          created_at?: string
          deadline_at: string
          enrollment_id: string
          id?: string
          score?: number | null
          started_at?: string
          status?: Database["public"]["Enums"]["assessment_attempt_status"]
          submitted_at?: string | null
          total_count?: number | null
        }
        Update: {
          assessment_id?: string
          attempt_kind?: string
          cancel_reason?: string | null
          canceled_at?: string | null
          canceled_by?: string | null
          correct_count?: number | null
          created_at?: string
          deadline_at?: string
          enrollment_id?: string
          id?: string
          score?: number | null
          started_at?: string
          status?: Database["public"]["Enums"]["assessment_attempt_status"]
          submitted_at?: string | null
          total_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "assessment_attempts_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_attempts_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_eligible_students: {
        Row: {
          assessment_id: string
          computed_at: string
          enrollment_id: string
          id: string
        }
        Insert: {
          assessment_id: string
          computed_at?: string
          enrollment_id: string
          id?: string
        }
        Update: {
          assessment_id?: string
          computed_at?: string
          enrollment_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_eligible_students_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_eligible_students_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_exceptional_grants: {
        Row: {
          assessment_id: string
          created_at: string
          enrollment_id: string
          granted_by: string
          id: string
          justification: string
        }
        Insert: {
          assessment_id: string
          created_at?: string
          enrollment_id: string
          granted_by: string
          id?: string
          justification: string
        }
        Update: {
          assessment_id?: string
          created_at?: string
          enrollment_id?: string
          granted_by?: string
          id?: string
          justification?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_exceptional_grants_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_exceptional_grants_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_late_releases: {
        Row: {
          assessment_id: string
          created_at: string
          enrollment_id: string
          granted_by: string
          id: string
          reason: string
          source: string
          valid_until: string
        }
        Insert: {
          assessment_id: string
          created_at?: string
          enrollment_id: string
          granted_by: string
          id?: string
          reason: string
          source?: string
          valid_until: string
        }
        Update: {
          assessment_id?: string
          created_at?: string
          enrollment_id?: string
          granted_by?: string
          id?: string
          reason?: string
          source?: string
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_late_releases_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_late_releases_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_questions: {
        Row: {
          assessment_id: string
          order_index: number
          points: number
          question_id: string
        }
        Insert: {
          assessment_id: string
          order_index: number
          points: number
          question_id: string
        }
        Update: {
          assessment_id?: string
          order_index?: number
          points?: number
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_questions_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_questions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "question_bank"
            referencedColumns: ["id"]
          },
        ]
      }
      assessments: {
        Row: {
          answer_key_release_reason:
            | Database["public"]["Enums"]["answer_key_release_reason"]
            | null
          answer_key_released_at: string | null
          closes_at: string | null
          created_at: string
          duration_minutes: number
          id: string
          late_requests_until: string | null
          linked_assessment_id: string | null
          opens_at: string | null
          passing_grade: number
          questions_count: number
          season_volume_offering_id: string
          shuffle_options: boolean
          shuffle_questions: boolean
          status: Database["public"]["Enums"]["assessment_status"]
          title: string
          total_points: number
          type: Database["public"]["Enums"]["assessment_type"]
          updated_at: string
        }
        Insert: {
          answer_key_release_reason?:
            | Database["public"]["Enums"]["answer_key_release_reason"]
            | null
          answer_key_released_at?: string | null
          closes_at?: string | null
          created_at?: string
          duration_minutes?: number
          id?: string
          late_requests_until?: string | null
          linked_assessment_id?: string | null
          opens_at?: string | null
          passing_grade?: number
          questions_count?: number
          season_volume_offering_id: string
          shuffle_options?: boolean
          shuffle_questions?: boolean
          status?: Database["public"]["Enums"]["assessment_status"]
          title: string
          total_points?: number
          type: Database["public"]["Enums"]["assessment_type"]
          updated_at?: string
        }
        Update: {
          answer_key_release_reason?:
            | Database["public"]["Enums"]["answer_key_release_reason"]
            | null
          answer_key_released_at?: string | null
          closes_at?: string | null
          created_at?: string
          duration_minutes?: number
          id?: string
          late_requests_until?: string | null
          linked_assessment_id?: string | null
          opens_at?: string | null
          passing_grade?: number
          questions_count?: number
          season_volume_offering_id?: string
          shuffle_options?: boolean
          shuffle_questions?: boolean
          status?: Database["public"]["Enums"]["assessment_status"]
          title?: string
          total_points?: number
          type?: Database["public"]["Enums"]["assessment_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessments_linked_assessment_id_fkey"
            columns: ["linked_assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_season_volume_offering_id_fkey"
            columns: ["season_volume_offering_id"]
            isOneToOne: false
            referencedRelation: "season_volume_offerings"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_change_history: {
        Row: {
          attendance_record_id: string
          changed_at: string
          changed_by: string | null
          id: string
          justification: string | null
          new_minutes: number | null
          new_status: Database["public"]["Enums"]["attendance_status"] | null
          previous_minutes: number | null
          previous_status:
            | Database["public"]["Enums"]["attendance_status"]
            | null
        }
        Insert: {
          attendance_record_id: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          justification?: string | null
          new_minutes?: number | null
          new_status?: Database["public"]["Enums"]["attendance_status"] | null
          previous_minutes?: number | null
          previous_status?:
            | Database["public"]["Enums"]["attendance_status"]
            | null
        }
        Update: {
          attendance_record_id?: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          justification?: string | null
          new_minutes?: number | null
          new_status?: Database["public"]["Enums"]["attendance_status"] | null
          previous_minutes?: number | null
          previous_status?:
            | Database["public"]["Enums"]["attendance_status"]
            | null
        }
        Relationships: [
          {
            foreignKeyName: "attendance_change_history_attendance_record_id_fkey"
            columns: ["attendance_record_id"]
            isOneToOne: false
            referencedRelation: "attendance_records"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_declaration_windows: {
        Row: {
          closes_at: string
          created_at: string
          created_by: string | null
          enabled: boolean
          meeting_id: string
        }
        Insert: {
          closes_at: string
          created_at?: string
          created_by?: string | null
          enabled?: boolean
          meeting_id: string
        }
        Update: {
          closes_at?: string
          created_at?: string
          created_by?: string | null
          enabled?: boolean
          meeting_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_declaration_windows_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: true
            referencedRelation: "class_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_declarations: {
        Row: {
          declared_at: string
          enrollment_request_id: string | null
          id: string
          lessons: number[]
          meeting_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          student_id: string
        }
        Insert: {
          declared_at?: string
          enrollment_request_id?: string | null
          id?: string
          lessons?: number[]
          meeting_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          student_id: string
        }
        Update: {
          declared_at?: string
          enrollment_request_id?: string | null
          id?: string
          lessons?: number[]
          meeting_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_declarations_enrollment_request_id_fkey"
            columns: ["enrollment_request_id"]
            isOneToOne: false
            referencedRelation: "enrollment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_declarations_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "class_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_manual_entries: {
        Row: {
          created_at: string
          created_by: string | null
          enrollment_request_id: string | null
          id: string
          lessons: number[]
          makeup_for_meeting_id: string | null
          meeting_id: string
          note: string | null
          student_id: string | null
          unit_minutes: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          enrollment_request_id?: string | null
          id?: string
          lessons: number[]
          makeup_for_meeting_id?: string | null
          meeting_id: string
          note?: string | null
          student_id?: string | null
          unit_minutes?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          enrollment_request_id?: string | null
          id?: string
          lessons?: number[]
          makeup_for_meeting_id?: string | null
          meeting_id?: string
          note?: string | null
          student_id?: string | null
          unit_minutes?: number
        }
        Relationships: [
          {
            foreignKeyName: "attendance_manual_entries_enrollment_request_id_fkey"
            columns: ["enrollment_request_id"]
            isOneToOne: false
            referencedRelation: "enrollment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_manual_entries_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "class_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_qr_codes: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          token: string
          volume_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          token: string
          volume_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          token?: string
          volume_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_qr_codes_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: true
            referencedRelation: "volumes"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_records: {
        Row: {
          enrollment_id: string
          finalized_at: string | null
          id: string
          meeting_id: string
          observation: string | null
          recognized_minutes: number
          recorded_at: string
          recorded_by: string
          status: Database["public"]["Enums"]["attendance_status"]
          updated_at: string
        }
        Insert: {
          enrollment_id: string
          finalized_at?: string | null
          id?: string
          meeting_id: string
          observation?: string | null
          recognized_minutes?: number
          recorded_at?: string
          recorded_by: string
          status?: Database["public"]["Enums"]["attendance_status"]
          updated_at?: string
        }
        Update: {
          enrollment_id?: string
          finalized_at?: string | null
          id?: string
          meeting_id?: string
          observation?: string | null
          recognized_minutes?: number
          recorded_at?: string
          recorded_by?: string
          status?: Database["public"]["Enums"]["attendance_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_records_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_records_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "class_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          enrollment_request_id: string | null
          id: string
          justification: string
          lessons: number[]
          meeting_id: string
          status: string
          student_id: string
        }
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          enrollment_request_id?: string | null
          id?: string
          justification: string
          lessons: number[]
          meeting_id: string
          status?: string
          student_id: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          enrollment_request_id?: string | null
          id?: string
          justification?: string
          lessons?: number[]
          meeting_id?: string
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_requests_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "class_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_scan_failures: {
        Row: {
          code: string
          cpf_hash: string | null
          created_at: string
          enrollment_request_id: string | null
          had_location: boolean
          id: string
          message: string
          qr_code_id: string | null
          step: string
          student_id: string | null
          user_agent: string | null
        }
        Insert: {
          code: string
          cpf_hash?: string | null
          created_at?: string
          enrollment_request_id?: string | null
          had_location?: boolean
          id?: string
          message: string
          qr_code_id?: string | null
          step: string
          student_id?: string | null
          user_agent?: string | null
        }
        Update: {
          code?: string
          cpf_hash?: string | null
          created_at?: string
          enrollment_request_id?: string | null
          had_location?: boolean
          id?: string
          message?: string
          qr_code_id?: string | null
          step?: string
          student_id?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attendance_scan_failures_enrollment_request_id_fkey"
            columns: ["enrollment_request_id"]
            isOneToOne: false
            referencedRelation: "enrollment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_scan_failures_qr_code_id_fkey"
            columns: ["qr_code_id"]
            isOneToOne: false
            referencedRelation: "attendance_qr_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_scans: {
        Row: {
          block: number
          created_at: string
          enrollment_request_id: string | null
          id: string
          identified_by: string
          lesson_numbers: number[] | null
          lessons_credited: number
          lessons_total: number
          location_status: string
          makeup_for_meeting_id: string | null
          meeting_id: string
          qr_code_id: string
          recognized_minutes: number
          scanned_at: string
          self_declared: boolean
          student_id: string | null
          unit_minutes: number
        }
        Insert: {
          block: number
          created_at?: string
          enrollment_request_id?: string | null
          id?: string
          identified_by: string
          lesson_numbers?: number[] | null
          lessons_credited: number
          lessons_total: number
          location_status: string
          makeup_for_meeting_id?: string | null
          meeting_id: string
          qr_code_id: string
          recognized_minutes: number
          scanned_at?: string
          self_declared?: boolean
          student_id?: string | null
          unit_minutes?: number
        }
        Update: {
          block?: number
          created_at?: string
          enrollment_request_id?: string | null
          id?: string
          identified_by?: string
          lesson_numbers?: number[] | null
          lessons_credited?: number
          lessons_total?: number
          location_status?: string
          makeup_for_meeting_id?: string | null
          meeting_id?: string
          qr_code_id?: string
          recognized_minutes?: number
          scanned_at?: string
          self_declared?: boolean
          student_id?: string | null
          unit_minutes?: number
        }
        Relationships: [
          {
            foreignKeyName: "attendance_scans_enrollment_request_id_fkey"
            columns: ["enrollment_request_id"]
            isOneToOne: false
            referencedRelation: "enrollment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_scans_makeup_for_meeting_id_fkey"
            columns: ["makeup_for_meeting_id"]
            isOneToOne: false
            referencedRelation: "class_meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_scans_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "class_meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_scans_qr_code_id_fkey"
            columns: ["qr_code_id"]
            isOneToOne: false
            referencedRelation: "attendance_qr_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_settings: {
        Row: {
          id: boolean
          require_location: boolean
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: boolean
          require_location?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: boolean
          require_location?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      class_meeting_blocks: {
        Row: {
          class_meeting_id: string
          coordination_notes: string | null
          created_at: string
          end_time: string | null
          id: string
          module_id: string | null
          order_index: number
          room: string | null
          start_time: string | null
          status: Database["public"]["Enums"]["meeting_block_status"]
          teacher_id: string | null
          teacher_label: string | null
          updated_at: string
        }
        Insert: {
          class_meeting_id: string
          coordination_notes?: string | null
          created_at?: string
          end_time?: string | null
          id?: string
          module_id?: string | null
          order_index?: number
          room?: string | null
          start_time?: string | null
          status?: Database["public"]["Enums"]["meeting_block_status"]
          teacher_id?: string | null
          teacher_label?: string | null
          updated_at?: string
        }
        Update: {
          class_meeting_id?: string
          coordination_notes?: string | null
          created_at?: string
          end_time?: string | null
          id?: string
          module_id?: string | null
          order_index?: number
          room?: string | null
          start_time?: string | null
          status?: Database["public"]["Enums"]["meeting_block_status"]
          teacher_id?: string | null
          teacher_label?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_meeting_blocks_class_meeting_id_fkey"
            columns: ["class_meeting_id"]
            isOneToOne: false
            referencedRelation: "class_meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_meeting_blocks_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      class_meeting_reports: {
        Row: {
          attention_student_ids: string[]
          content_completed: string | null
          id: string
          meeting_id: string
          observation: string | null
          occurrences: string | null
          plan_change_notes: string | null
          plan_changed: boolean
          recurring_questions: string | null
          students_needing_attention: string | null
          submitted_at: string
          teacher_id: string
          updated_at: string
        }
        Insert: {
          attention_student_ids?: string[]
          content_completed?: string | null
          id?: string
          meeting_id: string
          observation?: string | null
          occurrences?: string | null
          plan_change_notes?: string | null
          plan_changed?: boolean
          recurring_questions?: string | null
          students_needing_attention?: string | null
          submitted_at?: string
          teacher_id: string
          updated_at?: string
        }
        Update: {
          attention_student_ids?: string[]
          content_completed?: string | null
          id?: string
          meeting_id?: string
          observation?: string | null
          occurrences?: string | null
          plan_change_notes?: string | null
          plan_changed?: boolean
          recurring_questions?: string | null
          students_needing_attention?: string | null
          submitted_at?: string
          teacher_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_meeting_reports_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "class_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      class_meetings: {
        Row: {
          academic_minutes: number
          break_minutes: number
          class_id: string
          created_at: string
          end_time: string | null
          id: string
          location: string | null
          location_id: string | null
          meeting_date: string | null
          room: string | null
          sequence: number
          start_time: string | null
          status: string
        }
        Insert: {
          academic_minutes: number
          break_minutes?: number
          class_id: string
          created_at?: string
          end_time?: string | null
          id?: string
          location?: string | null
          location_id?: string | null
          meeting_date?: string | null
          room?: string | null
          sequence: number
          start_time?: string | null
          status?: string
        }
        Update: {
          academic_minutes?: number
          break_minutes?: number
          class_id?: string
          created_at?: string
          end_time?: string | null
          id?: string
          location?: string | null
          location_id?: string | null
          meeting_date?: string | null
          room?: string | null
          sequence?: number
          start_time?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_meetings_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_meetings_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      class_templates: {
        Row: {
          academic_minutes_per_meeting: number
          break_minutes: number
          created_at: string
          end_time: string
          id: string
          meetings_count: number
          name: string
          slug: string
          start_time: string
          total_academic_minutes: number
          weekdays: string[]
        }
        Insert: {
          academic_minutes_per_meeting: number
          break_minutes?: number
          created_at?: string
          end_time: string
          id?: string
          meetings_count: number
          name: string
          slug: string
          start_time: string
          total_academic_minutes: number
          weekdays: string[]
        }
        Update: {
          academic_minutes_per_meeting?: number
          break_minutes?: number
          created_at?: string
          end_time?: string
          id?: string
          meetings_count?: number
          name?: string
          slug?: string
          start_time?: string
          total_academic_minutes?: number
          weekdays?: string[]
        }
        Relationships: []
      }
      classes: {
        Row: {
          capacity: number | null
          class_template_id: string
          created_at: string
          id: string
          location: string | null
          location_id: string | null
          name: string
          season_volume_offering_id: string
          status: string
          updated_at: string
        }
        Insert: {
          capacity?: number | null
          class_template_id: string
          created_at?: string
          id?: string
          location?: string | null
          location_id?: string | null
          name: string
          season_volume_offering_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          capacity?: number | null
          class_template_id?: string
          created_at?: string
          id?: string
          location?: string | null
          location_id?: string | null
          name?: string
          season_volume_offering_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "classes_class_template_id_fkey"
            columns: ["class_template_id"]
            isOneToOne: false
            referencedRelation: "class_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "classes_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "classes_season_volume_offering_id_fkey"
            columns: ["season_volume_offering_id"]
            isOneToOne: false
            referencedRelation: "season_volume_offerings"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_completions: {
        Row: {
          challenge_id: string
          enrollment_id: string
          practiced_at: string
          private_note: string | null
        }
        Insert: {
          challenge_id: string
          enrollment_id: string
          practiced_at?: string
          private_note?: string | null
        }
        Update: {
          challenge_id?: string
          enrollment_id?: string
          practiced_at?: string
          private_note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "challenge_completions_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "practice_challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_completions_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      content_access: {
        Row: {
          content_id: string
          first_opened_at: string
          last_opened_at: string
          opens_count: number
          student_id: string
        }
        Insert: {
          content_id: string
          first_opened_at?: string
          last_opened_at?: string
          opens_count?: number
          student_id: string
        }
        Update: {
          content_id?: string
          first_opened_at?: string
          last_opened_at?: string
          opens_count?: number
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_access_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "contents"
            referencedColumns: ["id"]
          },
        ]
      }
      content_files: {
        Row: {
          content_id: string
          created_at: string
          file_name: string
          file_url: string
          id: string
        }
        Insert: {
          content_id: string
          created_at?: string
          file_name: string
          file_url: string
          id?: string
        }
        Update: {
          content_id?: string
          created_at?: string
          file_name?: string
          file_url?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_files_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "contents"
            referencedColumns: ["id"]
          },
        ]
      }
      content_progress: {
        Row: {
          completed_at: string | null
          content_id: string
          enrollment_id: string
          id: string
          last_position_seconds: number | null
          percent: number
          started_at: string | null
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          content_id: string
          enrollment_id: string
          id?: string
          last_position_seconds?: number | null
          percent?: number
          started_at?: string | null
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          content_id?: string
          enrollment_id?: string
          id?: string
          last_position_seconds?: number | null
          percent?: number
          started_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_progress_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "contents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_progress_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      contents: {
        Row: {
          allow_download: boolean
          body: string | null
          classification: Database["public"]["Enums"]["content_classification"]
          created_at: string
          description: string | null
          estimated_minutes: number | null
          id: string
          lesson_id: string
          order_index: number
          status: Database["public"]["Enums"]["content_status"]
          title: string
          type: Database["public"]["Enums"]["content_type"]
          updated_at: string
          volume_id: string
        }
        Insert: {
          allow_download?: boolean
          body?: string | null
          classification?: Database["public"]["Enums"]["content_classification"]
          created_at?: string
          description?: string | null
          estimated_minutes?: number | null
          id?: string
          lesson_id: string
          order_index: number
          status?: Database["public"]["Enums"]["content_status"]
          title: string
          type: Database["public"]["Enums"]["content_type"]
          updated_at?: string
          volume_id: string
        }
        Update: {
          allow_download?: boolean
          body?: string | null
          classification?: Database["public"]["Enums"]["content_classification"]
          created_at?: string
          description?: string | null
          estimated_minutes?: number | null
          id?: string
          lesson_id?: string
          order_index?: number
          status?: Database["public"]["Enums"]["content_status"]
          title?: string
          type?: Database["public"]["Enums"]["content_type"]
          updated_at?: string
          volume_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contents_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contents_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: false
            referencedRelation: "volumes"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollment_requests: {
        Row: {
          consent_at: string
          cpf_encrypted: string
          cpf_hash: string
          cpf_last4: string
          created_at: string
          email: string
          full_name: string
          gr_network_slug: string | null
          has_gr: boolean | null
          id: string
          is_emaus_member: boolean | null
          is_other_church_member: boolean | null
          notes: string | null
          other_church_name: string | null
          phone: string
          prerequisite_declaration: string | null
          primary_schedule_slug: string
          primary_volume_slug: string
          privacy_terms_version: string
          protocol: string
          reviewed_at: string | null
          reviewed_by: string | null
          season_id: string
          secondary_schedule_slug: string | null
          secondary_volume_slug: string | null
          status: string
          student_id: string | null
          updated_at: string
          viewed_at: string | null
          viewed_by: string | null
          wants_second_volume: boolean
        }
        Insert: {
          consent_at: string
          cpf_encrypted: string
          cpf_hash: string
          cpf_last4: string
          created_at?: string
          email: string
          full_name: string
          gr_network_slug?: string | null
          has_gr?: boolean | null
          id?: string
          is_emaus_member?: boolean | null
          is_other_church_member?: boolean | null
          notes?: string | null
          other_church_name?: string | null
          phone: string
          prerequisite_declaration?: string | null
          primary_schedule_slug: string
          primary_volume_slug: string
          privacy_terms_version: string
          protocol: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          season_id: string
          secondary_schedule_slug?: string | null
          secondary_volume_slug?: string | null
          status?: string
          student_id?: string | null
          updated_at?: string
          viewed_at?: string | null
          viewed_by?: string | null
          wants_second_volume?: boolean
        }
        Update: {
          consent_at?: string
          cpf_encrypted?: string
          cpf_hash?: string
          cpf_last4?: string
          created_at?: string
          email?: string
          full_name?: string
          gr_network_slug?: string | null
          has_gr?: boolean | null
          id?: string
          is_emaus_member?: boolean | null
          is_other_church_member?: boolean | null
          notes?: string | null
          other_church_name?: string | null
          phone?: string
          prerequisite_declaration?: string | null
          primary_schedule_slug?: string
          primary_volume_slug?: string
          privacy_terms_version?: string
          protocol?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          season_id?: string
          secondary_schedule_slug?: string | null
          secondary_volume_slug?: string | null
          status?: string
          student_id?: string | null
          updated_at?: string
          viewed_at?: string | null
          viewed_by?: string | null
          wants_second_volume?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "enrollment_requests_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollment_turma_capacity: {
        Row: {
          capacity: number
          created_at: string
          id: string
          schedule_slug: string
          season_id: string
          updated_at: string
          volume_slug: string
        }
        Insert: {
          capacity: number
          created_at?: string
          id?: string
          schedule_slug: string
          season_id: string
          updated_at?: string
          volume_slug: string
        }
        Update: {
          capacity?: number
          created_at?: string
          id?: string
          schedule_slug?: string
          season_id?: string
          updated_at?: string
          volume_slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollment_turma_capacity_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollments: {
        Row: {
          authorized_at: string
          authorized_by: string
          class_id: string
          created_at: string
          final_attendance_percent: number | null
          final_grade: number | null
          id: string
          season_volume_offering_id: string
          status: string
          student_id: string
          updated_at: string
        }
        Insert: {
          authorized_at?: string
          authorized_by: string
          class_id: string
          created_at?: string
          final_attendance_percent?: number | null
          final_grade?: number | null
          id?: string
          season_volume_offering_id: string
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          authorized_at?: string
          authorized_by?: string
          class_id?: string
          created_at?: string
          final_attendance_percent?: number | null
          final_grade?: number | null
          id?: string
          season_volume_offering_id?: string
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_season_volume_offering_id_fkey"
            columns: ["season_volume_offering_id"]
            isOneToOne: false
            referencedRelation: "season_volume_offerings"
            referencedColumns: ["id"]
          },
        ]
      }
      graduation_audit: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          detail: Json
          edition_id: string | null
          id: number
          student_id: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          detail?: Json
          edition_id?: string | null
          id?: number
          student_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          detail?: Json
          edition_id?: string | null
          id?: number
          student_id?: string | null
        }
        Relationships: []
      }
      graduation_contacts: {
        Row: {
          channel: string
          contacted_at: string
          contacted_by: string | null
          created_at: string
          due_date: string | null
          edition_id: string
          id: string
          message_text: string | null
          next_step: string | null
          requirement_key: string | null
          response: string | null
          student_id: string
          summary: string | null
        }
        Insert: {
          channel: string
          contacted_at?: string
          contacted_by?: string | null
          created_at?: string
          due_date?: string | null
          edition_id: string
          id?: string
          message_text?: string | null
          next_step?: string | null
          requirement_key?: string | null
          response?: string | null
          student_id: string
          summary?: string | null
        }
        Update: {
          channel?: string
          contacted_at?: string
          contacted_by?: string | null
          created_at?: string
          due_date?: string | null
          edition_id?: string
          id?: string
          message_text?: string | null
          next_step?: string | null
          requirement_key?: string | null
          response?: string | null
          student_id?: string
          summary?: string | null
        }
        Relationships: []
      }
      graduation_editions: {
        Row: {
          contact_name: string | null
          contact_phone: string | null
          signups_open: boolean
          address: string | null
          created_at: string
          created_by: string | null
          event_date: string | null
          event_name: string | null
          event_time: string | null
          id: string
          instructions: string | null
          invite_message: string | null
          location_name: string | null
          name: string
          published_at: string | null
          published_by: string | null
          rsvp_deadline: string | null
          season_id: string
          status: string
          updated_at: string
        }
        Insert: {
          contact_name?: string | null
          contact_phone?: string | null
          signups_open?: boolean
          address?: string | null
          created_at?: string
          created_by?: string | null
          event_date?: string | null
          event_name?: string | null
          event_time?: string | null
          id?: string
          instructions?: string | null
          invite_message?: string | null
          location_name?: string | null
          name: string
          published_at?: string | null
          published_by?: string | null
          rsvp_deadline?: string | null
          season_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          contact_name?: string | null
          contact_phone?: string | null
          signups_open?: boolean
          address?: string | null
          created_at?: string
          created_by?: string | null
          event_date?: string | null
          event_name?: string | null
          event_time?: string | null
          id?: string
          instructions?: string | null
          invite_message?: string | null
          location_name?: string | null
          name?: string
          published_at?: string | null
          published_by?: string | null
          rsvp_deadline?: string | null
          season_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      graduation_follow_ups: {
        Row: {
          contact_status: string
          created_at: string
          due_date: string | null
          edition_id: string
          id: string
          next_step: string | null
          notes: string | null
          requirement_key: string
          responsible_id: string | null
          student_id: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          contact_status?: string
          created_at?: string
          due_date?: string | null
          edition_id: string
          id?: string
          next_step?: string | null
          notes?: string | null
          requirement_key?: string
          responsible_id?: string | null
          student_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          contact_status?: string
          created_at?: string
          due_date?: string | null
          edition_id?: string
          id?: string
          next_step?: string | null
          notes?: string | null
          requirement_key?: string
          responsible_id?: string | null
          student_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      graduation_history_records: {
        Row: {
          evidence: string
          id: string
          origin: string
          revoke_reason: string | null
          revoked_at: string | null
          revoked_by: string | null
          season_label: string | null
          student_id: string
          validated_at: string
          validated_by: string
          volume_slug: string
        }
        Insert: {
          evidence: string
          id?: string
          origin: string
          revoke_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          season_label?: string | null
          student_id: string
          validated_at?: string
          validated_by: string
          volume_slug: string
        }
        Update: {
          evidence?: string
          id?: string
          origin?: string
          revoke_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          season_label?: string | null
          student_id?: string
          validated_at?: string
          validated_by?: string
          volume_slug?: string
        }
        Relationships: []
      }
      graduation_participants: {
        Row: {
          added_by: string | null
          added_reason: string
          attendance_recorded_at: string | null
          attendance_recorded_by: string | null
          ceremony_attendance: string
          certificate_name: string | null
          certificate_name_checked_at: string | null
          certificate_name_checked_by: string | null
          created_at: string
          edition_id: string
          id: string
          invited_at: string | null
          invited_by: string | null
          invited_status: string | null
          response: string
          response_channel: string | null
          response_recorded_by: string | null
          response_source: string | null
          responded_at: string | null
          student_id: string
          updated_at: string
        }
        Insert: {
          added_by?: string | null
          added_reason?: string
          attendance_recorded_at?: string | null
          attendance_recorded_by?: string | null
          ceremony_attendance?: string
          certificate_name?: string | null
          certificate_name_checked_at?: string | null
          certificate_name_checked_by?: string | null
          created_at?: string
          edition_id: string
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          invited_status?: string | null
          response?: string
          response_channel?: string | null
          response_recorded_by?: string | null
          response_source?: string | null
          responded_at?: string | null
          student_id: string
          updated_at?: string
        }
        Update: {
          added_by?: string | null
          added_reason?: string
          attendance_recorded_at?: string | null
          attendance_recorded_by?: string | null
          ceremony_attendance?: string
          certificate_name?: string | null
          certificate_name_checked_at?: string | null
          certificate_name_checked_by?: string | null
          created_at?: string
          edition_id?: string
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          invited_status?: string | null
          response?: string
          response_channel?: string | null
          response_recorded_by?: string | null
          response_source?: string | null
          responded_at?: string | null
          student_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      graduation_share_links: {
        Row: {
          created_at: string
          created_by: string | null
          edition_id: string
          id: string
          revoked_at: string | null
          token_hash: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          edition_id: string
          id?: string
          revoked_at?: string | null
          token_hash: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          edition_id?: string
          id?: string
          revoked_at?: string | null
          token_hash?: string
        }
        Relationships: []
      }
      graduation_signups: {
        Row: {
          participation: string
          caminho_when: string | null
          cpf_hash: string | null
          cpf_last4: string | null
          created_at: string
          edition_id: string
          enrollment_request_id: string | null
          essencia_when: string | null
          full_name: string
          id: string
          note: string | null
          origin: string
          pendencies: string[]
          phone: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          student_id: string | null
          updated_at: string
          voz_when: string | null
        }
        Insert: {
          participation?: string
          caminho_when?: string | null
          cpf_hash?: string | null
          cpf_last4?: string | null
          created_at?: string
          edition_id: string
          enrollment_request_id?: string | null
          essencia_when?: string | null
          full_name: string
          id?: string
          note?: string | null
          origin: string
          pendencies?: string[]
          phone: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status: string
          student_id?: string | null
          updated_at?: string
          voz_when?: string | null
        }
        Update: {
          participation?: string
          caminho_when?: string | null
          cpf_hash?: string | null
          cpf_last4?: string | null
          created_at?: string
          edition_id?: string
          enrollment_request_id?: string | null
          essencia_when?: string | null
          full_name?: string
          id?: string
          note?: string | null
          origin?: string
          pendencies?: string[]
          phone?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          student_id?: string | null
          updated_at?: string
          voz_when?: string | null
        }
        Relationships: []
      }
      help_requests: {
        Row: {
          cpf_hash: string
          cpf_last4: string
          created_at: string
          enrollment_request_id: string | null
          full_name: string
          id: string
          message: string | null
          phone: string
          problems: string[]
          resolved_at: string | null
          resolved_by: string | null
          status: string
          student_id: string | null
          wanted_schedule_slug: string | null
          wanted_volume_slug: string | null
        }
        Insert: {
          cpf_hash: string
          cpf_last4: string
          created_at?: string
          enrollment_request_id?: string | null
          full_name: string
          id?: string
          message?: string | null
          phone: string
          problems?: string[]
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          student_id?: string | null
          wanted_schedule_slug?: string | null
          wanted_volume_slug?: string | null
        }
        Update: {
          cpf_hash?: string
          cpf_last4?: string
          created_at?: string
          enrollment_request_id?: string | null
          full_name?: string
          id?: string
          message?: string | null
          phone?: string
          problems?: string[]
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          student_id?: string | null
          wanted_schedule_slug?: string | null
          wanted_volume_slug?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "help_requests_enrollment_request_id_fkey"
            columns: ["enrollment_request_id"]
            isOneToOne: false
            referencedRelation: "enrollment_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      import_rows: {
        Row: {
          created_at: string
          created_enrollment_id: string | null
          created_user_id: string | null
          errors: string[]
          id: string
          import_id: string
          raw_data: Json
          row_number: number
          status: string
        }
        Insert: {
          created_at?: string
          created_enrollment_id?: string | null
          created_user_id?: string | null
          errors?: string[]
          id?: string
          import_id: string
          raw_data: Json
          row_number: number
          status?: string
        }
        Update: {
          created_at?: string
          created_enrollment_id?: string | null
          created_user_id?: string | null
          errors?: string[]
          id?: string
          import_id?: string
          raw_data?: Json
          row_number?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "import_rows_created_enrollment_id_fkey"
            columns: ["created_enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "import_rows_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "imports"
            referencedColumns: ["id"]
          },
        ]
      }
      imports: {
        Row: {
          class_id: string | null
          created_at: string
          created_by: string
          error_rows: number
          file_name: string
          id: string
          season_volume_offering_id: string | null
          status: string
          success_rows: number
          total_rows: number
          type: string
          updated_at: string
        }
        Insert: {
          class_id?: string | null
          created_at?: string
          created_by: string
          error_rows?: number
          file_name: string
          id?: string
          season_volume_offering_id?: string | null
          status?: string
          success_rows?: number
          total_rows?: number
          type?: string
          updated_at?: string
        }
        Update: {
          class_id?: string | null
          created_at?: string
          created_by?: string
          error_rows?: number
          file_name?: string
          id?: string
          season_volume_offering_id?: string | null
          status?: string
          success_rows?: number
          total_rows?: number
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "imports_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imports_season_volume_offering_id_fkey"
            columns: ["season_volume_offering_id"]
            isOneToOne: false
            referencedRelation: "season_volume_offerings"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted_at: string | null
          channel: string
          class_ids: string[]
          consumed_at: string | null
          email: string
          enrollment_request_id: string | null
          id: string
          initial_email_sent_at: string | null
          intended_full_name: string | null
          intended_role_id: string
          invited_at: string
          invited_by: string
          last_sent_at: string | null
          meeting_block_ids: string[]
          phone: string | null
          purpose: string | null
          reminder_stage: string
          revoked_at: string | null
          revoked_by: string | null
          status: Database["public"]["Enums"]["invitation_status"]
          token_expires_at: string | null
          token_hash: string | null
          use_access_code: boolean
        }
        Insert: {
          accepted_at?: string | null
          channel?: string
          class_ids?: string[]
          consumed_at?: string | null
          email: string
          enrollment_request_id?: string | null
          id?: string
          initial_email_sent_at?: string | null
          intended_full_name?: string | null
          intended_role_id: string
          invited_at?: string
          invited_by: string
          last_sent_at?: string | null
          meeting_block_ids?: string[]
          phone?: string | null
          purpose?: string | null
          reminder_stage?: string
          revoked_at?: string | null
          revoked_by?: string | null
          status?: Database["public"]["Enums"]["invitation_status"]
          token_expires_at?: string | null
          token_hash?: string | null
          use_access_code?: boolean
        }
        Update: {
          accepted_at?: string | null
          channel?: string
          class_ids?: string[]
          consumed_at?: string | null
          email?: string
          enrollment_request_id?: string | null
          id?: string
          initial_email_sent_at?: string | null
          intended_full_name?: string | null
          intended_role_id?: string
          invited_at?: string
          invited_by?: string
          last_sent_at?: string | null
          meeting_block_ids?: string[]
          phone?: string | null
          purpose?: string | null
          reminder_stage?: string
          revoked_at?: string | null
          revoked_by?: string | null
          status?: Database["public"]["Enums"]["invitation_status"]
          token_expires_at?: string | null
          token_hash?: string | null
          use_access_code?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "invitations_enrollment_request_id_fkey"
            columns: ["enrollment_request_id"]
            isOneToOne: false
            referencedRelation: "enrollment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_intended_role_id_fkey"
            columns: ["intended_role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          created_at: string
          id: string
          module_id: string
          name: string
          objectives: string | null
          order_index: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          module_id: string
          name: string
          objectives?: string | null
          order_index: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          module_id?: string
          name?: string
          objectives?: string | null
          order_index?: number
          updated_at?: string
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
      locations: {
        Row: {
          address: string | null
          arrival_minutes_before: number | null
          attendance_radius_meters: number
          coordination_contact: string | null
          created_at: string
          entry_instructions: string | null
          id: string
          latitude: number | null
          longitude: number | null
          name: string
          parking_instructions: string | null
          resources: string[]
          updated_at: string
        }
        Insert: {
          address?: string | null
          arrival_minutes_before?: number | null
          attendance_radius_meters?: number
          coordination_contact?: string | null
          created_at?: string
          entry_instructions?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          name: string
          parking_instructions?: string | null
          resources?: string[]
          updated_at?: string
        }
        Update: {
          address?: string | null
          arrival_minutes_before?: number | null
          attendance_radius_meters?: number
          coordination_contact?: string | null
          created_at?: string
          entry_instructions?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string
          parking_instructions?: string | null
          resources?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      modules: {
        Row: {
          academic_hours: number | null
          created_at: string
          id: string
          name: string
          order_index: number
          updated_at: string
          volume_id: string
        }
        Insert: {
          academic_hours?: number | null
          created_at?: string
          id?: string
          name: string
          order_index: number
          updated_at?: string
          volume_id: string
        }
        Update: {
          academic_hours?: number | null
          created_at?: string
          id?: string
          name?: string
          order_index?: number
          updated_at?: string
          volume_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "modules_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: false
            referencedRelation: "volumes"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          action: string
          created_at: string
          description: string | null
          id: string
          resource: string
        }
        Insert: {
          action: string
          created_at?: string
          description?: string | null
          id?: string
          resource: string
        }
        Update: {
          action?: string
          created_at?: string
          description?: string | null
          id?: string
          resource?: string
        }
        Relationships: []
      }
      practice_challenges: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          author_id: string | null
          created_at: string
          external_ref: string | null
          id: string
          lesson_id: string
          prompt: string
          status: string
          updated_at: string
          version: number
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          author_id?: string | null
          created_at?: string
          external_ref?: string | null
          id?: string
          lesson_id: string
          prompt: string
          status?: string
          updated_at?: string
          version?: number
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          author_id?: string | null
          created_at?: string
          external_ref?: string | null
          id?: string
          lesson_id?: string
          prompt?: string
          status?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "practice_challenges_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      prerequisite_exceptions: {
        Row: {
          authorized_by: string
          created_at: string
          id: string
          justification: string
          missing_prerequisite_volume_id: string
          student_id: string
          volume_id: string
        }
        Insert: {
          authorized_by: string
          created_at?: string
          id?: string
          justification: string
          missing_prerequisite_volume_id: string
          student_id: string
          volume_id: string
        }
        Update: {
          authorized_by?: string
          created_at?: string
          id?: string
          justification?: string
          missing_prerequisite_volume_id?: string
          student_id?: string
          volume_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prerequisite_exceptions_missing_prerequisite_volume_id_fkey"
            columns: ["missing_prerequisite_volume_id"]
            isOneToOne: false
            referencedRelation: "volumes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prerequisite_exceptions_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: false
            referencedRelation: "volumes"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          access_code: string | null
          birth_date: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          is_demo: boolean
          last_access_at: string | null
          onboarding_completed_at: string | null
          phone: string | null
          photo_url: string | null
          status: Database["public"]["Enums"]["profile_status"]
          updated_at: string
        }
        Insert: {
          access_code?: string | null
          birth_date?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id: string
          is_demo?: boolean
          last_access_at?: string | null
          onboarding_completed_at?: string | null
          phone?: string | null
          photo_url?: string | null
          status?: Database["public"]["Enums"]["profile_status"]
          updated_at?: string
        }
        Update: {
          access_code?: string | null
          birth_date?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          is_demo?: boolean
          last_access_at?: string | null
          onboarding_completed_at?: string | null
          phone?: string | null
          photo_url?: string | null
          status?: Database["public"]["Enums"]["profile_status"]
          updated_at?: string
        }
        Relationships: []
      }
      question_bank: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          author_id: string | null
          bible_reference: string | null
          created_at: string
          difficulty: string
          explanation: string | null
          external_ref: string | null
          id: string
          lesson_id: string | null
          module_id: string | null
          prompt: string
          selection_mode: string
          status: string
          topic: string | null
          type: Database["public"]["Enums"]["question_type"]
          updated_at: string
          version: number
          volume_id: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          author_id?: string | null
          bible_reference?: string | null
          created_at?: string
          difficulty?: string
          explanation?: string | null
          external_ref?: string | null
          id?: string
          lesson_id?: string | null
          module_id?: string | null
          prompt: string
          selection_mode?: string
          status?: string
          topic?: string | null
          type: Database["public"]["Enums"]["question_type"]
          updated_at?: string
          version?: number
          volume_id?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          author_id?: string | null
          bible_reference?: string | null
          created_at?: string
          difficulty?: string
          explanation?: string | null
          external_ref?: string | null
          id?: string
          lesson_id?: string | null
          module_id?: string | null
          prompt?: string
          selection_mode?: string
          status?: string
          topic?: string | null
          type?: Database["public"]["Enums"]["question_type"]
          updated_at?: string
          version?: number
          volume_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_bank_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_bank_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_bank_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: false
            referencedRelation: "volumes"
            referencedColumns: ["id"]
          },
        ]
      }
      question_options: {
        Row: {
          id: string
          is_correct: boolean
          label: string
          order_index: number
          question_id: string
        }
        Insert: {
          id?: string
          is_correct?: boolean
          label: string
          order_index: number
          question_id: string
        }
        Update: {
          id?: string
          is_correct?: boolean
          label?: string
          order_index?: number
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_options_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "question_bank"
            referencedColumns: ["id"]
          },
        ]
      }
      recovery_path_items: {
        Row: {
          activity_id: string | null
          assessment_id: string
          content_id: string | null
          created_at: string
          id: string
          order_index: number
        }
        Insert: {
          activity_id?: string | null
          assessment_id: string
          content_id?: string | null
          created_at?: string
          id?: string
          order_index: number
        }
        Update: {
          activity_id?: string | null
          assessment_id?: string
          content_id?: string | null
          created_at?: string
          id?: string
          order_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "recovery_path_items_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recovery_path_items_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recovery_path_items_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "contents"
            referencedColumns: ["id"]
          },
        ]
      }
      release_rules: {
        Row: {
          content_id: string
          created_at: string
          id: string
          release_at: string | null
          released_manually: boolean
          required_activity_id: string | null
          required_content_id: string | null
          required_meeting_id: string | null
          type: Database["public"]["Enums"]["release_rule_type"]
          updated_at: string
        }
        Insert: {
          content_id: string
          created_at?: string
          id?: string
          release_at?: string | null
          released_manually?: boolean
          required_activity_id?: string | null
          required_content_id?: string | null
          required_meeting_id?: string | null
          type: Database["public"]["Enums"]["release_rule_type"]
          updated_at?: string
        }
        Update: {
          content_id?: string
          created_at?: string
          id?: string
          release_at?: string | null
          released_manually?: boolean
          required_activity_id?: string | null
          required_content_id?: string | null
          required_meeting_id?: string | null
          type?: Database["public"]["Enums"]["release_rule_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "release_rules_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "contents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "release_rules_required_activity_id_fkey"
            columns: ["required_activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "release_rules_required_content_id_fkey"
            columns: ["required_content_id"]
            isOneToOne: false
            referencedRelation: "contents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "release_rules_required_meeting_id_fkey"
            columns: ["required_meeting_id"]
            isOneToOne: false
            referencedRelation: "class_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          created_at: string
          permission_id: string
          role_id: string
        }
        Insert: {
          created_at?: string
          permission_id: string
          role_id: string
        }
        Update: {
          created_at?: string
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          slug: Database["public"]["Enums"]["role_slug"]
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          slug: Database["public"]["Enums"]["role_slug"]
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          slug?: Database["public"]["Enums"]["role_slug"]
        }
        Relationships: []
      }
      season_volume_offerings: {
        Row: {
          academic_settings: Json
          assessment_close_at: string | null
          assessment_open_at: string | null
          created_at: string
          id: string
          recovery_close_at: string | null
          recovery_open_at: string | null
          season_id: string
          status: string
          updated_at: string
          volume_id: string
        }
        Insert: {
          academic_settings?: Json
          assessment_close_at?: string | null
          assessment_open_at?: string | null
          created_at?: string
          id?: string
          recovery_close_at?: string | null
          recovery_open_at?: string | null
          season_id: string
          status?: string
          updated_at?: string
          volume_id: string
        }
        Update: {
          academic_settings?: Json
          assessment_close_at?: string | null
          assessment_open_at?: string | null
          created_at?: string
          id?: string
          recovery_close_at?: string | null
          recovery_open_at?: string | null
          season_id?: string
          status?: string
          updated_at?: string
          volume_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "season_volume_offerings_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_volume_offerings_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: false
            referencedRelation: "volumes"
            referencedColumns: ["id"]
          },
        ]
      }
      seasons: {
        Row: {
          created_at: string
          ends_on: string | null
          id: string
          name: string
          require_class_report: boolean
          require_class_report_changed_at: string | null
          require_class_report_changed_by: string | null
          starts_on: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          ends_on?: string | null
          id?: string
          name: string
          require_class_report?: boolean
          require_class_report_changed_at?: string | null
          require_class_report_changed_by?: string | null
          starts_on?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          ends_on?: string | null
          id?: string
          name?: string
          require_class_report?: boolean
          require_class_report_changed_at?: string | null
          require_class_report_changed_by?: string | null
          starts_on?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      student_weekly_goals: {
        Row: {
          enabled: boolean
          student_id: string
          target: number
          updated_at: string
        }
        Insert: {
          enabled?: boolean
          student_id: string
          target?: number
          updated_at?: string
        }
        Update: {
          enabled?: boolean
          student_id?: string
          target?: number
          updated_at?: string
        }
        Relationships: []
      }
      teacher_calendar_tokens: {
        Row: {
          created_at: string
          teacher_id: string
          token_hash: string
        }
        Insert: {
          created_at?: string
          teacher_id: string
          token_hash: string
        }
        Update: {
          created_at?: string
          teacher_id?: string
          token_hash?: string
        }
        Relationships: []
      }
      teacher_assignments: {
        Row: {
          class_id: string
          created_at: string
          function: string
          id: string
          meeting_id: string | null
          module_id: string | null
          teacher_id: string
        }
        Insert: {
          class_id: string
          created_at?: string
          function?: string
          id?: string
          meeting_id?: string | null
          module_id?: string | null
          teacher_id: string
        }
        Update: {
          class_id?: string
          created_at?: string
          function?: string
          id?: string
          meeting_id?: string | null
          module_id?: string | null
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_assignments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_assignments_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "class_meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_assignments_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      video_contents: {
        Row: {
          content_id: string
          duration_seconds: number | null
          min_percent: number
          thumbnail_url: string | null
          youtube_video_id: string
        }
        Insert: {
          content_id: string
          duration_seconds?: number | null
          min_percent?: number
          thumbnail_url?: string | null
          youtube_video_id: string
        }
        Update: {
          content_id?: string
          duration_seconds?: number | null
          min_percent?: number
          thumbnail_url?: string | null
          youtube_video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_contents_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: true
            referencedRelation: "contents"
            referencedColumns: ["id"]
          },
        ]
      }
      volume_prerequisites: {
        Row: {
          created_at: string
          prerequisite_volume_id: string
          volume_id: string
        }
        Insert: {
          created_at?: string
          prerequisite_volume_id: string
          volume_id: string
        }
        Update: {
          created_at?: string
          prerequisite_volume_id?: string
          volume_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "volume_prerequisites_prerequisite_volume_id_fkey"
            columns: ["prerequisite_volume_id"]
            isOneToOne: false
            referencedRelation: "volumes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volume_prerequisites_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: false
            referencedRelation: "volumes"
            referencedColumns: ["id"]
          },
        ]
      }
      volume_whatsapp_group_emails: {
        Row: {
          email: string
          sent_at: string
          student_id: string
          volume_id: string
        }
        Insert: {
          email: string
          sent_at?: string
          student_id: string
          volume_id: string
        }
        Update: {
          email?: string
          sent_at?: string
          student_id?: string
          volume_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "volume_whatsapp_group_emails_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: false
            referencedRelation: "volumes"
            referencedColumns: ["id"]
          },
        ]
      }
      volume_whatsapp_groups: {
        Row: {
          invite_url: string
          updated_at: string
          volume_id: string
        }
        Insert: {
          invite_url: string
          updated_at?: string
          volume_id: string
        }
        Update: {
          invite_url?: string
          updated_at?: string
          volume_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "volume_whatsapp_groups_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: true
            referencedRelation: "volumes"
            referencedColumns: ["id"]
          },
        ]
      }
      volumes: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          id: string
          name: string
          order_index: number
          presencial_hours: number
          slug: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          name: string
          order_index: number
          presencial_hours?: number
          slug: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          order_index?: number
          presencial_hours?: number
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calendar_feed_lessons: {
        Args: { p_token: string }
        Returns: {
          block_id: string
          meeting_date: string
          start_time: string
          end_time: string
          module_name: string | null
          volume_name: string
          class_name: string
          location_text: string | null
          room: string | null
          block_status: string
        }[]
      }
      can_write_class_report: {
        Args: { p_meeting_id: string }
        Returns: boolean
      }
      cancel_attendance_request: {
        Args: { p_request_id: string }
        Returns: undefined
      }
      request_attendance: {
        Args: { p_meeting_id: string; p_lessons: number[]; p_justification: string }
        Returns: undefined
      }
      data_quality_report: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      delete_enrollment_request: {
        Args: { p_id: string }
        Returns: undefined
      }
      duplicate_account_blocker: {
        Args: { p_profile_id: string }
        Returns: string
      }
      audit_admin_action: {
        Args: { p_action: string; p_entity: string; p_entity_id: string; p_detail: Json }
        Returns: undefined
      }
      declare_attendance: {
        Args: { p_meeting_id: string; p_lessons: number[] }
        Returns: undefined
      }
      attendance_credits: {
        Args: { p_class_id?: string }
        Returns: {
          person_key: string
          meeting_id: string
          counts_for_meeting_id: string
          lessons: number[] | null
          minutes: number
          source: string
          location_status: string | null
        }[]
      }
      class_journey_stats: {
        Args: { p_class_id: string }
        Returns: Json
      }
      class_meeting_subjects: {
        Args: { p_class_id: string }
        Returns: {
          meeting_id: string
          start_time: string
          end_time: string
          subject: string | null
        }[]
      }
      class_roster: {
        Args: { p_class_id: string }
        Returns: {
          person_key: string
          request_id: string | null
          student_id: string | null
          enrollment_id: string | null
          full_name: string
          email: string | null
          phone: string | null
          cpf_last4: string | null
          stage: string
        }[]
      }
      coordination_student_access: {
        Args: Record<PropertyKey, never>
        Returns: {
          request_id: string
          person_key: string
          full_name: string
          email: string
          phone: string
          volume_slug: string
          schedule_slug: string
          student_id: string | null
          last_sign_in_at: string | null
          materials_opened: number
          last_material_at: string | null
        }[]
      }
      record_content_open: {
        Args: { p_content_id: string }
        Returns: undefined
      }
      check_activity_answer: {
        Args: { p_attempt_id: string; p_question_id: string }
        Returns: Json
      }
      get_activity_attempt_answers: {
        Args: { p_attempt_id: string }
        Returns: Json
      }
      save_activity_answer: {
        Args: { p_attempt_id: string; p_question_id: string; p_selected: string[] }
        Returns: undefined
      }
      check_rate_limit: {
        Args: { p_bucket: string; p_max_hits: number; p_window_seconds: number }
        Returns: boolean
      }
      claim_job: {
        Args: { p_types?: string[]; p_worker: string }
        Returns: unknown
        SetofOptions: {
          from: "*"
          to: "jobs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      complete_job: { Args: { p_job_id: string }; Returns: undefined }
      create_class_with_meetings: {
        Args: {
          p_capacity?: number
          p_class_template_id: string
          p_location?: string
          p_name: string
          p_season_volume_offering_id: string
        }
        Returns: {
          capacity: number | null
          class_template_id: string
          created_at: string
          id: string
          location: string | null
          location_id: string | null
          name: string
          season_volume_offering_id: string
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "classes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      current_profile_is_active: { Args: never; Returns: boolean }
      enqueue_job: {
        Args: {
          p_available_at?: string
          p_idempotency_key?: string
          p_max_attempts?: number
          p_payload: Json
          p_type: string
        }
        Returns: unknown
        SetofOptions: {
          from: "*"
          to: "jobs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      evaluate_answer_key_release: { Args: never; Returns: number }
      expire_assessment_attempts: { Args: never; Returns: number }
      fail_job: {
        Args: { p_error: string; p_job_id: string; p_retry?: boolean }
        Returns: undefined
      }
      finalize_assessment_attempt: {
        Args: { p_attempt_id: string }
        Returns: {
          assessment_id: string
          attempt_kind: string
          cancel_reason: string | null
          canceled_at: string | null
          canceled_by: string | null
          correct_count: number | null
          created_at: string
          deadline_at: string
          enrollment_id: string
          id: string
          score: number | null
          started_at: string
          status: Database["public"]["Enums"]["assessment_attempt_status"]
          submitted_at: string | null
          total_count: number | null
        }
        SetofOptions: {
          from: "*"
          to: "assessment_attempts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      finalize_attendance: {
        Args: { p_meeting_id: string }
        Returns: undefined
      }
      get_activity_questions_for_attempt: {
        Args: { p_attempt_id: string }
        Returns: Json
      }
      get_assessment_attempt_questions: {
        Args: { p_attempt_id: string }
        Returns: Json
      }
      get_assessment_attempt_review: {
        Args: { p_attempt_id: string }
        Returns: Json
      }
      has_active_enrollment_in_offering: {
        Args: { p_offering_id: string }
        Returns: boolean
      }
      graduation_respond: {
        Args: { p_edition_id: string; p_response: string }
        Returns: Json
      }
      has_active_enrollment_in_volume: {
        Args: { p_volume_id: string }
        Returns: boolean
      }
      has_role: {
        Args: { check_role: Database["public"]["Enums"]["role_slug"] }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      is_recovery_path_completed: {
        Args: { p_assessment_id: string; p_enrollment_id: string }
        Returns: boolean
      }
      is_teacher_assigned_to_class: {
        Args: { p_class_id: string }
        Returns: boolean
      }
      log_enrollment_admin_action: {
        Args: { p_action: string; p_entity_id: string; p_new_value: Json }
        Returns: undefined
      }
      request_late_release: {
        Args: { p_assessment_id: string; p_reason: string }
        Returns: {
          assessment_id: string
          created_at: string
          enrollment_id: string
          granted_by: string
          id: string
          reason: string
          source: string
          valid_until: string
        }
        SetofOptions: {
          from: "*"
          to: "assessment_late_releases"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_late_requests_window: {
        Args: { p_assessment_id: string; p_until: string }
        Returns: {
          answer_key_release_reason:
            | Database["public"]["Enums"]["answer_key_release_reason"]
            | null
          answer_key_released_at: string | null
          closes_at: string | null
          created_at: string
          duration_minutes: number
          id: string
          late_requests_until: string | null
          linked_assessment_id: string | null
          opens_at: string | null
          passing_grade: number
          questions_count: number
          season_volume_offering_id: string
          shuffle_options: boolean
          shuffle_questions: boolean
          status: Database["public"]["Enums"]["assessment_status"]
          title: string
          total_points: number
          type: Database["public"]["Enums"]["assessment_type"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "assessments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      publish_assessment: {
        Args: { p_assessment_id: string }
        Returns: {
          answer_key_release_reason:
            | Database["public"]["Enums"]["answer_key_release_reason"]
            | null
          answer_key_released_at: string | null
          closes_at: string | null
          created_at: string
          duration_minutes: number
          id: string
          late_requests_until: string | null
          linked_assessment_id: string | null
          opens_at: string | null
          passing_grade: number
          questions_count: number
          season_volume_offering_id: string
          shuffle_options: boolean
          shuffle_questions: boolean
          status: Database["public"]["Enums"]["assessment_status"]
          title: string
          total_points: number
          type: Database["public"]["Enums"]["assessment_type"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "assessments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      release_answer_key_manually: {
        Args: { p_assessment_id: string }
        Returns: {
          answer_key_release_reason:
            | Database["public"]["Enums"]["answer_key_release_reason"]
            | null
          answer_key_released_at: string | null
          closes_at: string | null
          created_at: string
          duration_minutes: number
          id: string
          late_requests_until: string | null
          linked_assessment_id: string | null
          opens_at: string | null
          passing_grade: number
          questions_count: number
          season_volume_offering_id: string
          shuffle_options: boolean
          shuffle_questions: boolean
          status: Database["public"]["Enums"]["assessment_status"]
          title: string
          total_points: number
          type: Database["public"]["Enums"]["assessment_type"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "assessments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      save_attendance_row: {
        Args: {
          p_enrollment_id: string
          p_justification?: string
          p_meeting_id: string
          p_observation?: string
          p_recognized_minutes: number
          p_status: Database["public"]["Enums"]["attendance_status"]
        }
        Returns: {
          enrollment_id: string
          finalized_at: string | null
          id: string
          meeting_id: string
          observation: string | null
          recognized_minutes: number
          recorded_at: string
          recorded_by: string
          status: Database["public"]["Enums"]["attendance_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "attendance_records"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_audit_justification: {
        Args: { p_justification: string }
        Returns: undefined
      }
      start_activity_attempt: {
        Args: { p_activity_id: string }
        Returns: {
          activity_id: string
          correct_count: number | null
          created_at: string
          enrollment_id: string
          id: string
          started_at: string
          status: string
          submitted_at: string | null
          total_count: number | null
        }
        SetofOptions: {
          from: "*"
          to: "activity_attempts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      start_assessment_attempt: {
        Args: { p_assessment_id: string }
        Returns: {
          assessment_id: string
          attempt_kind: string
          cancel_reason: string | null
          canceled_at: string | null
          canceled_by: string | null
          correct_count: number | null
          created_at: string
          deadline_at: string
          enrollment_id: string
          id: string
          score: number | null
          started_at: string
          status: Database["public"]["Enums"]["assessment_attempt_status"]
          submitted_at: string | null
          total_count: number | null
        }
        SetofOptions: {
          from: "*"
          to: "assessment_attempts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_activity_attempt: {
        Args: { p_answers: Json; p_attempt_id: string }
        Returns: Json
      }
      submit_assessment_answer: {
        Args: {
          p_attempt_id: string
          p_question_id: string
          p_selected_option_ids: Json
        }
        Returns: Json
      }
      user_has_role: {
        Args: {
          check_role: Database["public"]["Enums"]["role_slug"]
          target_user: string
        }
        Returns: boolean
      }
    }
    Enums: {
      answer_key_release_reason: "all_submitted" | "deadline" | "manual"
      assessment_attempt_status:
        | "in_progress"
        | "submitted"
        | "expired"
        | "canceled"
      assessment_status: "draft" | "open" | "closed"
      assessment_type: "final" | "recovery"
      attendance_status:
        | "presente"
        | "ausente"
        | "atrasado"
        | "presenca_parcial"
        | "falta_justificada"
        | "reposicao"
        | "pendente"
      content_classification:
        | "obrigatorio"
        | "complementar"
        | "preparatorio"
        | "aprofundamento"
        | "revisao"
        | "exclusivo_professor"
        | "exclusivo_coordenacao"
        | "exclusivo_administracao"
      content_status: "draft" | "published" | "archived"
      content_type: "video" | "file" | "text" | "link"
      invitation_status: "pending" | "accepted" | "expired" | "revoked"
      meeting_block_status: "scheduled" | "changed" | "canceled"
      profile_status: "active" | "suspended"
      question_type:
        | "multiple_choice"
        | "true_false"
        | "matching"
        | "ordering"
        | "fill_in_blank"
      release_rule_type:
        | "immediate"
        | "date"
        | "manual"
        | "after_content"
        | "after_activity"
        | "after_meeting"
      role_slug:
        | "student"
        | "teacher"
        | "coordinator"
        | "admin"
        | "content_editor"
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
      answer_key_release_reason: ["all_submitted", "deadline", "manual"],
      assessment_attempt_status: [
        "in_progress",
        "submitted",
        "expired",
        "canceled",
      ],
      assessment_status: ["draft", "open", "closed"],
      assessment_type: ["final", "recovery"],
      attendance_status: [
        "presente",
        "ausente",
        "atrasado",
        "presenca_parcial",
        "falta_justificada",
        "reposicao",
        "pendente",
      ],
      content_classification: [
        "obrigatorio",
        "complementar",
        "preparatorio",
        "aprofundamento",
        "revisao",
        "exclusivo_professor",
        "exclusivo_coordenacao",
        "exclusivo_administracao",
      ],
      content_status: ["draft", "published", "archived"],
      content_type: ["video", "file", "text", "link"],
      invitation_status: ["pending", "accepted", "expired", "revoked"],
      meeting_block_status: ["scheduled", "changed", "canceled"],
      profile_status: ["active", "suspended"],
      question_type: [
        "multiple_choice",
        "true_false",
        "matching",
        "ordering",
        "fill_in_blank",
      ],
      release_rule_type: [
        "immediate",
        "date",
        "manual",
        "after_content",
        "after_activity",
        "after_meeting",
      ],
      role_slug: [
        "student",
        "teacher",
        "coordinator",
        "admin",
        "content_editor",
      ],
    },
  },
} as const
// --- Aliases de conveniência (mantidos manualmente após cada regeneração) --
// Os que existem como enum real no Postgres derivam de Database["public"]["Enums"];
// os que são `text` com CHECK constraint (sem enum no banco) ficam como
// union literal explícita — igual ao placeholder original desta Fase 1.
export type RoleSlug = Database["public"]["Enums"]["role_slug"];
export type ProfileStatus = Database["public"]["Enums"]["profile_status"];
export type InvitationStatus = Database["public"]["Enums"]["invitation_status"];
export type SeasonStatus = "planning" | "open" | "closed" | "archived";
export type OfferingStatus = "draft" | "open" | "closed";
export type ClassStatus = "planning" | "open" | "closed";
export type MeetingStatus = "scheduled" | "done" | "canceled";
export type EnrollmentStatus =
  | "active"
  | "regularization"
  | "approved"
  | "failed"
  | "canceled"
  | "withdrawn";
export type ImportStatus =
  | "processing"
  | "completed"
  | "completed_with_errors"
  | "failed";
export type ImportRowStatus = "pending" | "success" | "error";

export type ContentType = Database["public"]["Enums"]["content_type"];
export type ContentClassification = Database["public"]["Enums"]["content_classification"];
export type ContentStatus = Database["public"]["Enums"]["content_status"];
export type ReleaseRuleType = Database["public"]["Enums"]["release_rule_type"];
export type QuestionType = Database["public"]["Enums"]["question_type"];
export type QuestionDifficulty = "facil" | "medio" | "dificil";
export type ContentAuthoringStatus = "draft" | "published" | "archived";
export type ActivityAttemptStatus = "in_progress" | "submitted";
export type AttendanceStatus = Database["public"]["Enums"]["attendance_status"];
export type QuestionSelectionMode = "single" | "multiple";
export type AssessmentType = Database["public"]["Enums"]["assessment_type"];
export type AssessmentStatus = Database["public"]["Enums"]["assessment_status"];
export type AnswerKeyReleaseReason = Database["public"]["Enums"]["answer_key_release_reason"];
export type AssessmentAttemptStatus = Database["public"]["Enums"]["assessment_attempt_status"];
export type AssessmentAttemptKind = "regular" | "exceptional";
export type MeetingBlockStatus = Database["public"]["Enums"]["meeting_block_status"];
export type InvitationChannel = "email" | "manual_link";
export type InvitationPurpose = "teacher_onboarding" | "password_reset" | "student_onboarding";
