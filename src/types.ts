import { z } from 'zod';

export const CanvasConfigSchema = z.object({
  baseUrl: z.string().url(),
  accessToken: z.string().min(1),
  accountId: z.string().optional(),
});

export type CanvasConfig = z.infer<typeof CanvasConfigSchema>;

export interface Course {
  id: number;
  name: string;
  course_code: string;
  workflow_state: string;
  account_id: number;
  start_at: string | null;
  end_at: string | null;
  enrollment_term_id: number;
  sis_course_id: string | null;
}

export interface Assignment {
  id: number;
  name: string;
  description: string;
  course_id: number;
  points_possible: number | null;
  due_at: string | null;
  submission_types: string[];
  workflow_state: string;
}

export interface User {
  id: number;
  name: string;
  sortable_name: string;
  short_name: string;
  sis_user_id: string | null;
  email: string | null;
}

export interface Enrollment {
  id: number;
  user_id: number;
  course_id: number;
  type: string;
  role: string;
  enrollment_state: string;
  user: User;
}

export interface Submission {
  id: number;
  assignment_id: number;
  user_id: number;
  score: number | null;
  grade: string | null;
  submission_type: string | null;
  workflow_state: string;
  submitted_at: string | null;
}

export interface GradebookEntry {
  user_id: number;
  assignment_id: number;
  score: number | null;
  excuse: boolean;
}

export interface DiscussionTopic {
  id: number;
  title: string;
  message: string | null;
  html_url: string;
  posted_at: string;
  last_reply_at: string | null;
  require_initial_post: boolean;
  user_can_see_posts: boolean;
  discussion_subentry_count: number;
  read_state: string;
  unread_count: number;
  subscribed: boolean;
  subscription_hold: string | null;
  assignment_id: number | null;
  delayed_post_at: string | null;
  published: boolean;
  lock_at: string | null;
  locked: boolean;
  pinned: boolean;
  locked_for_user: boolean;
  lock_info: any;
  lock_explanation: string | null;
  user_name: string;
  topic_children: number[];
  group_topic_children: any[];
  root_topic_id: number | null;
  podcast_url: string | null;
  discussion_type: string;
  group_category_id: number | null;
  attachments: any[];
  permissions: any;
  allow_rating: boolean;
  only_graders_can_rate: boolean;
  sort_by_rating: boolean;
}

export interface Announcement extends DiscussionTopic {
  is_announcement: true;
}

export interface RubricRating {
  id: string;
  criterion_id: string;
  description: string;
  points: number;
}

export interface RubricCriteria {
  id: string;
  description: string;
  points: number;
  learning_outcome_id?: string;
  criterion_use_range: boolean;
  ratings: RubricRating[];
}

export interface Rubric {
  id: number;
  title: string;
  context_id: number;
  context_type: string;
  points_possible: number;
  reusable: boolean;
  read_only: boolean;
  free_form_criterion_comments: boolean;
  hide_score_total: boolean;
  data: RubricCriteria[];
  assessments?: RubricAssessment[];
}

export interface RubricAssessment {
  id: number;
  rubric_id: number;
  assessor_id: number;
  artifact_type: string;
  artifact_id: number;
  artifact_attempt: number;
  assessment_type: string;
  score: number;
  data: RubricAssessmentData[];
}

export interface RubricAssessmentData {
  criterion_id: string;
  points: number;
  comments?: string;
  rating_id?: string;
}

export interface RubricAssessmentRequest {
  [criterionId: string]: {
    points: number;
    comments?: string;
  };
}

export interface DiscussionEntry {
  id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  message: string;
  user_name: string;
  user: User;
  read_state: string;
  forced_entries?: DiscussionEntry[];
  replies?: DiscussionEntry[];
  recent_replies?: DiscussionEntry[];
  has_more_replies: boolean;
}

export interface DiscussionReply {
  id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  message: string;
  user_name: string;
  parent_id?: number;
}

export interface DraftResponse {
  id: string;
  discussion_topic_id: number;
  entry_id?: number;
  message: string;
  created_at: string;
  updated_at: string;
  is_published: boolean;
}