import { useLeaderboard } from "../../hooks/useLeaderboard";
import LeaderboardRows from "../ui/LeaderboardRows";

const styles = {
  section: {
    width: "100%",
    maxWidth: "480px",
  },
  heading: {
    margin: "0 0 14px",
    fontSize: "1.875rem",
    fontWeight: 800,
    color: "#24413B",
  },
  card: {
    backgroundColor: "#fff",
    border: "1px solid #e7e5e4",
    borderRadius: "12px",
    overflow: "hidden",
  },
  status: {
    margin: 0,
    padding: "8px 0",
    fontSize: "0.9rem",
    color: "#424d47",
  },
  error: {
    margin: 0,
    padding: "8px 0",
    fontSize: "0.9rem",
    color: "#9e2a2b",
  },
};

export function LeaderboardCard({
  title = "Leaderboard",
  compact = false,
  currentUserId,
}) {
  const { entries, loading, error } = useLeaderboard();

  return (
    <section style={styles.section} aria-label={title}>
      <h2 style={styles.heading}>{title}</h2>

      <div style={styles.card}>
        {loading && <p style={styles.status}>Loading...</p>}

        {error && (
          <p style={styles.error} role="alert">
            {error.message || "Could not load leaderboard"}
          </p>
        )}

        {!loading && !error && entries.length === 0 && (
          <p style={styles.status}>No points recorded this week yet.</p>
        )}

        {!loading && !error && entries.length > 0 && (
          <LeaderboardRows
            entries={entries}
            compact={compact}
            currentUserId={currentUserId}
          />
        )}
      </div>
    </section>
  );
}
