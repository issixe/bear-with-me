import { NavLink, useLocation } from "react-router-dom";
import homepageIcon from "../../../assets/homepage.png";
import leaderboardIcon from "../../../assets/leaderboard.png";
import logo from "../../../assets/logo.png";
import profileIcon from "../../../assets/profile.png";
import settingsIcon from "../../../assets/settings.png";

const navigation = [
  { to: "/", label: "Learn", icon: homepageIcon, end: true },
  { to: "/leaderboard", label: "Leaderboard", icon: leaderboardIcon },
  { to: "/profile", label: "Profile", icon: profileIcon },
  { to: "/settings", label: "Settings", icon: settingsIcon },
];

export default function AppSidebar({
  items = navigation,
  activeItem,
  onItemClick,
}) {
  const { pathname } = useLocation();
  const itemClassName = (isActive) =>
    `flex min-h-14 items-center gap-3 rounded-xl px-4 py-4 text-sm font-extrabold uppercase tracking-wide transition-colors md:text-base ${
      isActive
        ? "bg-[var(--selection)] text-[var(--selection-text)] ring-1 ring-[#bfe2ef]"
        : "text-stone-600 hover:bg-[var(--selection)] hover:text-[var(--selection-text)]"
    }`;

  return (
    <aside className="border-b border-stone-200 bg-white p-4 md:sticky md:top-0 md:flex md:h-dvh md:min-h-dvh md:w-64 md:shrink-0 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:p-5">
      <div className="mb-5 flex h-[4.5rem] shrink-0 items-center justify-center pt-1 md:mb-8">
        <img
          src={logo}
          alt="Bear With Me"
          className="h-full max-w-full -translate-x-1 translate-y-1 object-contain"
        />
      </div>
      <nav
        aria-label="Primary navigation"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:flex md:flex-col md:gap-4"
      >
        {items.map(({ to, label, icon, end }) => {
          const content = (
            <>
              <img
                src={icon}
                alt=""
                className="size-7 shrink-0 object-contain"
              />
              {label}
            </>
          );

          return onItemClick ? (
            <button
              key={label}
              type="button"
              onClick={() => onItemClick(label)}
              aria-current={activeItem === label ? "page" : undefined}
              className={itemClassName(activeItem === label)}
            >
              {content}
            </button>
          ) : (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                itemClassName(
                  isActive || (label === "Learn" && pathname === "/learn"),
                )
              }
            >
              {content}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
