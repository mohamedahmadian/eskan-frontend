import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Megaphone,
  Newspaper,
  ScrollText,
  Tent,
  Users,
  type LucideIcon,
} from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { Shamsa } from "../components/brand/Shamsa";
import { DateText } from "../components/ui/DateText";
import { FormEmptyHint } from "../components/ui/FormLayout";
import { languageDir } from "../i18n";
import { api, getImageUrl } from "../lib/api";
import { withNext } from "../lib/auth-redirect";
import { currentPersianYear, formatNumber } from "../lib/datetime";
import type {
  AnnouncementAudience,
  HeadquartersAnnouncement,
  HeadquartersNews,
  PublicCampaign,
} from "../types/app";
import { announcementAudiences } from "../types/app";
import { LandingShell } from "./landing/LandingShell";
import { ServiceCard } from "./landing/ServiceCard";
import { ShrineScene } from "./landing/ShrineScene";

const HONORARY_APPLY_PATH = "/honorary-apply";
const PILGRIMAGE_PATH = "/my-reservations/new";
const CampaignSlider = lazy(() => import("./landing/CampaignSlider").then(m => ({ default: m.CampaignSlider })));

const audienceIcons: Record<AnnouncementAudience, LucideIcon> = {
  PILGRIMS: Users,
  CARAVAN_MANAGERS: Tent,
  ACCOMMODATION_MANAGERS: Building2,
};

