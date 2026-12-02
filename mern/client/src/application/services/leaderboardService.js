import { apiClient } from "../../infrastructure/http/apiClient";

export const leaderboardService = {
  getWeeklyLeaderboard: async () => {
    const entries = (await apiClient.get("/leaderboard")).leaderboard ?? [];

    return entries.map(([userId, username, totalPoints], index) => ({
      rank: index + 1,
      userId,
      username: username ?? "Unknown User",
      totalPoints: totalPoints ?? 0,
    }));
  },
};
