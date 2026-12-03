import { apiClient } from "../../infrastructure/http/apiClient";

export const pastConversationService = {
  findWorstCalls: (calls) => apiClient.post("/admin/calls/worst-calls", calls),
};
