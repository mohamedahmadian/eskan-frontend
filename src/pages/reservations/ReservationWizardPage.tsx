import {
  Ban,
  CalendarClock,
  CircleX,
  ClipboardCheck,
  HeartHandshake,
  Hourglass,
  MessageSquareWarning,
  RotateCcw,
  Send,
  ShieldAlert,
  Timer,
  Ticket,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useTranslation, Trans } from "react-i18next";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import { toast } from "sonner";
import {
  Button,
  LoadingState,
  PageHeader,
  cardClassName,
  listShellClassName,
} from "../../components/ui/Form";
import { DateText } from "../../components/ui/DateText";
import { confirmToast } from "../../components/ui/confirmToast";
import { api, getApiErrorMessage } from "../../lib/api";
import { elapsedDurationParts, formatNumber } from "../../lib/datetime";
import type { Reservation } from "../../types/app";
import {
  canOwnerHardDelete,
  createWizardPath,
  currentStepFromStatus,
  isOwnerCreateDraft,
  ownerCanEditStep,
  type ReservationStepCode,
} from "./reservation-steps";
import { useDeleteOwnerDraft } from "./useDeleteOwnerDraft";
import { ReservationStatusBadge } from "./ReservationStatusBadge";
import { CompanionsStep } from "./ReservationCompanionsStep";
import { ReservationContactsStep } from "./ReservationContactsStep";
import { ReservationTravelStep } from "./ReservationTravelStep";
import { ReservationStepReadonly } from "./ReservationStepReadonly";
import { ReservationCompleteSummary } from "./ReservationCompleteSummary";
import { ReservationPlacementStep } from "./ReservationPlacementPanel";
import { ReservationTravelSummary } from "./ReservationTravelSummary";
import { ReservationWizardShell } from "./ReservationWizardShell";
import { InsuranceStep } from "./ReservationInsuranceStep";
import { ReservationPermitPanel } from "./ReservationPermitPanel";
import { ReservationCodeBadge } from "./ReservationCodeBadge";
import { ReservationTitleMeta } from "./ReservationSectionHeader";

