import {
  ArrowRightLeft,
  BadgeCheck,
  Building2,
  Check,
  Hash,
  Hourglass,
  Info,
  LayoutGrid,
  MapPin,
  MapPinned,
  Mars,
  Milestone,
  Navigation,
  Phone,
  Route,
  Share2,
  Smartphone,
  UserRoundCog,
  Venus,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import { OsmMapPicker } from "../../components/ui/OsmMapPicker";
import { Button, cardClassName } from "../../components/ui/Form";
import { CopyableDigits } from "../../components/ui/CopyableDigits";
import { hasMenuAccess } from "../../routes/RequireMenuAccess";
import {
  FormCard,
  FormCardHeaderDecor,
  FormFactTile,
  formCardBodyClassName,
} from "../../components/ui/FormLayout";
import { formatNumber } from "../../lib/datetime";
import { isAdmin, isPilgrim } from "../../lib/roles";
import type {
  Reservation,
  ReservationAllocationSummary,
  ReservationStayAccommodation,
  UserGender,
} from "../../types/app";
import { showMashhadPlacement, showRoutePlacement, workingHeadcount } from "./reservation-steps";
import { ReservationRoutePlacementPanel } from "./ReservationRoutePlacementPanel";
import {
  ReservationPlacementSmsButton,
  buildMashhadPlacementSmsBody,
  reservationSmsPhone,
} from "./ReservationPlacementSms";
import { ReservationCodeBadge } from "./ReservationCodeBadge";
import { PlacementStatusBadge } from "./ReservationStatusBadge";

type StayTone = "teal" | "mint";

const genderTone: Record<UserGender, StayTone> = {
  MALE: "teal",
  FEMALE: "mint",
};

function stayManager(
  accommodation: ReservationStayAccommodation | undefined,
  _year?: number,
) {
  const managers = accommodation?.managers ?? [];
  if (!managers.length) return null;
  const ranked = [...managers].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
  const user = ranked[0]?.user;
  const name = user?.fullName?.trim() || null;
  const phone = user?.phone?.trim() || null;
  if (!name && !phone) return null;
  return { name, phone };
}

function asHref(value: string | null | undefined) {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

function TextOrLink({ value }: { value: string | null | undefined }) {
  const text = value?.trim() || "";
  if (!text) return null;
  const href = asHref(text);
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        dir="ltr"
        className="break-all text-teal-800 underline-offset-4 hover:underline"
      >
        {text}
      </a>
    );
  }
  return <span className="break-words">{text}</span>;
}