function LandingSection({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 sm:px-8">
      <div className="mb-6 max-w-2xl">
        <h2 className="landing-heading">
          {title}
        </h2>
        {hint ? (
          <p className="mt-1 text-sm leading-6 text-ink-500">{hint}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function LandingPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const locale = i18n.language.split("-")[0] ?? "fa";
  const pilgrimageYear = formatNumber(currentPersianYear(), locale);
  const [headline, accent] = t("landing.heroTitle").split("\n");
  const [audience, setAudience] = useState<AnnouncementAudience>(
    announcementAudiences.PILGRIMS,
  );

  const volunteerTo = user
    ? HONORARY_APPLY_PATH
    : withNext("/register", HONORARY_APPLY_PATH);
  const pilgrimageTo = user
    ? PILGRIMAGE_PATH
    : withNext("/register", PILGRIMAGE_PATH);

  const updatesRef = useRef<HTMLElement>(null);
  const [loadUpdates, setLoadUpdates] = useState(() => !("IntersectionObserver" in window));
  useEffect(() => {
    if (loadUpdates || !updatesRef.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setLoadUpdates(true);
    }, { rootMargin: "300px 0px" });
    observer.observe(updatesRef.current);
    return () => observer.disconnect();
  }, [loadUpdates]);

  const news = useQuery({
    queryKey: ["public", "headquarters-news", locale],
    enabled: loadUpdates,
    staleTime: 60_000,
    queryFn: async () => {
      const { data } = await api.get<HeadquartersNews[]>(
        "/headquarters-news/published",
      );
      return data;
    },
  });
  const announcements = useQuery({
    queryKey: ["public", "headquarters-announcements", locale],
    enabled: loadUpdates,
    staleTime: 60_000,
    queryFn: async () => {
      const { data } = await api.get<HeadquartersAnnouncement[]>(
        "/headquarters-announcements/published",
      );
      return data;
    },
  });
  const campaigns = useQuery({
    queryKey: ["public", "participation-campaigns", locale],
    enabled: loadUpdates,
    staleTime: 60_000,
    queryFn: async () => {
      const { data } = await api.get<PublicCampaign[]>(
        "/participation-campaigns/public",
      );
      return data;
    },
  });

  const audienceItems = useMemo(
    () =>
      (announcements.data ?? [])
        .filter((item) => item.audience === audience)
        .slice(0, 3),
    [announcements.data, audience],
  );

  return (
    <LandingShell>
      <div className="space-y-12 pb-16 sm:space-y-16">
        <section className="landing-hero mx-auto grid w-full max-w-6xl items-center gap-4 px-4 pt-8 sm:px-8 md:grid-cols-2">
          <div className="hero-copy min-w-0 text-center md:text-start">
            <p className="hero-blessing">
              <Shamsa className="size-6 shrink-0 text-[#ac7b30]" />
              <bdi lang="ar">{t("landing.heroBlessing")}</bdi>
            </p>
            <h1>
              {headline}
              {accent && <span className="block text-[#0b8788]">{accent}</span>}
            </h1>
            <p className="mx-auto max-w-md text-base leading-8 text-[#465f68] md:mx-0 lg:text-lg">
              {t("landing.heroSubtitle")}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 md:justify-start lg:gap-6">
              <Link to={pilgrimageTo} className="landing-cta">
                <ScrollText className="size-5 shrink-0" aria-hidden />
                {t("landing.pilgrimage.heroAction", { year: pilgrimageYear })}
                <ArrowLeft className="size-4 shrink-0 ltr:rotate-180" aria-hidden />
              </Link>
              <Link to="/participations" className="inline-flex min-h-11 items-center gap-2 font-bold text-teal-800 hover:underline">
                <Shamsa className="size-5" />
                {t("landing.nav.participations")}
              </Link>
            </div>
          </div>
          <ShrineScene />
        </section>

        <section aria-label={t("landing.servicesTitle")} className="landing-services mx-auto grid w-full max-w-6xl gap-5 px-4 sm:px-8 md:grid-cols-3">
          <ServiceCard
            to={volunteerTo}
            art="service"
            title={t("landing.volunteer.inviteTitle")}
            hint={t("landing.volunteer.hint")}
            action={t("landing.volunteer.inviteAction")}
          />
          <ServiceCard
            to="/introduce-accommodation"
            art="stay"
            title={t("landing.introduceAccommodation.title")}
            hint={t("landing.introduceAccommodation.hint")}
            action={t("landing.introduceAccommodation.action")}
          />
          <ServiceCard
            to="/participations/campaigns"
            art="campaign"
            title={t("landing.participations.listTitle")}
            hint={t("landing.participations.cashHint")}
            action={t("landing.participations.cashAction")}
          />
        </section>

        {news.data?.length ? (
          <section className="mx-auto w-full max-w-6xl px-4 sm:px-8" aria-labelledby="landing-news-title">
            <div className="landing-panel landing-news">
              <header>
                <h2 id="landing-news-title" className="landing-heading">{t("landing.news.title")}</h2>
                <p className="mt-1 text-sm leading-6 text-ink-700">{t("landing.news.hint")}</p>
              </header>
              <ShrineScene variant="pilgrims" />
              <ul className="min-w-0 divide-y divide-teal-900/10">
                {news.data.slice(0, 3).map((item) => (
                  <li key={item.id}>
                    <Link to={`/news/${item.id}`} className="landing-news-link group">
                      <span className="landing-news-cover grid shrink-0 place-items-center overflow-hidden rounded-2xl">
                        {item.imageId ? (
                          <img
                            src={getImageUrl(item.imageId)}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            fetchPriority="low"
                            className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                          />
                        ) : <Newspaper className="size-7 text-teal-800" aria-hidden />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 text-xs text-teal-800">
                          <CalendarDays className="size-3.5" aria-hidden />
                          <DateText value={item.publishedAt} />
                        </span>
                        <div lang={item.contentLocale || locale} dir={languageDir(item.contentLocale || locale)}>
                          <h3 className="mt-1 line-clamp-2 text-base leading-7 font-bold text-[#153e49] group-hover:text-teal-800">
                            {item.title}
                          </h3>
                          {item.summary && (
                            <p className="mt-1 line-clamp-2 text-sm leading-6 text-ink-700">{item.summary}</p>
                          )}
                        </div>
                      </div>
                      <span className="sr-only">{t("landing.news.readMore")}</span>
                      <ArrowLeft className="size-5 shrink-0 text-teal-800 ltr:rotate-180" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <section ref={updatesRef} className="mx-auto w-full max-w-6xl px-4 sm:px-8">
          <div className="landing-panel">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="mb-3 max-w-2xl">
                <h2 className="landing-heading">
                  {t("landing.announcements.title")}
                </h2>
                <p className="mt-1 text-sm leading-6 text-ink-500">
                  {t("landing.announcements.hint")}
                </p>
              </div>
              <div
                role="group"
                aria-label={t("landing.announcements.title")}
                className="mb-3 flex flex-wrap gap-2"
              >
                {(Object.keys(audienceIcons) as AnnouncementAudience[]).map(
                  (value) => {
                    const Icon = audienceIcons[value];
                    const selected = audience === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setAudience(value)}
                        className={`inline-flex min-h-10 items-center gap-2 rounded-2xl px-3.5 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 ${
                          selected
                            ? "bg-teal-100 text-teal-900 ring-1 ring-teal-400"
                            : "text-ink-700 hover:bg-teal-50 hover:text-teal-800"
                        }`}
                      >
                        <Icon className="size-4" aria-hidden />
                        {t(`landing.announcements.audiences.${value}`)}
                      </button>
                    );
                  },
                )}
              </div>
            </div>
            <div aria-live="polite">
              {announcements.isSuccess && !audienceItems.length ? (
                <FormEmptyHint>
                  {t("landing.announcements.empty")}
                </FormEmptyHint>
              ) : audienceItems.length ? (
                <div className="grid gap-2">
                  {audienceItems.map((item) => (
                    <Link
                      key={item.id}
                      to={`/announcements/${item.id}`}
                      className="group flex items-start gap-3 rounded-2xl bg-cream-50 px-4 py-4 transition hover:bg-teal-50"
                    >
                      <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                        <Megaphone className="size-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="inline-flex items-center gap-2 text-xs text-ink-400">
                          <CalendarDays className="size-3.5" aria-hidden />
                          <DateText value={item.publishedAt} />
                        </span>
                        <span
                          className="mt-1 block font-semibold text-ink-900"
                          lang={item.contentLocale || locale}
                          dir={languageDir(item.contentLocale || locale)}
                        >
                          {item.title}
                        </span>
                        <span
                          className="mt-0.5 line-clamp-2 text-sm leading-6 text-ink-500"
                          lang={item.contentLocale || locale}
                          dir={languageDir(item.contentLocale || locale)}
                        >
                          {item.body}
                        </span>
                      </span>
                      <ArrowLeft
                        className="mt-2 size-4 shrink-0 text-ink-300 ltr:rotate-180 group-hover:text-teal-600"
                        aria-hidden
                      />
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {campaigns.data?.length ? (
          <LandingSection
            title={t("landing.participations.sectionTitle")}
            hint={t("landing.participations.sectionHint")}
          >
            <Suspense fallback={<div className="min-h-56" aria-busy="true" />}>
              <CampaignSlider items={campaigns.data} />
            </Suspense>
          </LandingSection>
        ) : null}
      </div>
    </LandingShell>
  );
}
