import {
  BabyIcon,
  Boxes,
  CalendarDays,
  ClipboardList,
  Layers,
  LogOut,
  Menu,
  Package,
  Shirt,
  ShoppingCart,
  UserRound,
  X,
} from "lucide-react";

import { useId, useState } from "react";
import { NavLink } from "react-router";
import logo from "../../assets/images/logo.svg";

type SidebarProps = {
  onLogout?: () => void;
};

const navigationItems = [
  { label: "الاشتراكات", to: "/subscriptions", icon: CalendarDays },
  { label: "البوكسات", to: "/boxes", icon: Boxes },
  { label: "الملابس", to: "/clothes", icon: Shirt },
  { label: "مشتريات الزبائن", to: "/purchases", icon: ShoppingCart },
  { label: "الإيجارات", to: "/rentals", icon: ClipboardList },
  { label: "العمليات", to: "/operations", icon: Layers },
  { label: "حساب الإدارة", to: "/account", icon: UserRound },
  { label: "الأطفال", to: "/children", icon: BabyIcon },
  { label: "الباقات", to: "/plans", icon: Package },
];

export function Sidebar({ onLogout }: SidebarProps) {
  const menuId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const MenuIcon = menuOpen ? X : Menu;

  return (
    <aside className="flex flex-col bg-sidebar bg-linear-to-b from-sidebar to-primary-hover text-sidebar-foreground
      md:sticky md:top-0 md:h-dvh md:self-start md:border-e md:border-heading/25">
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 md:p-4 lg:p-5">
        <NavLink
          to="/subscriptions"
          aria-label="ما كبرت، صفحة الاشتراكات"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-3 rounded-card focus-visible:outline-sidebar-active
            md:w-full md:border md:border-white/15 md:bg-white/5 md:p-2.5"
        >
          <img src={logo} alt="" className="size-11 shrink-0 scale-[1.6] object-contain md:size-12" />
          <span className="text-xl font-bold">ما كبرت</span>
        </NavLink>
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
          onClick={() => setMenuOpen(!menuOpen)}
          className="grid size-11 shrink-0 place-items-center rounded-card border border-white/20
            transition-colors hover:bg-white/10 focus-visible:outline-sidebar-active md:hidden"
        >
          <MenuIcon size={21} aria-hidden="true" />
        </button>
      </div>

      <div id={menuId} className={`${menuOpen ? "flex" : "hidden"} min-h-0 flex-1 flex-col md:flex`}>
        <nav aria-label="أقسام لوحة الإدارة"
          className="sidebar-navigation min-h-0 flex-1 overflow-y-auto px-3.5 py-1 md:px-4 lg:px-5">
          <ul className="space-y-1">
            {navigationItems.map(({ icon: Icon, label, to }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => [
                    "group relative flex min-h-11 items-center gap-2.5 rounded-card px-2.5 py-1.5",
                    "text-body font-medium transition-colors focus-visible:outline-sidebar-active focus-visible:outline-offset-[-2px]",
                    isActive
                      ? "bg-sidebar-active pe-6 font-semibold text-sidebar-active-foreground shadow-sm"
                      : "hover:bg-white/10",
                  ].join(" ")}
                >
                  {({ isActive }) => <>
                    <span className={`grid size-8 shrink-0 place-items-center rounded-control ${isActive ? "bg-white/55" : "bg-white/10"}`}>
                      <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
                    </span>
                    <span>{label}</span>
                    {isActive && <span aria-hidden="true" className="absolute end-2.5 size-1.5 rounded-full bg-primary" />}
                  </>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {onLogout && (
          <div className="mx-4 mt-2 shrink-0 border-t border-white/15 pb-4 pt-3 lg:mx-5">
            <button
              type="button"
              onClick={onLogout}
              className="flex min-h-11 w-full items-center gap-2.5 rounded-card border border-white/15
                px-3 text-body font-medium transition-colors hover:bg-white/10 focus-visible:outline-sidebar-active"
            >
              <LogOut aria-hidden="true" size={18} strokeWidth={1.8} />
              تسجيل الخروج
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