export function ReservationWizardPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const locale = i18n.language.split("-")[0] ?? "fa";
  const { id } = useParams();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const query = useQuery({
    queryKey: ["reservations", id],
    enabled: Boolean(id),
    retry: (failureCount, error) => {
      const status = axios.isAxiosError(error) ? error.response?.status : 0;
      if (status === 404 || status === 403) return false;
      return failureCount < 3;
    },
    queryFn: async () => {
      const { data } = await api.get<Reservation>(`/reservations/${id}`);
      return data;
    },
  });

  const notFound =
    query.isError &&
    axios.isAxiosError(query.error) &&
    query.error.response?.status === 404;

  useEffect(() => {
    if (!notFound) return;
    toast.error(t("reservations.notFound"), { id: "reservation-not-found" });
    queryClient.removeQueries({ queryKey: ["reservations", id] });
    navigate("/my-reservations", { replace: true });
  }, [notFound, id, navigate, queryClient, t]);

  const reservation = query.data;
  const currentStep = reservation
    ? currentStepFromStatus(reservation.status, reservation.type, reservation)
    : "travel";
  const defaultViewedStep: ReservationStepCode | null =
    reservation?.status === "CANCELLED"
      ? null
      : reservation?.status === "COMPLETED"
        ? "complete"
        : currentStep;
  const [viewedStep, setViewedStep] = useState<ReservationStepCode | null>(
    defaultViewedStep,
  );

  useEffect(() => {
    setViewedStep(defaultViewedStep);
  }, [defaultViewedStep]);

  if (!id || query.isLoading || notFound) return <LoadingState />;
  if (query.isError || !reservation) {
    const status = axios.isAxiosError(query.error)
      ? query.error.response?.status
      : 0;
    const message =
      status === 403
        ? t("reservations.forbidden")
        : status === 404
          ? t("reservations.notFound")
          : t("common.error");
    return <p className="text-sm text-red-700">{message}</p>;
  }

  if (isOwnerCreateDraft(reservation)) {
    return <Navigate to={createWizardPath(reservation.id)} replace />;
  }

  const blocked =
    reservation.status === "REJECTED" || reservation.status === "CANCELLED";

  return (
    <div className={listShellClassName}>
      <PageHeader
        icon={Ticket}
        title={`${t("reservations.wizard")} ${formatNumber(reservation.year, locale)}`}
        subtitle={
          <ReservationTitleMeta
            reservation={reservation}
            extra={
              reservation.status === "PENDING_MANAGEMENT_REVIEW" ||
              reservation.status === "CANCELLED" ? null : (
                <ReservationStatusBadge status={reservation.status} />
              )
            }
          />
        }
        action={
          reservation.status === "CANCELLED" &&
          canOwnerHardDelete(reservation, user?.id) ? (
            <DeleteCancelledFileButton reservationId={reservation.id} />
          ) : reservation.status !== "COMPLETED" && !blocked ? (
            <CancelFileButton reservationId={reservation.id} />
          ) : undefined
        }
      />
      {reservation.permitStatus === "REJECTED" && !blocked ? (
        <PermitRejectedBanner reason={reservation.permitRejectionReason} />
      ) : null}
      {reservation.status === "REJECTED" ? (
        <RejectedBanner
          rejectedAt={reservation.rejectedAt}
          reason={reservation.rejectionReason}
        />
      ) : null}
      {reservation.status === "CANCELLED" ? (
        <CancelledBanner cancelledAt={reservation.cancelledAt} />
      ) : null}
      {reservation.status === "PENDING_MANAGEMENT_REVIEW" ? (
        <ReviewWaitingBanner
          code={reservation.code}
          submittedAt={reservation.basicInfoCompletedAt ?? reservation.createdAt}
        />
      ) : null}
      {reservation.returnedToStatus === reservation.status &&
      reservation.status !== "REJECTED" ? (
        <ReturnedBanner />
      ) : null}

      {reservation.status === "REJECTED" ? null : (
        <ReservationWizardShell
          reservation={reservation}
          viewedStep={viewedStep}
          onViewStep={setViewedStep}
        >
          {reservation.status === "CANCELLED" ? (
            viewedStep ? (
              <ReservationStepReadonly
                reservation={reservation}
                step={viewedStep}
                onBack={() => setViewedStep(null)}
                backLabel={t("reservations.backToFileInfo")}
              />
            ) : (
              <ReservationCompleteSummary
                reservation={reservation}
                variant="cancelled"
              />
            )
          ) : viewedStep &&
            viewedStep !== currentStep &&
            !ownerCanEditStep(viewedStep, reservation.status, reservation.type) ? (
            <ReservationStepReadonly
              reservation={reservation}
              step={viewedStep}
            />
          ) : (
            <ActiveStep
              reservation={reservation}
              step={viewedStep ?? currentStep}
              onChanged={() =>
                queryClient.invalidateQueries({ queryKey: ["reservations", id] })
              }
              onGoToStep={setViewedStep}
            />
          )}
        </ReservationWizardShell>
      )}
    </div>
  );
}

function ActiveStep({
  reservation,
  onChanged,
  onGoToStep,
  step,
}: {
  reservation: Reservation;
  onChanged: () => void;
  onGoToStep?: (step: ReservationStepCode) => void;
  step?: ReservationStepCode;
}) {
  const active = step ?? currentStepFromStatus(reservation.status, reservation.type, reservation);
  if (active === "travel") {
    return <ReservationTravelStep reservation={reservation} onChanged={onChanged} />;
  }
  if (active === "review") {
    return <ReviewStep reservation={reservation} onChanged={onChanged} />;
  }
  if (active === "companions") {
    return (
      <CompanionsStep
        reservation={reservation}
        onChanged={onChanged}
        onGoToStep={onGoToStep}
      />
    );
  }
  if (active === "contacts") {
    return (
      <ReservationContactsStep
        reservation={reservation}
        onChanged={onChanged}
        onGoToStep={onGoToStep}
      />
    );
  }
  if (active === "insurance") {
    return (
      <InsuranceStep
        reservation={reservation}
        onChanged={onChanged}
        onGoToStep={onGoToStep}
      />
    );
  }
  if (active === "placement" && reservation.status !== "COMPLETED") {
    return <ReservationPlacementStep reservation={reservation} />;
  }
  return <ReservationCompleteSummary reservation={reservation} />;
}

function ReviewStep({
  reservation,
  onChanged,
}: {
  reservation: Reservation;
  onChanged: () => void;
}) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.split("-")[0] ?? "fa";
  return (
    <div className="space-y-4">
      <ReservationTravelSummary
        reservation={reservation}
        variant="review"
        hint={
          reservation.managementReviewedAt
            ? t("reservations.reviewAuto")
            : t("reservations.reviewSummaryHint", {
                year: formatNumber(reservation.year, locale),
              })
        }
      />
      {reservation.type === "CARAVAN" ? (
        <ReservationPermitPanel
          reservation={reservation}
          mode="user"
          onChanged={onChanged}
        />
      ) : null}
    </div>
  );
}

