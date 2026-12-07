import { useEffect, useRef, useState } from "react";
import { callService } from "../../application/services/callService";
import streakIcon from "../../assets/streak.png";
import LeaderboardRows from "../components/ui/LeaderboardRows";
import { useAddLesson } from "../hooks/useAddLesson";
import { useLeaderboard } from "../hooks/useLeaderboard";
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
  const [employeeListScrolling, setEmployeeListScrolling] = useState(false);
  const employeeListScrollTimeout = useRef(null);
  const lessonFileInput = useRef(null);
  const conversationsFileInput = useRef(null);
  const [lessonFile, setLessonFile] = useState(null);
  const [conversationsFile, setConversationsFile] = useState(null);
  const [conversationStatus, setConversationStatus] = useState("idle");
  const [conversationMessage, setConversationMessage] = useState("");
  const [conversationResults, setConversationResults] = useState(null);

  useEffect(() => () => clearTimeout(employeeListScrollTimeout.current), []);

  function handleLessonFileChange(event) {
    setLessonFile(event.target.files?.[0] ?? null);
    reset();
  }

  async function handleLessonSubmit(event) {
    event.preventDefault();
    if (!lessonFile) return;

    await uploadLessonFile(lessonFile);
    setLessonFile(null);
    if (lessonFileInput.current) lessonFileInput.current.value = "";
  }

  function handleConversationsFileChange(event) {
    setConversationsFile(event.target.files?.[0] ?? null);
    setConversationStatus("idle");
    setConversationMessage("");
    setConversationResults(null);
  }

  async function handleConversationsSubmit(event) {
    event.preventDefault();
    if (!conversationsFile) return;

    setConversationStatus("uploading");
    setConversationMessage("Submitting...");
    setConversationResults(null);

    try {
      let calls;
      try {
        calls = JSON.parse(await conversationsFile.text());
      } catch {
        throw new Error(`"${conversationsFile.name}" isn't valid JSON.`);
      }

      if (!Array.isArray(calls)) {
        throw new Error("Past conversations must be a JSON array.");
      }

      const results = await callService.findWorstCalls(calls);
      setConversationResults(results);
      setConversationStatus("success");
      setConversationMessage("Past conversations submitted successfully.");
    } catch (submitError) {
      setConversationStatus("error");
      setConversationMessage(
        submitError.message || "Could not submit past conversations.",
      );
    } finally {
      setConversationsFile(null);
      if (conversationsFileInput.current) {
        conversationsFileInput.current.value = "";
      }
    }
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
        <h2 className="text-xl font-extrabold">Upload Admin Data</h2>
        <div className="divide-y divide-stone-100 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
          <form
            onSubmit={handleLessonSubmit}
            className="grid gap-3 pb-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"
          >
            <label
              htmlFor="custom-lesson-file"
              className="text-lg font-semibold text-[#24413B]"
              style={defaultFontStyle}
            >
              Upload custom lesson
            </label>
            <input
              id="custom-lesson-file"
              ref={lessonFileInput}
              type="file"
              accept=".json,application/json"
              onChange={handleLessonFileChange}
              disabled={uploading}
              className="w-full max-w-[25rem] cursor-pointer text-sm text-stone-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[var(--selection)] file:px-4 file:py-2.5 file:font-semibold file:text-[var(--selection-text)] hover:file:bg-[#d7ebdd] disabled:cursor-wait disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!lessonFile || uploading}
              className="cursor-pointer rounded-lg border-0 bg-[var(--selection)] px-4 py-2.5 font-semibold text-[var(--selection-text)] hover:bg-[#d7ebdd] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploading ? "Submitting..." : "Submit lesson"}
            </button>
            {status !== "idle" && (
              <p
                role={status === "error" ? "alert" : "status"}
                className={`text-sm sm:col-span-3 ${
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
          </form>

          <form
            onSubmit={handleConversationsSubmit}
            className="grid gap-3 pt-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"
          >
            <label
              htmlFor="past-conversations-file"
              className="text-lg font-semibold text-[#24413B]"
              style={defaultFontStyle}
            >
              Upload past conversations
            </label>
            <input
              id="past-conversations-file"
              ref={conversationsFileInput}
              type="file"
              accept=".json,application/json"
              onChange={handleConversationsFileChange}
              disabled={conversationStatus === "uploading"}
              className="w-full max-w-[25rem] cursor-pointer text-sm text-stone-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[var(--selection)] file:px-4 file:py-2.5 file:font-semibold file:text-[var(--selection-text)] hover:file:bg-[#d7ebdd] disabled:cursor-wait disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={
                !conversationsFile || conversationStatus === "uploading"
              }
              className="cursor-pointer rounded-lg border-0 bg-[var(--selection)] px-4 py-2.5 font-semibold text-[var(--selection-text)] hover:bg-[#d7ebdd] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {conversationStatus === "uploading"
                ? "Submitting..."
                : "Submit conversations"}
            </button>
            {conversationStatus !== "idle" && (
              <p
                role={conversationStatus === "error" ? "alert" : "status"}
                className={`text-sm sm:col-span-3 ${
                  conversationStatus === "error"
                    ? "text-red-700"
                    : conversationStatus === "success"
                      ? "font-semibold text-[var(--selection-text)]"
                      : "text-stone-500"
                }`}
              >
                {conversationMessage}
              </p>
            )}
          </form>
        </div>
        <details className="group rounded-xl border border-stone-200 bg-white shadow-sm">
          <summary
            className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 text-lg font-semibold text-[#24413B]"
            style={defaultFontStyle}
          >
            Lowest rated conversations returned
            <span className="mr-1 size-2.5 shrink-0 rotate-45 border-b-2 border-r-2 transition-transform group-open:rotate-[225deg]" />
          </summary>
          {conversationResults ? (
            <div className="space-y-3 border-t border-stone-100 px-4 py-3 text-sm text-stone-600">
              <p>
                Returned {conversationResults.returnedCount} of{" "}
                {conversationResults.receivedCount} conversations.{" "}
                {conversationResults.unscoredCount} had no valid rating.
              </p>
              {conversationResults.calls.length ? (
                <ol className="space-y-3">
                  {conversationResults.calls.map((call, index) => (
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
