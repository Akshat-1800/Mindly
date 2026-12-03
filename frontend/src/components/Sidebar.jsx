import { NavLink, useNavigate } from "react-router-dom";

const mainLinks = [
  {
    name: "Home",
    path: "/dashboard",
    icon: "home",
  },
  {
    name: "Journal",
    path: "/journal",
    icon: "edit_note",
  },
  {
    name: "Chat",
    path: "/chat",
    icon: "forum",
  },
  {
    name: "Insights",
    path: "/insights",
    icon: "insights",
  },
  {
    name: "Profile",
    path: "/profile",
    icon: "person",
  },
];

function Sidebar() {
  const navigate = useNavigate();

  const handleSignOut = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
      isActive
        ? "bg-surface-container-highest text-primary font-semibold"
        : "text-on-surface-variant font-medium hover:bg-surface-container-high hover:text-on-surface"
    }`;

  return (
    <aside className="fixed top-0 left-0 h-screen w-64 flex flex-col justify-between py-6 px-4 bg-surface-container-low border-r border-outline-variant z-20 select-none">
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3 px-3 py-1">
          <div className="w-10 h-10 rounded-2xl bg-[#EAF2EE] flex items-center justify-center text-primary-container shadow-sm">
            <span
              className="material-symbols-outlined text-[24px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              spa
            </span>
          </div>

          <div>
            <span className="text-headline-sm font-semibold tracking-tight text-primary block leading-tight">
              MINDLY
            </span>

            <span className="text-label-md text-on-surface-variant block">
              Safe space
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/journal")}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-primary-container text-white text-label-lg font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-all"
        >
          <span className="material-symbols-outlined text-[18px]">
            edit_note
          </span>

          <span>Write today's journal</span>
        </button>

        <nav className="flex flex-col gap-1.5">
          {mainLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={linkClass}
            >
              <span className="material-symbols-outlined text-[22px]">
                {link.icon}
              </span>

              <span className="text-label-lg">
                {link.name}
              </span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-1 pt-4 border-t border-outline-variant/60">
        <NavLink
          to="/help"
          className={linkClass}
        >
          <span className="material-symbols-outlined text-[20px]">
            shield_with_heart
          </span>

          <span className="text-label-md">
            Help & Safety
          </span>
        </NavLink>

        <NavLink
          to="/settings"
          className={linkClass}
        >
          <span className="material-symbols-outlined text-[20px]">
            settings
          </span>

          <span className="text-label-md">
            Settings
          </span>
        </NavLink>

        <button
          type="button"
          onClick={handleSignOut}
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-on-surface-variant font-medium hover:bg-surface-container-high hover:text-on-surface transition-colors text-left"
        >
          <span className="material-symbols-outlined text-[20px]">
            logout
          </span>

          <span className="text-label-md">
            Sign out
          </span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;