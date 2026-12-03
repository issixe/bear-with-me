import { useCallback, useState } from "react";
import { useServices } from "../context/ServicesContext";

const IDLE = { status: "idle", message: "", results: null };

export function useUploadPastConversations() {
  const { pastConversationService } = useServices();
  const [state, setState] = useState(IDLE);

  const uploadPastConversationsFile = useCallback(
    async (file) => {
      if (!file) return;

      setState({
        status: "uploading",
        message: "Uploading…",
        results: null,
      });

      let conversations;
      try {
        conversations = JSON.parse(await file.text());
      } catch {
        setState({
          status: "error",
          message: `"${file.name}" isn't valid JSON.`,
          results: null,
        });
        return;
      }

      if (!Array.isArray(conversations)) {
        setState({
          status: "error",
          message: `"${file.name}" must contain a JSON array of conversations.`,
          results: null,
        });
        return;
      }

      try {
        const results =
          await pastConversationService.findWorstCalls(conversations);
        setState({
          status: "success",
          message: `Processed ${results.receivedCount} conversations.`,
          results,
        });
      } catch (error) {
        setState({
          status: "error",
          message: error.message || "Could not upload past conversations.",
          results: null,
        });
      }
    },
    [pastConversationService],
  );

  const reset = useCallback(() => setState(IDLE), []);

  return {
    ...state,
    uploading: state.status === "uploading",
    uploadPastConversationsFile,
    reset,
  };
}
