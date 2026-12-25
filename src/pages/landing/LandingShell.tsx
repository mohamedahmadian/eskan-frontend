import { Home, Landmark, LogIn, Menu, Phone, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import { AppLogo } from "../../components/brand/AppLogo";
import { Shamsa } from "../../components/brand/Shamsa";
import { AdminFooter } from "../../components/layout/AdminFooter";
import { LocaleSwitcher } from "../../components/layout/LocaleSwitcher";
import { useBrandDisplay } from "../../hooks/useHeadquartersSummary";
import { localizeDigits } from "../../lib/datetime";
import { publicHomePath } from "../../lib/public-paths";
import "./landing.css";

const navItems = [
  { to: "home", end: true, labelKey: "landing.nav.home", icon: Home },
  {
    to: "/participations",
    end: false,
    labelKey: "landing.nav.participations",
    icon: Shamsa,
  },
  { to: "/about", end: false, labelKey: "landing.nav.about", icon: Landmark },
  { to: "/contact", end: false, labelKey: "landing.nav.contact", icon: Phone },
] as const;

function LandingNavLinks({
  onNavigate,
  className,
  homeTo,
}: {
  onNavigate?: () => void;
  className?: string;
  homeTo: string;
}) {
  const { t } = useTranslation();
  return (
    <nav aria-label={t("landing.nav.menu")} className={className}>
      {navItems.map((item) => (
        <NavLink
          key={item.labelKey}
          to={item.to === "home" ? homeTo : item.to}
          end={item.end}
          onClick={onNavigate}
          className="landing-nav-link"
        >
          <item.icon className="size-[1.125rem] shrink-0" aria-hidden />
          {t(item.labelKey)}
        </NavLink>
      ))}
    </nav>
  );
}

export function LandingShell({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { title: brandTitle, logoSrc, branding } = useBrandDisplay();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const homeTo = publicHomePath(Boolean(user));

  useEffect(() => {
    if (!menuOpen) return;
    function closeMenu(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector('[role="listbox"]')) return;
      event.preventDefault();
      setMenuOpen(false);
      menuButton.current?.focus();
    }
    document.addEventListener("keydown", closeMenu);
    return () => document.removeEventListener("keydown", closeMenu);
  }, [menuOpen]);

  return (
    <div className="landing-root flex min-h-svh flex-col">
      <header className="sticky top-0 z-30 border-b border-teal-900/5 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-2 px-3 py-3 sm:gap-4 sm:px-8 sm:py-4">
          <Link to={homeTo} onClick={() => setMenuOpen(false)} className="flex min-w-0 items-center gap-3" aria-label={brandTitle}>
            <AppLogo
              src={logoSrc}
              className={
                logoSrc
                  ? "h-11 w-11 shrink-0 rounded-2xl bg-white object-cover shadow-[0_8px_18px_rgba(20,40,40,0.16)] ring-1 ring-teal-100 sm:h-12 sm:w-12"
                  : "h-11 w-auto shrink-0 object-contain sm:h-12"
              }
            />
            <span className="hidden max-w-48 text-sm font-bold leading-6 text-[#153e49] sm:line-clamp-2">
              {localizeDigits(brandTitle, i18n.language)}
            </span>
          </Link>
          <button
            ref={menuButton}
            type="button"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl text-ink-700 ring-1 ring-line transition hover:bg-cream-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="landing-nav-menu"
            aria-label={
              menuOpen ? t("landing.nav.close") : t("landing.nav.open")
            }
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X className="size-5" aria-hidden />
            ) : (
              <Menu className="size-5" aria-hidden />
            )}
          </button>
          <LandingNavLinks
            homeTo={homeTo}
            className="hidden flex-1 items-center justify-center gap-1 lg:flex"
          />
          <div className="ms-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <LocaleSwitcher compact />
            <Link to={user ? "/" : "/login"} className="landing-cta landing-login">
              <LogIn className="size-4 rtl:rotate-180" aria-hidden />
              <span>{t(user ? "landing.goToPanel" : "landing.login")}</span>
            </Link>
          </div>
        </div>
        {menuOpen ? (
          <div
            id="landing-nav-menu"
            className="landing-mobile-menu border-t border-teal-100 px-4 py-3 lg:hidden"
          >
            <LandingNavLinks
              homeTo={homeTo}
              onNavigate={() => setMenuOpen(false)}
              className="mx-auto grid w-full max-w-6xl gap-1 sm:grid-cols-2 sm:px-4"
            />
          </div>
        ) : null}
      </header>
      <main className="isolate flex-1">{children}</main>
      <AdminFooter branding={branding} />
    </div>
  );
}
