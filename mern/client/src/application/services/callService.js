import { apiClient } from "../../infrastructure/http/apiClient";

export const callService = {
  findWorstCalls: (calls) => apiClient.post("/admin/calls/worst-calls", calls),
};
