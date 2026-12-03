import { useEffect, useRef, useState } from "react";
import streakIcon from "../../assets/streak.png";
import LeaderboardRows from "../components/ui/LeaderboardRows";
import { useAddLesson } from "../hooks/useAddLesson";
import { useLeaderboard } from "../hooks/useLeaderboard";
import { useUploadPastConversations } from "../hooks/useUploadPastConversations";
import { useAllUsers } from "../hooks/useUsers";

const avatarColors = [
  "bg-[#e6daf8]",
  "bg-[#f6dc9a]",
  "bg-[#c5dfb3]",
  "bg-[#bcd9ee]",
  "bg-[#efd1b8]",
];

const defaultFontStyle = { fontFamily: "system-ui, sans-serif" };

export default function Admin() {
  const { entries, loading, error } = useLeaderboard();
  const {
    users: employees,
    loading: employeesLoading,
    error: employeesError,
  } = useAllUsers();
  const { status, message, uploading, uploadLessonFile, reset } =
    useAddLesson();
  const {
    status: pastConversationStatus,
    message: pastConversationMessage,
    uploading: uploadingPastConversations,
    results: pastConversationResults,
    uploadPastConversationsFile,
    reset: resetPastConversationUpload,
  } = useUploadPastConversations();
  const [employeeListScrolling, setEmployeeListScrolling] = useState(false);
  const employeeListScrollTimeout = useRef(null);

  useEffect(() => () => clearTimeout(employeeListScrollTimeout.current), []);

  function handleLessonFile(event) {
    const file = event.target.files?.[0];
    event.target.value = ""; // so choosing the same file again still fires onChange
    reset();
    uploadLessonFile(file);
  }

  function handlePastConversationsFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    resetPastConversationUpload();
    uploadPastConversationsFile(file);
  }

  function handleEmployeeListScroll() {
    setEmployeeListScrolling(true);
    clearTimeout(employeeListScrollTimeout.current);
    employeeListScrollTimeout.current = setTimeout(
      () => setEmployeeListScrolling(false),
      700,
    );
  }

  return (
    <div>
      <h1 className="mb-8 text-3xl font-extrabold">Admin Page</h1>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <section
          id="employee-overview"
          className="rounded-2xl border border-stone-200 bg-white p-5"
        >
          <h2 className="mb-3 text-xl font-extrabold">Employee Overview</h2>
          <ul
            onScroll={handleEmployeeListScroll}
            className={`auto-hide-scrollbar max-h-[17.5rem] divide-y divide-stone-100 overflow-y-auto border-t border-stone-200 ${
              employeeListScrolling ? "is-scrolling" : ""
            }`}
          >
            {employeesLoading ? (
              <li className="px-4 py-4 text-sm text-stone-500">
                Loading employees...
              </li>
            ) : employeesError ? (
              <li className="px-4 py-4">
                <p role="alert" className="text-sm text-red-700">
                  {employeesError.message || "Could not load employees."}
                </p>
              </li>
            ) : employees.length === 0 ? (
              <li className="px-4 py-4 text-sm text-stone-500">
                No employees found.
              </li>
            ) : (
              employees.map(({ userId, username, streak }, index) => {
                const name = username || "Unknown User";
                const currentStreak = streak ?? 0;

                return (
                  <li
                    key={userId}
                    className="grid min-h-14 grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2"
                  >
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-full text-base font-bold text-[#24413B] ${avatarColors[index % avatarColors.length]}`}
                    >
                      {name.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 break-words text-lg font-bold text-[#333]">
                      {name}
                    </span>
                    <span
                      className="flex items-center gap-1 whitespace-nowrap text-lg font-normal text-stone-500"
                      title={`${currentStreak}-day streak`}
                    >
                      <img
                        src={streakIcon}
                        alt=""
                        className="size-5 object-contain"
                      />
                      {currentStreak}
                    </span>
                  </li>
                );
              })
            )}
          </ul>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="mb-3 text-xl font-extrabold">Leaderboard</h2>
          {loading ? (
            <p className="px-4 py-2.5 text-sm">Loading leaderboard...</p>
          ) : error ? (
            <p className="px-4 py-2.5 text-sm text-red-700" role="alert">
              {error.message || "Could not load leaderboard"}
            </p>
          ) : entries.length ? (
            <LeaderboardRows entries={entries} maxVisibleRows={5} />
          ) : (
            <p className="px-4 py-2.5 text-sm">
              No points recorded this week yet.
            </p>
          )}
        </section>
      </div>

      <section id="custom-lesson" className="mt-12 space-y-4">
        <h2 className="text-xl font-extrabold">Add Custom Lesson</h2>
        <label className="grid gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition-colors focus-within:border-[var(--selection-text)] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <span
            className="text-lg font-semibold text-[#24413B]"
            style={defaultFontStyle}
          >
            Upload custom lesson
          </span>
          <input
            type="file"
            accept=".json,application/json"
            onChange={handleLessonFile}
            disabled={uploading}
            className="w-full max-w-[25rem] cursor-pointer text-sm text-stone-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[var(--selection)] file:px-4 file:py-2.5 file:font-semibold file:text-[var(--selection-text)] hover:file:bg-[#d7ebdd] disabled:cursor-wait disabled:opacity-60"
          />
        </label>

        {status !== "idle" && (
          <p
            role={status === "error" ? "alert" : "status"}
            className={`text-sm ${
              status === "error"
                ? "text-red-700"
                : status === "success"
                  ? "font-semibold text-[var(--selection-text)]"
                  : "text-stone-500"
            }`}
          >
            {message}
          </p>
        )}
        <label className="grid gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition-colors focus-within:border-[var(--selection-text)] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <span
            className="text-lg font-semibold text-[#24413B]"
            style={defaultFontStyle}
          >
            Upload past conversations
          </span>
          <input
            type="file"
            accept=".json,application/json"
            onChange={handlePastConversationsFile}
            disabled={uploadingPastConversations}
            className="w-full max-w-[25rem] cursor-pointer text-sm text-stone-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[var(--selection)] file:px-4 file:py-2.5 file:font-semibold file:text-[var(--selection-text)] hover:file:bg-[#d7ebdd] disabled:cursor-wait disabled:opacity-60"
          />
        </label>
        {pastConversationStatus !== "idle" && (
          <p
            role={pastConversationStatus === "error" ? "alert" : "status"}
            className={`text-sm ${
              pastConversationStatus === "error"
                ? "text-red-700"
                : pastConversationStatus === "success"
                  ? "font-semibold text-[var(--selection-text)]"
                  : "text-stone-500"
            }`}
          >
            {pastConversationMessage}
          </p>
        )}
        <details className="group rounded-xl border border-stone-200 bg-white shadow-sm">
          <summary
            className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 text-lg font-semibold text-[#24413B]"
            style={defaultFontStyle}
          >
            Lowest rated conversations returned
            <span className="mr-1 size-2.5 shrink-0 rotate-45 border-b-2 border-r-2 transition-transform group-open:rotate-[225deg]" />
          </summary>
          {pastConversationResults ? (
            <div className="space-y-3 border-t border-stone-100 px-4 py-3 text-sm text-stone-600">
              <p>
                Returned {pastConversationResults.returnedCount} of{" "}
                {pastConversationResults.receivedCount} conversations.{" "}
                {pastConversationResults.unscoredCount} had no valid rating.
              </p>
              {pastConversationResults.calls.length ? (
                <ol className="space-y-3">
                  {pastConversationResults.calls.map((call, index) => (
                    <li
                      key={
                        call.id ??
                        call.call_id ??
                        call.conversation_id ??
                        JSON.stringify(call)
                      }
                      className="rounded-lg border border-stone-200"
                    >
                      <details>
                        <summary className="cursor-pointer px-3 py-2 font-semibold text-[#24413B]">
                          Conversation {index + 1} — partner rating:{" "}
                          {call.source_fields?.customer_survey_response
                            ?.partner_rating ?? "Unrated"}
                        </summary>
                        <pre className="max-h-80 overflow-auto border-t border-stone-100 p-3 text-xs">
                          {JSON.stringify(call, null, 2)}
                        </pre>
                      </details>
                    </li>
                  ))}
                </ol>
              ) : (
                <p>No rated conversations were found.</p>
              )}
            </div>
          ) : (
            <p className="border-t border-stone-100 px-4 py-3 text-sm text-stone-600">
              No results available yet.
            </p>
          )}
        </details>
      </section>
    </div>
  );
}