export function ReservationPlacementPanel({
  reservation,
  footer,
}: {
  reservation: Reservation;
  footer?: ReactNode;
}) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const locale = i18n.language.split("-")[0] ?? "fa";
  const n = (value: number) => formatNumber(value, locale);
  const counts = workingHeadcount(reservation);
  const individual = reservation.type === "INDIVIDUAL";
  const allocations = reservation.allocations ?? [];
  const status = reservation.placementStatus;
  const placed = status === "PLACED";
  const partial = status === "PARTIAL";
  const manageTo = hasMenuAccess("/placements", user?.modules ?? [])
    ? `/placements/${reservation.id}`
    : null;
  const showPlacementSms = !isPilgrim(user) || isAdmin(user) || Boolean(manageTo);

  const maleAllocations = allocations.filter((item) => item.gender === "MALE");
  const femaleAllocations = allocations.filter(
    (item) => item.gender === "FEMALE",
  );
  const individualGender: UserGender = counts.male >= 1 ? "MALE" : "FEMALE";
  const individualAllocation =
    allocations.find((item) => item.gender === individualGender) ??
    allocations[0] ??
    null;

  const statusLabel = placed
    ? t("placements.statuses.PLACED")
    : partial
      ? t("placements.statuses.PARTIAL")
      : t("reservations.placementUnassigned");
  const hint = partial
    ? t("reservations.completedBodyPartial")
    : t("reservations.placementPendingHint");

  return (
    <FormCard
      icon={LayoutGrid}
      title={t("reservations.placementPanelTitle")}
      action={
        showPlacementSms ? (
          <ReservationPlacementSmsButton
            title={t("reservations.smsPreviewTitle")}
            phone={reservationSmsPhone(reservation)}
            body={buildMashhadPlacementSmsBody(reservation, locale, t)}
          />
        ) : undefined
      }
      chips={
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium shadow-[0_4px_10px_rgba(20,40,40,0.05)] ring-1 ${
            placed
              ? "text-teal-800 ring-teal-100"
              : partial
                ? "text-mint-800 ring-mint-100"
                : "text-ink-700 ring-line"
          }`}
        >
          {placed ? (
            <Check className="size-3 shrink-0 text-teal-600" aria-hidden />
          ) : (
            <Hourglass className="size-3 shrink-0 text-teal-600" aria-hidden />
          )}
          <span>{t("reservations.placementStatusLabel")}</span>
          <span>{statusLabel}</span>
        </span>
      }
    >
      <div className={formCardBodyClassName}>
        {placed ? null : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <p className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-sm font-semibold text-ink-900">
                <span>{t("reservations.placementStatusLabel")}</span>
                <PlacementStatusBadge status={status} />
              </p>
              {manageTo ? (
                <Link to={manageTo} className="ms-auto shrink-0">
                  <Button type="button">
                    <Building2 className="size-4" aria-hidden />
                    {t("placements.allocateManual")}
                  </Button>
                </Link>
              ) : null}
            </div>
            {partial ? (
              <div className="flex items-start gap-3 rounded-2xl border border-mint-100 bg-gradient-to-e from-mint-50 via-white to-teal-50/40 px-4 py-3.5 shadow-[0_8px_20px_rgba(20,40,40,0.05)]">
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-mint-500 text-white shadow-[0_8px_16px_rgba(63,214,190,0.24)]">
                  <Info className="size-4" aria-hidden />
                </span>
                <p className="pt-1.5 text-sm leading-7 text-ink-700">{hint}</p>
              </div>
            ) : (
              <div className="rounded-[22px] border border-teal-200 bg-gradient-to-b from-teal-50 via-white to-mint-50 px-5 py-6 text-center shadow-[0_12px_28px_rgba(46,189,182,0.14)]">
                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-teal-500 text-white shadow-[0_8px_16px_rgba(46,189,182,0.28)]">
                  <Hourglass className="size-5" aria-hidden />
                </span>
                <p className="mx-auto mt-3 max-w-xl text-base font-bold leading-8 text-ink-900">
                  {hint}
                </p>
              </div>
            )}
          </div>
        )}

        {individual ? (
          <StayCard
            title={t("reservations.placementStayTitle")}
            gender={individualGender}
            needed={1}
            accommodated={
              individualGender === "MALE"
                ? (reservation.accommodatedMaleCount ?? 0)
                : (reservation.accommodatedFemaleCount ?? 0)
            }
            allocation={individualAllocation}
            year={reservation.year}
            locale={locale}
            formatCount={n}
            manageTo={manageTo}
          />
        ) : (
          <div
            className={`grid gap-4 ${counts.male > 0 && counts.female > 0 ? "xl:grid-cols-2" : ""}`}
          >
            {counts.male > 0 ? (
              <GenderStayColumn
                gender="MALE"
                title={t("reservations.placementStayMale")}
                needed={counts.male}
                accommodated={reservation.accommodatedMaleCount ?? 0}
                allocations={maleAllocations}
                year={reservation.year}
                locale={locale}
                formatCount={n}
                manageTo={manageTo}
              />
            ) : null}
            {counts.female > 0 ? (
              <GenderStayColumn
                gender="FEMALE"
                title={t("reservations.placementStayFemale")}
                needed={counts.female}
                accommodated={reservation.accommodatedFemaleCount ?? 0}
                allocations={femaleAllocations}
                year={reservation.year}
                locale={locale}
                formatCount={n}
                manageTo={manageTo}
              />
            ) : null}
          </div>
        )}
      </div>
      {footer ? (
        <div className="border-t border-line px-5 py-4 sm:px-6">{footer}</div>
      ) : null}
    </FormCard>
  );
}

function GenderStayColumn({
  gender,
  title,
  needed,
  accommodated,
  allocations,
  year,
  locale,
  formatCount,
  manageTo,
}: {
  gender: UserGender;
  title: string;
  needed: number;
  accommodated: number;
  allocations: ReservationAllocationSummary[];
  year: number;
  locale: string;
  formatCount: (value: number) => string;
  manageTo: string | null;
}) {
  const cards = allocations.length ? allocations : [null];
  return (
    <div className="space-y-3">
      {cards.map((allocation, index) => (
        <StayCard
          key={allocation?.id ?? `${gender}-empty`}
          title={title}
          gender={gender}
          needed={needed}
          accommodated={accommodated}
          allocation={allocation}
          year={year}
          locale={locale}
          formatCount={formatCount}
          stackedIndex={allocations.length > 1 ? index + 1 : undefined}
          stackedTotal={allocations.length > 1 ? allocations.length : undefined}
          manageTo={manageTo}
        />
      ))}
    </div>
  );
}

function StayCard({
  title,
  gender,
  needed,
  accommodated,
  allocation,
  year,
  locale,
  formatCount,
  stackedIndex,
  stackedTotal,
  manageTo,
}: {
  title: string;
  gender: UserGender;
  needed: number;
  accommodated?: number;
  allocation: ReservationAllocationSummary | null;
  year: number;
  locale: string;
  formatCount: (value: number) => string;
  stackedIndex?: number;
  stackedTotal?: number;
  manageTo: string | null;
}) {
  const { t } = useTranslation();
  const tone = genderTone[gender];
  const assigned = Boolean(allocation);
  const place = allocation?.accommodation;
  const GenderIcon = gender === "MALE" ? Mars : Venus;
  const header = assigned && place?.name ? place.name : title;
  const statusText = assigned
    ? t("placements.statuses.PLACED")
    : t("reservations.placementUnassigned");
  const people =
    allocation != null
      ? t("accommodations.peopleCount", {
          count: formatCount(allocation.headcount),
        })
      : needed > 0
        ? t("accommodations.peopleCount", { count: formatCount(needed) })
        : null;
  const manager = stayManager(place, year);
  const lat = place?.latitude;
  const lng = place?.longitude;
  const hasPoint =
    lat != null && lng != null && Number.isFinite(lat) && Number.isFinite(lng);
  const distance =
    place?.distanceToShrineKm != null
      ? `${formatNumber(place.distanceToShrineKm, locale)} ${t("accommodations.km")}`
      : "";

  return (
    <article
      className={`${cardClassName} overflow-hidden ${
        tone === "teal" ? "ring-1 ring-teal-100/80" : "ring-1 ring-mint-100/80"
      }`}
    >
      <header
        className={`relative overflow-hidden px-5 py-4 sm:px-5 ${
          tone === "teal"
            ? "bg-gradient-to-e from-teal-50 via-white to-mint-50/40"
            : "bg-gradient-to-e from-mint-50 via-white to-teal-50/40"
        }`}
      >
        <FormCardHeaderDecor />
        <div className="relative flex items-start gap-3">
          <span
            className={`flex size-11 shrink-0 items-center justify-center rounded-2xl text-white ${
              tone === "teal"
                ? "bg-teal-500 shadow-[0_10px_22px_rgba(46,189,182,0.32)]"
                : "bg-mint-500 shadow-[0_10px_22px_rgba(63,214,190),0.28)]"
            }`}
          >
            <GenderIcon className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-ink-900">{header}</h3>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  assigned
                    ? "bg-teal-500 text-white"
                    : "bg-white text-ink-600 ring-1 ring-line"
                }`}
              >
                {assigned ? (
                  <Check className="size-3" aria-hidden />
                ) : (
                  <Hourglass className="size-3" aria-hidden />
                )}
                {statusText}
              </span>
            </div>
            {accommodated != null && accommodated > needed ? (
              <span className="mt-1.5 inline-flex items-center rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                {t("reservations.accommodatedCounts")} · {formatCount(accommodated)}
              </span>
            ) : null}
            <p className="mt-1 text-[11px] leading-5 text-ink-500">
              {assigned ? title : t("reservations.placementStatusLabel")}
              {stackedIndex && stackedTotal
                ? ` · ${formatCount(stackedIndex)} / ${formatCount(stackedTotal)}`
                : null}
              {people ? ` · ${people}` : null}
            </p>
          </div>
          {assigned && manageTo ? (
            <Link to={manageTo} className="ms-auto shrink-0">
              <Button type="button" variant="soft">
                <ArrowRightLeft className="size-4" aria-hidden />
                {t("reservations.changeAccommodation")}
              </Button>
            </Link>
          ) : null}
        </div>
      </header>

      {place?.name?.trim() ||
      place?.address?.trim() ||
      place?.neshanAddress?.trim() ||
      distance ||
      manager?.name ||
      manager?.phone ||
      place?.phone?.trim() ||
      place?.eitaa?.trim() ||
      place?.bale?.trim() ||
      place?.otherSocial?.trim() ? (
        <div className="grid gap-2 p-4 sm:grid-cols-2 sm:gap-3 sm:p-5">
          {place?.name?.trim() ? (
            <FormFactTile
              icon={Building2}
              label={t("accommodations.name")}
              value={place.name}
              tone={tone}
              className="sm:col-span-2"
            />
          ) : null}
          {place?.address?.trim() ? (
            <FormFactTile
              icon={MapPin}
              label={t("accommodations.address")}
              value={<TextOrLink value={place.address} />}
              tone={tone === "teal" ? "mint" : "teal"}
              className="sm:col-span-2"
            />
          ) : null}
          {place?.neshanAddress?.trim() ? (
            <FormFactTile
              icon={Navigation}
              label={t("accommodations.neshanAddress")}
              value={<TextOrLink value={place.neshanAddress} />}
              tone={tone}
              className="sm:col-span-2"
            />
          ) : null}
          {distance ? (
            <FormFactTile
              icon={Route}
              label={t("reservations.placementDistanceToShrine")}
              value={distance}
              tone={tone === "teal" ? "mint" : "teal"}
            />
          ) : null}
          {manager?.name ? (
            <FormFactTile
              icon={UserRoundCog}
              label={t("reservations.placementManager")}
              value={manager.name}
              tone={tone}
            />
          ) : null}
          {manager?.phone ? (
            <FormFactTile
              icon={Smartphone}
              label={t("reservations.placementManagerPhone")}
              value={<CopyableDigits value={manager.phone} empty="" />}
              tone={tone === "teal" ? "mint" : "teal"}
            />
          ) : null}
          {place?.phone?.trim() ? (
            <FormFactTile
              icon={Phone}
              label={t("reservations.placementPhone")}
              value={<CopyableDigits value={place.phone} empty="" />}
              tone={tone}
            />
          ) : null}
          <SocialTile
            eitaa={place?.eitaa}
            bale={place?.bale}
            otherSocial={place?.otherSocial}
            tone={tone}
          />
        </div>
      ) : null}

      {hasPoint ? (
        <StayMap
          latitude={String(lat)}
          longitude={String(lng)}
          pendingLabel={t("reservations.placementMapPending")}
        />
      ) : null}
    </article>
  );
}