function CancelledAtDate({ value }: { value: string | null }) {
  return (
    <span className="mx-1 inline-flex align-baseline text-red-800">
      <DateText value={value} withTime />
    </span>
  );
}

function CancelledBanner({ cancelledAt }: { cancelledAt: string | null }) {
  const { t } = useTranslation();
  return (
    <aside
      className="mb-4 flex flex-col items-center gap-3 rounded-[28px] border-2 border-red-200 bg-gradient-to-b from-red-50 via-white to-white px-5 py-7 text-center shadow-[0_16px_36px_rgba(185,28,28,0.14)]"
      role="status"
    >
      <span className="flex size-16 items-center justify-center rounded-3xl bg-red-500 text-white shadow-[0_10px_22px_rgba(185,28,28,0.28)]">
        <Ban className="size-8" aria-hidden />
      </span>
      <p className="text-xl font-bold leading-8 text-red-700 sm:text-2xl">
        <Trans
          i18nKey="reservations.cancelledByYou"
          components={{ date: <CancelledAtDate value={cancelledAt} /> }}
        />
      </p>
      <p className="max-w-lg text-sm leading-7 text-ink-700">
        {t("reservations.cancelledHint")}
      </p>
    </aside>
  );
}

function RejectedBanner({
  rejectedAt,
  reason,
}: {
  rejectedAt: string | null;
  reason: string | null;
}) {
  const { t } = useTranslation();
  return (
    <aside
      className="mb-4 flex flex-col items-center gap-3 rounded-[28px] border-2 border-red-200 bg-gradient-to-b from-red-50 via-white to-white px-5 py-7 text-center shadow-[0_16px_36px_rgba(185,28,28,0.14)]"
      role="status"
    >
      <span className="flex size-16 items-center justify-center rounded-3xl bg-red-500 text-white shadow-[0_10px_22px_rgba(185,28,28,0.28)]">
        <CircleX className="size-8" aria-hidden />
      </span>
      <p className="max-w-2xl text-lg font-bold leading-8 text-red-700 sm:text-xl">
        {t("reservations.ownerRejectedTitle")}
      </p>
      <p className="max-w-lg text-sm leading-7 text-ink-700">
        {t("reservations.ownerRejectedHint")}
      </p>
      {rejectedAt ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-white px-3 py-1 text-xs text-ink-800 shadow-sm">
          <CalendarClock className="size-3.5 shrink-0 text-red-500" aria-hidden />
          <span className="text-ink-500">{t("reservations.ownerRejectedAt")}</span>
          <span className="font-semibold">
            <DateText value={rejectedAt} withTime />
          </span>
        </span>
      ) : null}
      {reason ? (
        <div
          className="mt-1 w-full max-w-xl rounded-2xl border border-red-200 bg-red-50/70 p-3.5 text-start"
          role="alert"
        >
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <MessageSquareWarning className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-red-700">
                {t("reservations.ownerRejectionReasonTitle")}
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-7 text-ink-800">
                {reason}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  );
}

function PermitRejectedBanner({ reason }: { reason: string | null }) {
  const { t } = useTranslation();
  return (
    <aside
      className="mb-4 rounded-2xl border border-red-200 bg-gradient-to-e from-red-50 via-white to-white px-3.5 py-3 shadow-[0_6px_16px_rgba(185,28,28,0.1)]"
      role="alert"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-500 text-white shadow-[0_6px_14px_rgba(185,28,28,0.25)]">
          <ShieldAlert className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-red-700">
            {t("reservations.permitRejectedBannerTitle")}
          </p>
          <p className="mt-1 text-xs leading-6 text-ink-700">
            {t("reservations.permitRejectedBannerHint")}
          </p>
          {reason ? (
            <p className="mt-1.5 text-xs leading-6 text-ink-800">
              <span className="font-semibold text-red-700">
                {t("reservations.rejectionReason")}:
              </span>{" "}
              {reason}
            </p>
          ) : null}
        </div>
      </div>
    </aside>
  );
}

function ReturnedBanner() {
  const { t } = useTranslation();
  return (
    <div className={`${cardClassName} mb-4 border-teal-100 p-4`}>
      <p className="flex items-center gap-2 font-medium text-teal-800">
        <RotateCcw className="size-4 shrink-0" aria-hidden />
        {t("reservations.returnedTitle")}
      </p>
      <p className="mt-1 text-sm text-ink-600">{t("reservations.returnedHint")}</p>
    </div>
  );
}

function reviewWaitElapsedLabel(
  submittedAt: string,
  locale: string,
  t: (key: string, options?: { count?: string }) => string,
) {
  const parts = elapsedDurationParts(submittedAt);
  if (!parts) return null;
  const n = (value: number) => formatNumber(value, locale);
  const totalHours = parts.days * 24 + parts.hours;
  const chunks: string[] = [];
  if (totalHours > 0) {
    chunks.push(t("reservations.elapsedHour", { count: n(totalHours) }));
  }
  if (parts.minutes > 0) {
    chunks.push(t("reservations.elapsedMinute", { count: n(parts.minutes) }));
  }
  if (!chunks.length) return null;
  return chunks.join(t("reservations.elapsedJoin"));
}

function ReviewWaitingBanner({
  code,
  submittedAt,
}: {
  code: string;
  submittedAt: string;
}) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language.split("-")[0] ?? "fa";
  const elapsed = reviewWaitElapsedLabel(submittedAt, locale, t);
  const points = [
    { icon: Send, text: t("reservations.reviewWaiting") },
    { icon: ClipboardCheck, text: t("reservations.reviewWaitingContinue") },
    { icon: HeartHandshake, text: t("reservations.reviewWaitingBenefits") },
  ] as const;

  return (
    <aside
      className="mb-4 rounded-2xl border border-teal-200 bg-gradient-to-e from-teal-50 via-white to-white px-4 py-3 shadow-[0_6px_16px_rgba(46,189,182,0.1)]"
      role="status"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-teal-500 text-white shadow-[0_6px_14px_rgba(46,189,182,0.28)]">
          <Hourglass className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-teal-800">
              {t("reservations.statuses.PENDING_MANAGEMENT_REVIEW")}
            </p>
            <ReservationCodeBadge code={code} size="lg" highlighted />
          </div>
          <ul className="mt-2 space-y-1">
            {points.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.text} className="flex items-start gap-2">
                  <Icon
                    className="mt-0.5 size-3.5 shrink-0 text-teal-600"
                    aria-hidden
                  />
                  <p className="text-xs leading-5 text-ink-600">{item.text}</p>
                </li>
              );
            })}
          </ul>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-800">
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="size-3.5 shrink-0 text-teal-600" aria-hidden />
              <span className="text-ink-500">
                {t("reservations.reviewSubmittedAt")}
              </span>
              <span className="font-semibold">
                <DateText value={submittedAt} withTime />
              </span>
            </span>
            {elapsed ? (
              <span className="inline-flex items-center gap-1.5">
                <Timer className="size-3.5 shrink-0 text-teal-600" aria-hidden />
                <span className="text-ink-500">
                  {t("reservations.reviewElapsed")}
                </span>
                <span className="font-semibold">{elapsed}</span>
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </aside>
  );
}

