export type Showcase = {
  id: number;
  user_id: number;
  subject_id: number | null;
  subject_title: string;
  total_xp: number;
  total_seconds: number;
  milestone_count: number;
  created_at: string;
};
