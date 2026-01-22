export interface LeaderboardRow {
  rank: number;
  studentName: string;
  studentId: string;
  score: number | null;
  maxScore: number | null;
  timeTaken: number | null;
  branch: string | null;
  exam: string | null;

  startedAt: string | null;
  submittedAt: string | null;
}

export interface LeaderboardResponse {
  content: LeaderboardRow[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