function StayMap({
  latitude,
  longitude,
  pendingLabel,
}: {
  latitude: string;
  longitude: string;
  pendingLabel: string;
}) {
  if (!latitude || !longitude) {
    return (
      <div className="border-t border-line bg-gradient-to-b from-cream-50 to-teal-50/30 px-4 py-5 sm:px-5">
        <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-teal-200/80 bg-white/70 text-center sm:h-56">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
            <MapPinned className="size-6" aria-hidden />
          </span>
          <p className="max-w-xs px-3 text-xs leading-6 text-ink-500">
            {pendingLabel}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-line bg-cream-50/60 p-4 sm:p-5">
      <OsmMapPicker
        latitude={latitude}
        longitude={longitude}
        onChange={() => undefined}
        variant="always"
        readOnly
        showShrineDistance
        heightClass="h-80 sm:h-[28rem]"
      />
    </div>
  );
}

function SocialTile({
  eitaa,
  bale,
  otherSocial,
  tone,
}: {
  eitaa?: string | null;
  bale?: string | null;
  otherSocial?: string | null;
  tone: StayTone;
}) {
  const { t } = useTranslation();
  const rows = [
    { label: t("accommodations.eitaa"), value: eitaa },
    { label: t("accommodations.bale"), value: bale },
    { label: t("accommodations.otherSocial"), value: otherSocial },
  ].filter((row) => row.value?.trim());

  if (!rows.length) return null;

  return (
    <article
      className={`rounded-2xl border px-3 py-3 sm:col-span-2 ${
        tone === "teal"
          ? "border-teal-100 bg-gradient-to-b from-teal-50 to-white"
          : "border-mint-100 bg-gradient-to-b from-mint-50 to-white"
      }`}
    >
      <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-500">
        <Share2 className="size-3.5 text-teal-600" aria-hidden />
        {t("reservations.placementSocial")}
      </p>
      <ul className="space-y-1.5">
        {rows.map((row) => (
          <li key={row.label} className="flex items-start gap-2 text-sm">
            <span className="mt-0.5 text-[11px] font-medium text-ink-500">
              {row.label}:
            </span>
            <span className="min-w-0 flex-1 font-semibold text-ink-900">
              <TextOrLink value={row.value} />
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export function ReservationPlacementStep({
  reservation,
  footer,
  embedded = false,
}: {
  reservation: Reservation;
  footer?: ReactNode;
  embedded?: boolean;
}) {
  const { t } = useTranslation();
  const mashhad = showMashhadPlacement(reservation);
  const route = showRoutePlacement(reservation);
  const [tab, setTab] = useState<"mashhad" | "route">("mashhad");
  const shownTab =
    tab === "mashhad" && mashhad
      ? "mashhad"
      : tab === "route" && route
        ? "route"
        : mashhad
          ? "mashhad"
          : "route";
  const showStayTabs = embedded ? mashhad && route : mashhad || route;
  const tabs = [
    {
      id: "mashhad" as const,
      icon: Building2,
      label: t("reservations.placementTabMashhad"),
      enabled: mashhad,
    },
    {
      id: "route" as const,
      icon: Milestone,
      label: t("reservations.placementTabRoute"),
      enabled: route,
    },
  ];

  return (
    <div className="space-y-4">
      {reservation.status === "COMPLETED" && !embedded ? (
        <PlacementFileCompleteBanner code={reservation.code} />
      ) : null}
      {showStayTabs ? (
        <nav className={`px-3 py-3 sm:px-4 ${embedded ? "" : cardClassName}`} role="tablist">
          <div className="mx-auto flex w-full max-w-lg items-start">
            {tabs.map((item, index) => {
              const Icon = item.icon;
              const active = shownTab === item.id;
              return (
                <div key={item.id} className="relative flex min-w-0 flex-1 flex-col items-center">
                  {index < tabs.length - 1 ? (
                    <span className="absolute top-[31px] start-1/2 z-0 h-0.5 w-full bg-teal-200" aria-hidden />
                  ) : null}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    disabled={!item.enabled}
                    onClick={() => setTab(item.id)}
                    className={`group relative z-10 flex w-full flex-col items-center gap-1.5 focus-visible:outline-none ${
                      item.enabled ? "cursor-pointer" : "cursor-not-allowed"
                    }`}
                  >
                    <span
                      className={`flex size-16 items-center justify-center rounded-full border-2 transition-[box-shadow,border-color,background-color] duration-200 group-focus-visible:ring-2 group-focus-visible:ring-teal-400 group-focus-visible:ring-offset-2 ${
                        !item.enabled
                          ? "border-line bg-cream-50 text-ink-300"
                          : active
                            ? "border-teal-500 bg-teal-500 text-white shadow-[0_4px_12px_rgba(46,189,182,0.28)] ring-4 ring-teal-100"
                            : "border-teal-200 bg-white text-teal-700"
                      }`}
                    >
                      <Icon className="size-6" aria-hidden />
                    </span>
                    <span
                      className={`px-1 text-center text-[11px] leading-4 ${
                        !item.enabled
                          ? "text-ink-400"
                          : active
                            ? "font-semibold text-teal-700"
                            : "text-ink-600"
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </nav>
      ) : null}
      {shownTab === "mashhad" && mashhad ? (
        <ReservationPlacementPanel reservation={reservation} />
      ) : null}
      {shownTab === "route" && route ? (
        <ReservationRoutePlacementPanel reservation={reservation} />
      ) : null}
      {footer}
    </div>
  );
}

function PlacementFileCompleteBanner({ code }: { code: string | null | undefined }) {
  const { t } = useTranslation();
  return (
    <aside
      className={`relative overflow-hidden ${cardClassName}`}
      role="status"
    >
      <div className="relative overflow-hidden bg-gradient-to-b from-teal-50 via-white to-mint-50 px-4 py-3.5 sm:px-5">
        <FormCardHeaderDecor />
        <div
          className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-e from-teal-400 via-mint-400 to-teal-500"
          aria-hidden
        />
        <div className="relative flex flex-col items-center text-center">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-teal-500 text-white shadow-[0_8px_16px_rgba(46,189,182,0.32)]">
            <BadgeCheck className="size-5" aria-hidden />
          </span>
          <h2 className="mt-2 text-sm font-bold leading-6 text-ink-900 sm:text-base">
            {t("reservations.placementFileCompleteTitle")}
          </h2>
          <p className="mt-0.5 text-xs leading-5 text-ink-500">
            {t("reservations.placementFileCompleteStage")}
          </p>
          <div className="mt-2.5 flex items-center gap-2 rounded-2xl border border-teal-200 bg-white px-3 py-1.5 shadow-[0_4px_12px_rgba(46,189,182,0.12)]">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-500">
              <Hash className="size-3.5 text-teal-600" aria-hidden />
              {t("reservations.completedTrackingCode")}
            </span>
            {code ? (
              <ReservationCodeBadge code={code} size="md" highlighted />
            ) : (
              <span className="text-sm text-ink-400">—</span>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
