import { useCallback, useEffect, useState } from "react";
import { useServices } from "../context/ServicesContext";

export function useLeaderboard() {
  const { leaderboardService } = useServices();
  const [result, setResult] = useState({
    requestKey: null,
    entries: [],
    loading: true,
    error: null,
  });
  const [reloadToken, setReloadToken] = useState(0);
  const requestKey = `${reloadToken}`;

  useEffect(() => {
    let cancelled = false;

    leaderboardService
      .getWeeklyLeaderboard()
      .then((entries) => {
        if (!cancelled) {
          setResult({ requestKey, entries, loading: false, error: null });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setResult({ requestKey, entries: [], loading: false, error });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [leaderboardService, requestKey]);

  const refetch = useCallback(() => {
    setReloadToken((n) => n + 1);
  }, []);

  return {
    entries: result.requestKey === requestKey ? result.entries : [],
    loading: result.requestKey !== requestKey || result.loading,
    error: result.requestKey === requestKey ? result.error : null,
    refetch,
  };
}
