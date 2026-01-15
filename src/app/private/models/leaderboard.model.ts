export interface LeaderboardRow {
  rank: number;
  name: string;
  userId: number;

  score: number | null;
  maxScore: number | null;

  timeTakenSeconds: number | null;

  branch: string | null;
  exam: string;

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