function DeleteCancelledFileButton({ reservationId }: { reservationId: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const deleteFile = useDeleteOwnerDraft();
  return (
    <Button
      type="button"
      variant="ghost"
      className="self-start text-red-600 hover:bg-red-50 hover:text-red-700"
      onClick={() =>
        deleteFile(
          reservationId,
          () => navigate("/my-reservations", { replace: true }),
          "cancelled",
        )
      }
    >
      <Trash2 className="size-4" aria-hidden />
      {t("reservations.deleteDraft")}
    </Button>
  );
}

function CancelFileButton({ reservationId }: { reservationId: string }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  return (
    <Button
      type="button"
      variant="danger"
      className="self-start"
      onClick={() =>
        confirmToast({
          title: t("reservations.confirmCancelFile"),
          confirmLabel: t("reservations.cancelFile"),
          cancelLabel: t("common.cancel"),
          confirmVariant: "danger",
          onConfirm: async () => {
            try {
              await api.post(`/reservations/${reservationId}/cancel`);
              toast.success(t("reservations.cancelledOk"));
              void queryClient.invalidateQueries({
                queryKey: ["reservations", reservationId],
              });
              void queryClient.invalidateQueries({
                queryKey: ["reservations", "mine"],
              });
            } catch (error) {
              toast.error(getApiErrorMessage(error, t("common.error")));
            }
          },
        })
      }
    >
      <Ban className="size-4" aria-hidden />
      {t("reservations.cancelFile")}
    </Button>
  );
}

