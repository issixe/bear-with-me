import pipWave from "../../assets/pip/waving.png";
import { LeaderboardCard } from "../components/home/LeaderboardCard";
import ModuleItem from "../components/home/ModuleItem";
import StreakBadge from "../components/home/StreakBadge";
import { useModules } from "../hooks/useModules";
import { useCurrentUser } from "../hooks/useUsers";

export default function Home() {
  const { user } = useCurrentUser();
  const {
    modules,
    loading: modulesLoading,
    error: modulesError,
  } = useModules();

  return (
    <main className="mx-auto max-w-5xl space-y-8 bg-[var(--background)] text-[#24413B]">
      <header className="relative flex flex-wrap items-center gap-6 py-5">
        <img
          src={pipWave}
          alt="Pip the bear waving"
          className="h-32 w-auto sm:h-40"
        />
        <h1 className="min-w-0 flex-1 text-3xl font-extrabold sm:text-5xl">
          Welcome back, {user?.name ?? "friend"}!
        </h1>
        {user && (
          <div className="ml-auto">
            <StreakBadge count={user.streak} />
          </div>
        )}
      </header>

      <div>
        <LeaderboardCard title="Leaderboard" topCount={5} />
      </div>

      <section aria-labelledby="modules-heading">
        <h2
          id="modules-heading"
          className="mb-4 text-3xl font-extrabold text-[#24413B]"
        >
          Modules
        </h2>
        {modulesLoading && <p className="text-stone-500">Loading modules...</p>}
        {modulesError && (
          <p role="alert" className="text-red-700">
            Couldn't load modules. Check that the server is running and refresh.
          </p>
        )}

        {!modulesLoading && !modulesError && (
          <div className="flex flex-col gap-3">
            {modules.map((m) => (
              <ModuleItem
                key={m.id}
                module={m}
                completedLessonIds={user?.completedLessonIds}
                userId={user?.id}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
