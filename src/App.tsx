import { lazy, Suspense, type ComponentType } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { EscapeBackListener } from "./components/ui/EscapeBackListener";
import { NavigationHistoryProvider } from "./lib/navigation-history";
import { Toaster } from "sonner";
import { AuthProvider } from "./auth/AuthProvider";
import { LoadingState } from "./components/ui/LoadingState";
import { RouteErrorBoundary } from "./routes/RouteErrorBoundary";
import { useSelectNumberOnFocus } from "./hooks/useSelectNumberOnFocus";
import { languages, loadPageTranslations, type AppLanguage } from "./i18n";
import { HomePage } from "./routes/HomePage";
import { WelcomeRedirect } from "./routes/WelcomeRedirect";
import { LegacyProfileRedirect } from "./routes/LegacyProfileRedirect";

function lazyPage(load: () => Promise<ComponentType>) {
  return lazy(async () => {
    const [page] = await Promise.all([load(), loadPageTranslations()]);
    return { default: page };
  });
}

const LoginPage = lazyPage(() => import("./pages/LoginPage").then(m => m.LoginPage));
const PublicAboutPage = lazyPage(() => import("./pages/landing/PublicAboutPage").then(m => m.PublicAboutPage));
const PublicAccommodationIntroducePage = lazyPage(() => import("./pages/landing/PublicAccommodationIntroducePage").then(m => m.PublicAccommodationIntroducePage));
const PublicAnnouncementPage = lazyPage(() => import("./pages/landing/PublicAnnouncementPage").then(m => m.PublicAnnouncementPage));
const PublicContactPage = lazyPage(() => import("./pages/landing/PublicContactPage").then(m => m.PublicContactPage));
const PublicNewsPage = lazyPage(() => import("./pages/landing/PublicNewsPage").then(m => m.PublicNewsPage));
const PublicSiteHomePage = lazyPage(() => import("./routes/HomePage").then(m => m.PublicSiteHomePage));
const PublicAccommodationPage = lazyPage(() => import("./pages/public-places/PublicAccommodationPage").then(m => m.PublicAccommodationPage));
const PublicWalkingStationPage = lazyPage(() => import("./pages/public-places/PublicWalkingStationPage").then(m => m.PublicWalkingStationPage));
const PublicProfilePage = lazyPage(() => import("./pages/public-profile/PublicProfilePage").then(m => m.PublicProfilePage));
const ImpersonateEndedPage = lazyPage(() => import("./pages/ImpersonateEndedPage").then(m => m.ImpersonateEndedPage));
const ImpersonateEntryPage = lazyPage(() => import("./pages/ImpersonateEntryPage").then(m => m.ImpersonateEntryPage));
const ForgotPasswordPage = lazyPage(() => import("./pages/ForgotPasswordPage").then(m => m.ForgotPasswordPage));
const RegisterPage = lazyPage(() => import("./pages/RegisterPage").then(m => m.RegisterPage));
const CampaignsEntry = lazyPage(() => import("./routes/CampaignsEntry").then(m => m.CampaignsEntry));
const InKindEntry = lazyPage(() => import("./routes/InKindEntry").then(m => m.InKindEntry));
const ParticipationsEntry = lazyPage(() => import("./routes/ParticipationsEntry").then(m => m.ParticipationsEntry));
const PublicIceVoucherPage = lazyPage(() => import("./pages/public-vouchers/PublicIceVoucherPage").then(m => m.PublicIceVoucherPage));
const PublicItemVoucherPage = lazyPage(() => import("./pages/public-vouchers/PublicItemVoucherPage").then(m => m.PublicItemVoucherPage));
const DashboardRoutes = lazyPage(() => import("./DashboardRoutes").then(m => m.default));

const queryClient = new QueryClient();

function AppToaster() {
  const { i18n } = useTranslation();
  const lang = (i18n.language.split("-")[0] as AppLanguage) || "fa";
  return (
    <Toaster
      richColors
      position="bottom-center"
      className="app-toaster"
      swipeDirections={["bottom", "left", "right"]}
      dir={languages[lang]?.dir ?? "rtl"}
    />
  );
}

export default function App() {
  useSelectNumberOnFocus();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <NavigationHistoryProvider>
            <EscapeBackListener />
            <AppToaster />
            <RouteErrorBoundary>
              <Suspense fallback={<LoadingState variant="fullscreen" />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/site" element={<PublicSiteHomePage />} />
                  <Route path="/news/:id" element={<PublicNewsPage />} />
                  <Route
                    path="/announcements/:id"
                    element={<PublicAnnouncementPage />}
                  />
                  <Route
                    path="/participations"
                    element={<ParticipationsEntry />}
                  />
                  <Route
                    path="/participations/campaigns"
                    element={<CampaignsEntry />}
                  />
                  <Route
                    path="/participations/in-kind"
                    element={<InKindEntry />}
                  />
                  <Route path="/about" element={<PublicAboutPage />} />
                  <Route
                    path="/introduce-accommodation"
                    element={<PublicAccommodationIntroducePage />}
                  />
                  <Route path="/contact" element={<PublicContactPage />} />
                  <Route path="/welcome/*" element={<WelcomeRedirect />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/impersonate" element={<ImpersonateEntryPage />} />
                  <Route path="/impersonate-ended" element={<ImpersonateEndedPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/v/item/:code" element={<PublicItemVoucherPage />} />
                  <Route path="/v/ice/:code" element={<PublicIceVoucherPage />} />
                  <Route path="/zaer/:id" element={<PublicProfilePage />} />
                  <Route path="/p/:id" element={<LegacyProfileRedirect />} />
                  <Route path="/a/:id" element={<PublicAccommodationPage />} />
                  <Route path="/s/:id" element={<PublicWalkingStationPage />} />
                  <Route path="*" element={<DashboardRoutes />} />
                </Routes>
              </Suspense>
            </RouteErrorBoundary>
          </NavigationHistoryProvider>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
