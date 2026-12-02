import { apiClient } from "../../infrastructure/http/apiClient";

const userId = import.meta.env.VITE_USER_ID;

export const userService = {
  async getAllUsers() {
    const response = await apiClient.get("/users");
    if (!Array.isArray(response?.users)) {
      throw new Error("Invalid users response");
    }
    return response.users;
  },

  async getCurrentUser() {
    if (!userId) {
      throw new Error("VITE_USER_ID is not set in the environment variables");
    }

    const progress = await apiClient.get(
      `/users/${encodeURIComponent(userId)}/progress`,
    );

    return {
      id: progress.userId,
      name: progress.username,
      streak: progress.streak ?? 0,
      totalPoints: progress.totalPoints ?? 0,
      completedLessonIds: progress.completedLessonIds ?? [],
    };
  },
};
