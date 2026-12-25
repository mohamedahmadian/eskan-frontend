import { lazy } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { DashboardLayout } from "./routes/LazyDashboardLayout";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { RequireAccommodationDirectory, RequireAdmin, RequireMenuAccess } from "./routes/RequireMenuAccess";

const CaravanCreatePage = lazy(() => import("./pages/caravans/CaravanCreatePage").then(m => ({ default: m.CaravanCreatePage })));
const CaravanDetailPage = lazy(() => import("./pages/caravans/CaravanDetailPage").then(m => ({ default: m.CaravanDetailPage })));
const CaravanEditPage = lazy(() => import("./pages/caravans/CaravanEditPage").then(m => ({ default: m.CaravanEditPage })));
const CaravanImportPage = lazy(() => import("./pages/caravans/CaravanImportPage").then(m => ({ default: m.CaravanImportPage })));
const CaravanPilgrimageHistoryPage = lazy(() => import("./pages/caravans/CaravanPilgrimageHistoryPage").then(m => ({ default: m.CaravanPilgrimageHistoryPage })));
const CaravanRegisterWizardPage = lazy(() => import("./pages/caravans/CaravanRegisterWizardPage").then(m => ({ default: m.CaravanRegisterWizardPage })));
const CaravanReportPage = lazy(() => import("./pages/caravans/CaravanReportPage").then(m => ({ default: m.CaravanReportPage })));
const CaravansListPage = lazy(() => import("./pages/caravans/CaravansListPage").then(m => ({ default: m.CaravansListPage })));
const MyCaravanCreatePage = lazy(() => import("./pages/caravans/MyCaravanCreatePage").then(m => ({ default: m.MyCaravanCreatePage })));
const MyCaravansListPage = lazy(() => import("./pages/caravans/MyCaravansListPage").then(m => ({ default: m.MyCaravansListPage })));
const GroupCreatePage = lazy(() => import("./pages/groups/GroupCreatePage").then(m => ({ default: m.GroupCreatePage })));
const GroupDetailPage = lazy(() => import("./pages/groups/GroupDetailPage").then(m => ({ default: m.GroupDetailPage })));
const GroupEditPage = lazy(() => import("./pages/groups/GroupEditPage").then(m => ({ default: m.GroupEditPage })));
const GroupsListPage = lazy(() => import("./pages/groups/GroupsListPage").then(m => ({ default: m.GroupsListPage })));
const MyGroupCreatePage = lazy(() => import("./pages/groups/MyGroupCreatePage").then(m => ({ default: m.MyGroupCreatePage })));
const MyGroupsListPage = lazy(() => import("./pages/groups/MyGroupsListPage").then(m => ({ default: m.MyGroupsListPage })));
const MyReservationsListPage = lazy(() => import("./pages/reservations/MyReservationsListPage").then(m => ({ default: m.MyReservationsListPage })));
const ReceptionSettingsPage = lazy(() => import("./pages/reservations/ReceptionSettingsPage").then(m => ({ default: m.ReceptionSettingsPage })));
const ReceptionPage = lazy(() => import("./pages/reception/ReceptionPage").then(m => ({ default: m.ReceptionPage })));
const SupportRequestCreatePage = lazy(() => import("./pages/support-requests/SupportRequestCreatePage").then(m => ({ default: m.SupportRequestCreatePage })));
const SupportRequestDetailPage = lazy(() => import("./pages/support-requests/SupportRequestDetailPage").then(m => ({ default: m.SupportRequestDetailPage })));
const SupportRequestEditPage = lazy(() => import("./pages/support-requests/SupportRequestEditPage").then(m => ({ default: m.SupportRequestEditPage })));
const SupportRequestReportPage = lazy(() => import("./pages/support-requests/SupportRequestReportPage").then(m => ({ default: m.SupportRequestReportPage })));
const SupportRequestsListPage = lazy(() => import("./pages/support-requests/SupportRequestsListPage").then(m => ({ default: m.SupportRequestsListPage })));
const ReservationAdminDetailPage = lazy(() => import("./pages/reservations/ReservationAdminDetailPage").then(m => ({ default: m.ReservationAdminDetailPage })));
const ReservationCreatePage = lazy(() => import("./pages/reservations/ReservationCreatePage").then(m => ({ default: m.ReservationCreatePage })));
const ReservationsAdminListPage = lazy(() => import("./pages/reservations/ReservationsAdminListPage").then(m => ({ default: m.ReservationsAdminListPage })));
const ReservationStatsPage = lazy(() => import("./pages/reservations/ReservationStatsPage").then(m => ({ default: m.ReservationStatsPage })));
const ProvincialMonitoringMapPage = lazy(() => import("./pages/provincial-monitoring/ProvincialMonitoringMapPage").then(m => ({ default: m.ProvincialMonitoringMapPage })));
const ProvincialMonitoringProvincePage = lazy(() => import("./pages/provincial-monitoring/ProvincialMonitoringProvincePage").then(m => ({ default: m.ProvincialMonitoringProvincePage })));
const ProvincialMonitoringCityPage = lazy(() => import("./pages/provincial-monitoring/ProvincialMonitoringCityPage").then(m => ({ default: m.ProvincialMonitoringCityPage })));
const NationalMonitoringPage = lazy(() => import("./pages/national-monitoring/NationalMonitoringPage").then(m => ({ default: m.NationalMonitoringPage })));
const ReservationWizardPage = lazy(() => import("./pages/reservations/ReservationWizardPage").then(m => ({ default: m.ReservationWizardPage })));
const TranslatorReservationsListPage = lazy(() => import("./pages/reservations/TranslatorReservationsListPage").then(m => ({ default: m.TranslatorReservationsListPage })));
const AccountPage = lazy(() => import("./pages/AccountPage").then(m => ({ default: m.AccountPage })));
const MyLocationHistoryPage = lazy(() => import("./pages/location/LocationHistoryPage").then(m => ({ default: m.MyLocationHistoryPage })));
const MyLocationPage = lazy(() => import("./pages/location/MyLocationPage").then(m => ({ default: m.MyLocationPage })));
const ChangePasswordPage = lazy(() => import("./pages/ChangePasswordPage").then(m => ({ default: m.ChangePasswordPage })));
const CitiesListPage = lazy(() => import("./pages/geo/CitiesListPage").then(m => ({ default: m.CitiesListPage })));
const CityCreatePage = lazy(() => import("./pages/geo/CityCreatePage").then(m => ({ default: m.CityCreatePage })));
const CityDetailPage = lazy(() => import("./pages/geo/CityDetailPage").then(m => ({ default: m.CityDetailPage })));
const CityEditPage = lazy(() => import("./pages/geo/CityEditPage").then(m => ({ default: m.CityEditPage })));
const EntryBorderCreatePage = lazy(() => import("./pages/entry-borders/EntryBorderCreatePage").then(m => ({ default: m.EntryBorderCreatePage })));
const EntryBorderDetailPage = lazy(() => import("./pages/entry-borders/EntryBorderDetailPage").then(m => ({ default: m.EntryBorderDetailPage })));
const EntryBorderEditPage = lazy(() => import("./pages/entry-borders/EntryBorderEditPage").then(m => ({ default: m.EntryBorderEditPage })));
const EntryBordersListPage = lazy(() => import("./pages/entry-borders/EntryBordersListPage").then(m => ({ default: m.EntryBordersListPage })));
const CountriesListPage = lazy(() => import("./pages/geo/CountriesListPage").then(m => ({ default: m.CountriesListPage })));
const CountryCreatePage = lazy(() => import("./pages/geo/CountryCreatePage").then(m => ({ default: m.CountryCreatePage })));
const CountryDetailPage = lazy(() => import("./pages/geo/CountryDetailPage").then(m => ({ default: m.CountryDetailPage })));
const CountryEditPage = lazy(() => import("./pages/geo/CountryEditPage").then(m => ({ default: m.CountryEditPage })));
const ProvinceCreatePage = lazy(() => import("./pages/geo/ProvinceCreatePage").then(m => ({ default: m.ProvinceCreatePage })));
const ProvinceDetailPage = lazy(() => import("./pages/geo/ProvinceDetailPage").then(m => ({ default: m.ProvinceDetailPage })));
const ProvinceEditPage = lazy(() => import("./pages/geo/ProvinceEditPage").then(m => ({ default: m.ProvinceEditPage })));
const ProvincesListPage = lazy(() => import("./pages/geo/ProvincesListPage").then(m => ({ default: m.ProvincesListPage })));
const FoodSupplierCreatePage = lazy(() => import("./pages/food-suppliers/FoodSupplierCreatePage").then(m => ({ default: m.FoodSupplierCreatePage })));
const FoodSupplierDetailPage = lazy(() => import("./pages/food-suppliers/FoodSupplierDetailPage").then(m => ({ default: m.FoodSupplierDetailPage })));
const FoodSupplierEditPage = lazy(() => import("./pages/food-suppliers/FoodSupplierEditPage").then(m => ({ default: m.FoodSupplierEditPage })));
const FoodSuppliersListPage = lazy(() => import("./pages/food-suppliers/FoodSuppliersListPage").then(m => ({ default: m.FoodSuppliersListPage })));
const PlaceCreatePage = lazy(() => import("./pages/places/PlaceCreatePage").then(m => ({ default: m.PlaceCreatePage })));
const PlaceDetailPage = lazy(() => import("./pages/places/PlaceDetailPage").then(m => ({ default: m.PlaceDetailPage })));
const PlaceEditPage = lazy(() => import("./pages/places/PlaceEditPage").then(m => ({ default: m.PlaceEditPage })));
const PlacesListPage = lazy(() => import("./pages/places/PlacesListPage").then(m => ({ default: m.PlacesListPage })));
const PlaceTypeCreatePage = lazy(() => import("./pages/place-types/PlaceTypeCreatePage").then(m => ({ default: m.PlaceTypeCreatePage })));
const PlaceTypeDetailPage = lazy(() => import("./pages/place-types/PlaceTypeDetailPage").then(m => ({ default: m.PlaceTypeDetailPage })));
const PlaceTypeEditPage = lazy(() => import("./pages/place-types/PlaceTypeEditPage").then(m => ({ default: m.PlaceTypeEditPage })));
const PlaceTypesListPage = lazy(() => import("./pages/place-types/PlaceTypesListPage").then(m => ({ default: m.PlaceTypesListPage })));
const GovernmentOrganizationCreatePage = lazy(() => import("./pages/government-organizations/GovernmentOrganizationCreatePage").then(m => ({ default: m.GovernmentOrganizationCreatePage })));
const GovernmentOrganizationDetailPage = lazy(() => import("./pages/government-organizations/GovernmentOrganizationDetailPage").then(m => ({ default: m.GovernmentOrganizationDetailPage })));
const GovernmentOrganizationEditPage = lazy(() => import("./pages/government-organizations/GovernmentOrganizationEditPage").then(m => ({ default: m.GovernmentOrganizationEditPage })));
const GovernmentOrganizationsListPage = lazy(() => import("./pages/government-organizations/GovernmentOrganizationsListPage").then(m => ({ default: m.GovernmentOrganizationsListPage })));
const IssueLicensePage = lazy(() => import("./pages/licenses/IssueLicensePage").then(m => ({ default: m.IssueLicensePage })));
const IssuedLicenseDetailPage = lazy(() => import("./pages/licenses/IssuedLicenseDetailPage").then(m => ({ default: m.IssuedLicenseDetailPage })));
const IssuedLicensesPage = lazy(() => import("./pages/licenses/IssuedLicensesPage").then(m => ({ default: m.IssuedLicensesPage })));
const BenefactorCreatePage = lazy(() => import("./pages/benefactors/BenefactorCreatePage").then(m => ({ default: m.BenefactorCreatePage })));
const BenefactorDetailPage = lazy(() => import("./pages/benefactors/BenefactorDetailPage").then(m => ({ default: m.BenefactorDetailPage })));
const BenefactorEditPage = lazy(() => import("./pages/benefactors/BenefactorEditPage").then(m => ({ default: m.BenefactorEditPage })));
const BenefactorsListPage = lazy(() => import("./pages/benefactors/BenefactorsListPage").then(m => ({ default: m.BenefactorsListPage })));
const ContributionCreatePage = lazy(() => import("./pages/participations/ContributionCreatePage").then(m => ({ default: m.ContributionCreatePage })));
const ContributionDetailPage = lazy(() => import("./pages/participations/ContributionDetailPage").then(m => ({ default: m.ContributionDetailPage })));
const ContributionEditPage = lazy(() => import("./pages/participations/ContributionEditPage").then(m => ({ default: m.ContributionEditPage })));
const ContributionGoodCreatePage = lazy(() => import("./pages/participations/ContributionGoodCreatePage").then(m => ({ default: m.ContributionGoodCreatePage })));
const ContributionGoodDetailPage = lazy(() => import("./pages/participations/ContributionGoodDetailPage").then(m => ({ default: m.ContributionGoodDetailPage })));
const ContributionGoodEditPage = lazy(() => import("./pages/participations/ContributionGoodEditPage").then(m => ({ default: m.ContributionGoodEditPage })));
const ContributionGoodsListPage = lazy(() => import("./pages/participations/ContributionGoodsListPage").then(m => ({ default: m.ContributionGoodsListPage })));
const ContributionsListPage = lazy(() => import("./pages/participations/ContributionsListPage").then(m => ({ default: m.ContributionsListPage })));
const ContributionGoodsReportPage = lazy(() => import("./pages/participations/ContributionGoodsReportPage").then(m => ({ default: m.ContributionGoodsReportPage })));
const ContributionsReportPage = lazy(() => import("./pages/participations/ContributionsReportPage").then(m => ({ default: m.ContributionsReportPage })));
const GoodsUnitCreatePage = lazy(() => import("./pages/participations/GoodsUnitCreatePage").then(m => ({ default: m.GoodsUnitCreatePage })));
const GoodsUnitDetailPage = lazy(() => import("./pages/participations/GoodsUnitDetailPage").then(m => ({ default: m.GoodsUnitDetailPage })));
const GoodsUnitEditPage = lazy(() => import("./pages/participations/GoodsUnitEditPage").then(m => ({ default: m.GoodsUnitEditPage })));
const GoodsUnitsListPage = lazy(() => import("./pages/participations/GoodsUnitsListPage").then(m => ({ default: m.GoodsUnitsListPage })));
const BankAccountCreatePage = lazy(() => import("./pages/participations/BankAccountCreatePage").then(m => ({ default: m.BankAccountCreatePage })));
const BankAccountDetailPage = lazy(() => import("./pages/participations/BankAccountDetailPage").then(m => ({ default: m.BankAccountDetailPage })));
const BankAccountEditPage = lazy(() => import("./pages/participations/BankAccountEditPage").then(m => ({ default: m.BankAccountEditPage })));
const BankAccountsListPage = lazy(() => import("./pages/participations/BankAccountsListPage").then(m => ({ default: m.BankAccountsListPage })));
const CampaignsReportPage = lazy(() => import("./pages/participations/CampaignsReportPage").then(m => ({ default: m.CampaignsReportPage })));
const CampaignCreatePage = lazy(() => import("./pages/participations/CampaignCreatePage").then(m => ({ default: m.CampaignCreatePage })));
const CampaignDetailPage = lazy(() => import("./pages/participations/CampaignDetailPage").then(m => ({ default: m.CampaignDetailPage })));
const CampaignEditPage = lazy(() => import("./pages/participations/CampaignEditPage").then(m => ({ default: m.CampaignEditPage })));
const CryptoWalletCreatePage = lazy(() => import("./pages/participations/CryptoWalletCreatePage").then(m => ({ default: m.CryptoWalletCreatePage })));
const CryptoWalletDetailPage = lazy(() => import("./pages/participations/CryptoWalletDetailPage").then(m => ({ default: m.CryptoWalletDetailPage })));
const CryptoWalletEditPage = lazy(() => import("./pages/participations/CryptoWalletEditPage").then(m => ({ default: m.CryptoWalletEditPage })));
const CryptoWalletsListPage = lazy(() => import("./pages/participations/CryptoWalletsListPage").then(m => ({ default: m.CryptoWalletsListPage })));
const ParticipantCreatePage = lazy(() => import("./pages/participations/ParticipantCreatePage").then(m => ({ default: m.ParticipantCreatePage })));
const ParticipantDetailPage = lazy(() => import("./pages/participations/ParticipantDetailPage").then(m => ({ default: m.ParticipantDetailPage })));
const ParticipantEditPage = lazy(() => import("./pages/participations/ParticipantEditPage").then(m => ({ default: m.ParticipantEditPage })));
const ParticipantsListPage = lazy(() => import("./pages/participations/ParticipantsListPage").then(m => ({ default: m.ParticipantsListPage })));
const PublicCampaignPage = lazy(() => import("./pages/landing/PublicCampaignPage").then(m => ({ default: m.PublicCampaignPage })));
const PilgrimCardPage = lazy(() => import("./pages/pilgrims/PilgrimCardPage").then(m => ({ default: m.PilgrimCardPage })));
const PilgrimCreatePage = lazy(() => import("./pages/pilgrims/PilgrimCreatePage").then(m => ({ default: m.PilgrimCreatePage })));
const PilgrimDetailPage = lazy(() => import("./pages/pilgrims/PilgrimDetailPage").then(m => ({ default: m.PilgrimDetailPage })));
const PilgrimEditPage = lazy(() => import("./pages/pilgrims/PilgrimEditPage").then(m => ({ default: m.PilgrimEditPage })));
const PilgrimLocationHistoryPage = lazy(() => import("./pages/pilgrims/PilgrimLocationPage").then(m => ({ default: m.PilgrimLocationHistoryPage })));
const PilgrimLocationPage = lazy(() => import("./pages/pilgrims/PilgrimLocationPage").then(m => ({ default: m.PilgrimLocationPage })));
const PilgrimPilgrimageHistoryPage = lazy(() => import("./pages/pilgrims/PilgrimPilgrimageHistoryPage").then(m => ({ default: m.PilgrimPilgrimageHistoryPage })));
const PilgrimSendSmsPage = lazy(() => import("./pages/pilgrims/PilgrimSendSmsPage").then(m => ({ default: m.PilgrimSendSmsPage })));
const PilgrimSetPasswordPage = lazy(() => import("./pages/pilgrims/PilgrimSetPasswordPage").then(m => ({ default: m.PilgrimSetPasswordPage })));
const PilgrimsImportPage = lazy(() => import("./pages/pilgrims/PilgrimsImportPage").then(m => ({ default: m.PilgrimsImportPage })));
const PilgrimsListPage = lazy(() => import("./pages/pilgrims/PilgrimsListPage").then(m => ({ default: m.PilgrimsListPage })));
const PilgrimsReportPage = lazy(() => import("./pages/pilgrims/PilgrimsReportPage").then(m => ({ default: m.PilgrimsReportPage })));
const SettingsPage = lazy(() => import("./pages/SettingsPage").then(m => ({ default: m.SettingsPage })));
const SmsReportPage = lazy(() => import("./pages/sms/SmsReportPage").then(m => ({ default: m.SmsReportPage })));
const SmsSendPage = lazy(() => import("./pages/sms/SmsSendPage").then(m => ({ default: m.SmsSendPage })));
const SmsSettingsPage = lazy(() => import("./pages/sms/SmsSettingsPage").then(m => ({ default: m.SmsSettingsPage })));
const UserCreatePage = lazy(() => import("./pages/users/UserCreatePage").then(m => ({ default: m.UserCreatePage })));
const UserDetailPage = lazy(() => import("./pages/users/UserDetailPage").then(m => ({ default: m.UserDetailPage })));
const UserEditPage = lazy(() => import("./pages/users/UserEditPage").then(m => ({ default: m.UserEditPage })));
const UserLocationHistoryPage = lazy(() => import("./pages/users/UserLocationPage").then(m => ({ default: m.UserLocationHistoryPage })));
const UserLocationPage = lazy(() => import("./pages/users/UserLocationPage").then(m => ({ default: m.UserLocationPage })));
const UsersListPage = lazy(() => import("./pages/users/UsersListPage").then(m => ({ default: m.UsersListPage })));
const AccommodationCreatePage = lazy(() => import("./pages/accommodations/AccommodationCreatePage").then(m => ({ default: m.AccommodationCreatePage })));
const AccommodationDetailPage = lazy(() => import("./pages/accommodations/AccommodationDetailPage").then(m => ({ default: m.AccommodationDetailPage })));
const AccommodationEditPage = lazy(() => import("./pages/accommodations/AccommodationEditPage").then(m => ({ default: m.AccommodationEditPage })));
const AccommodationAssignmentPage = lazy(() => import("./pages/accommodations/AccommodationAssignmentPage").then(m => ({ default: m.AccommodationAssignmentPage })));
const AccommodationReportPage = lazy(() => import("./pages/accommodations/AccommodationReportPage").then(m => ({ default: m.AccommodationReportPage })));
const PlacementsListPage = lazy(() => import("./pages/placements/PlacementsListPage").then(m => ({ default: m.PlacementsListPage })));
const PlacementDetailPage = lazy(() => import("./pages/placements/PlacementDetailPage").then(m => ({ default: m.PlacementDetailPage })));
const PlacementVacatePage = lazy(() => import("./pages/placements/PlacementVacatePage").then(m => ({ default: m.PlacementVacatePage })));
const PlacementSystemPage = lazy(() => import("./pages/placements/PlacementSystemPage").then(m => ({ default: m.PlacementSystemPage })));
const AccommodationsListPage = lazy(() => import("./pages/accommodations/AccommodationsListPage").then(m => ({ default: m.AccommodationsListPage })));
const SchoolDistrictCreatePage = lazy(() => import("./pages/school-districts/SchoolDistrictCreatePage").then(m => ({ default: m.SchoolDistrictCreatePage })));
const SchoolDistrictDetailPage = lazy(() => import("./pages/school-districts/SchoolDistrictDetailPage").then(m => ({ default: m.SchoolDistrictDetailPage })));
const SchoolDistrictEditPage = lazy(() => import("./pages/school-districts/SchoolDistrictEditPage").then(m => ({ default: m.SchoolDistrictEditPage })));
const SchoolDistrictsListPage = lazy(() => import("./pages/school-districts/SchoolDistrictsListPage").then(m => ({ default: m.SchoolDistrictsListPage })));
const AccommodationTypeCreatePage = lazy(() => import("./pages/accommodation-types/AccommodationTypeCreatePage").then(m => ({ default: m.AccommodationTypeCreatePage })));
const AccommodationTypeDetailPage = lazy(() => import("./pages/accommodation-types/AccommodationTypeDetailPage").then(m => ({ default: m.AccommodationTypeDetailPage })));
const AccommodationTypeEditPage = lazy(() => import("./pages/accommodation-types/AccommodationTypeEditPage").then(m => ({ default: m.AccommodationTypeEditPage })));
const AccommodationTypesListPage = lazy(() => import("./pages/accommodation-types/AccommodationTypesListPage").then(m => ({ default: m.AccommodationTypesListPage })));
const AccommodationIntroduceWizardPage = lazy(() => import("./pages/accommodations/AccommodationIntroduceWizardPage").then(m => ({ default: m.AccommodationIntroduceWizardPage })));
const MyAccommodationCreatePage = lazy(() => import("./pages/accommodations/MyAccommodationCreatePage").then(m => ({ default: m.MyAccommodationCreatePage })));
const IntroducedAccommodationsListPage = lazy(() => import("./pages/accommodations/IntroducedAccommodationsListPage").then(m => ({ default: m.IntroducedAccommodationsListPage })));
const MyAccommodationsListPage = lazy(() => import("./pages/accommodations/MyAccommodationsListPage").then(m => ({ default: m.MyAccommodationsListPage })));
const AccommodationManagerCreatePage = lazy(() => import("./pages/accommodation-managers/AccommodationManagerCreatePage").then(m => ({ default: m.AccommodationManagerCreatePage })));
const AccommodationManagerDetailPage = lazy(() => import("./pages/accommodation-managers/AccommodationManagerDetailPage").then(m => ({ default: m.AccommodationManagerDetailPage })));
const AccommodationManagerEditPage = lazy(() => import("./pages/accommodation-managers/AccommodationManagerEditPage").then(m => ({ default: m.AccommodationManagerEditPage })));
const AccommodationManagerLocationHistoryPage = lazy(() => import("./pages/accommodation-managers/AccommodationManagerLocationPage").then(m => ({ default: m.AccommodationManagerLocationHistoryPage })));
const AccommodationManagerLocationPage = lazy(() => import("./pages/accommodation-managers/AccommodationManagerLocationPage").then(m => ({ default: m.AccommodationManagerLocationPage })));
const AccommodationManagersListPage = lazy(() => import("./pages/accommodation-managers/AccommodationManagersListPage").then(m => ({ default: m.AccommodationManagersListPage })));
const CaravanManagerCreatePage = lazy(() => import("./pages/caravan-managers/CaravanManagerCreatePage").then(m => ({ default: m.CaravanManagerCreatePage })));
const CaravanManagerDetailPage = lazy(() => import("./pages/caravan-managers/CaravanManagerDetailPage").then(m => ({ default: m.CaravanManagerDetailPage })));
const CaravanManagerEditPage = lazy(() => import("./pages/caravan-managers/CaravanManagerEditPage").then(m => ({ default: m.CaravanManagerEditPage })));
const CaravanManagerLocationHistoryPage = lazy(() => import("./pages/caravan-managers/CaravanManagerLocationPage").then(m => ({ default: m.CaravanManagerLocationHistoryPage })));
const CaravanManagerLocationPage = lazy(() => import("./pages/caravan-managers/CaravanManagerLocationPage").then(m => ({ default: m.CaravanManagerLocationPage })));
const CaravanManagersListPage = lazy(() => import("./pages/caravan-managers/CaravanManagersListPage").then(m => ({ default: m.CaravanManagersListPage })));
const HeadquartersNewsCreatePage = lazy(() => import("./pages/headquarters-news/HeadquartersNewsCreatePage").then(m => ({ default: m.HeadquartersNewsCreatePage })));
const HeadquartersNewsDetailPage = lazy(() => import("./pages/headquarters-news/HeadquartersNewsDetailPage").then(m => ({ default: m.HeadquartersNewsDetailPage })));
const HeadquartersNewsEditPage = lazy(() => import("./pages/headquarters-news/HeadquartersNewsEditPage").then(m => ({ default: m.HeadquartersNewsEditPage })));
const HeadquartersNewsListPage = lazy(() => import("./pages/headquarters-news/HeadquartersNewsListPage").then(m => ({ default: m.HeadquartersNewsListPage })));
const HeadquartersAnnouncementCreatePage = lazy(() => import("./pages/headquarters-announcements/HeadquartersAnnouncementCreatePage").then(m => ({ default: m.HeadquartersAnnouncementCreatePage })));
const HeadquartersAnnouncementDetailPage = lazy(() => import("./pages/headquarters-announcements/HeadquartersAnnouncementDetailPage").then(m => ({ default: m.HeadquartersAnnouncementDetailPage })));
const HeadquartersAnnouncementEditPage = lazy(() => import("./pages/headquarters-announcements/HeadquartersAnnouncementEditPage").then(m => ({ default: m.HeadquartersAnnouncementEditPage })));
const HeadquartersAnnouncementsListPage = lazy(() => import("./pages/headquarters-announcements/HeadquartersAnnouncementsListPage").then(m => ({ default: m.HeadquartersAnnouncementsListPage })));
const HeadquartersInfoCreatePage = lazy(() => import("./pages/headquarters-info/HeadquartersInfoCreatePage").then(m => ({ default: m.HeadquartersInfoCreatePage })));
const HeadquartersInfoDetailPage = lazy(() => import("./pages/headquarters-info/HeadquartersInfoDetailPage").then(m => ({ default: m.HeadquartersInfoDetailPage })));
const HeadquartersInfoEditPage = lazy(() => import("./pages/headquarters-info/HeadquartersInfoEditPage").then(m => ({ default: m.HeadquartersInfoEditPage })));
const HeadquartersInfoListPage = lazy(() => import("./pages/headquarters-info/HeadquartersInfoListPage").then(m => ({ default: m.HeadquartersInfoListPage })));
const HeadquartersPhoneCreatePage = lazy(() => import("./pages/headquarters-phones/HeadquartersPhoneCreatePage").then(m => ({ default: m.HeadquartersPhoneCreatePage })));
const HeadquartersPhoneDetailPage = lazy(() => import("./pages/headquarters-phones/HeadquartersPhoneDetailPage").then(m => ({ default: m.HeadquartersPhoneDetailPage })));
const HeadquartersPhoneEditPage = lazy(() => import("./pages/headquarters-phones/HeadquartersPhoneEditPage").then(m => ({ default: m.HeadquartersPhoneEditPage })));
const HeadquartersPhonesListPage = lazy(() => import("./pages/headquarters-phones/HeadquartersPhonesListPage").then(m => ({ default: m.HeadquartersPhonesListPage })));
const HeadquartersRepresentativeCreatePage = lazy(() => import("./pages/headquarters-representatives/HeadquartersRepresentativeCreatePage").then(m => ({ default: m.HeadquartersRepresentativeCreatePage })));
const HeadquartersRepresentativeDetailPage = lazy(() => import("./pages/headquarters-representatives/HeadquartersRepresentativeDetailPage").then(m => ({ default: m.HeadquartersRepresentativeDetailPage })));
const HeadquartersRepresentativeEditPage = lazy(() => import("./pages/headquarters-representatives/HeadquartersRepresentativeEditPage").then(m => ({ default: m.HeadquartersRepresentativeEditPage })));
const HeadquartersRepresentativeLocationHistoryPage = lazy(() => import("./pages/headquarters-representatives/HeadquartersRepresentativeLocationPage").then(m => ({ default: m.HeadquartersRepresentativeLocationHistoryPage })));
const HeadquartersRepresentativeLocationPage = lazy(() => import("./pages/headquarters-representatives/HeadquartersRepresentativeLocationPage").then(m => ({ default: m.HeadquartersRepresentativeLocationPage })));
const HeadquartersRepresentativesListPage = lazy(() => import("./pages/headquarters-representatives/HeadquartersRepresentativesListPage").then(m => ({ default: m.HeadquartersRepresentativesListPage })));
const OrgUnitCreatePage = lazy(() => import("./pages/org-units/OrgUnitCreatePage").then(m => ({ default: m.OrgUnitCreatePage })));
const OrgUnitDetailPage = lazy(() => import("./pages/org-units/OrgUnitDetailPage").then(m => ({ default: m.OrgUnitDetailPage })));
const OrgUnitEditPage = lazy(() => import("./pages/org-units/OrgUnitEditPage").then(m => ({ default: m.OrgUnitEditPage })));
const OrgUnitLiaisonsPage = lazy(() => import("./pages/org-units/OrgUnitLiaisonsPage").then(m => ({ default: m.OrgUnitLiaisonsPage })));
const OrgUnitsListPage = lazy(() => import("./pages/org-units/OrgUnitsListPage").then(m => ({ default: m.OrgUnitsListPage })));
const UnitAccommodationLiaisonsPage = lazy(() => import("./pages/org-units/UnitLiaisonsListPages").then(m => ({ default: m.UnitAccommodationLiaisonsPage })));
const UnitCaravanLiaisonsPage = lazy(() => import("./pages/org-units/UnitLiaisonsListPages").then(m => ({ default: m.UnitCaravanLiaisonsPage })));
const WalkingRouteCreatePage = lazy(() => import("./pages/walking-routes/WalkingRouteCreatePage").then(m => ({ default: m.WalkingRouteCreatePage })));
const WalkingRouteDetailPage = lazy(() => import("./pages/walking-routes/WalkingRouteDetailPage").then(m => ({ default: m.WalkingRouteDetailPage })));
const WalkingRouteEditPage = lazy(() => import("./pages/walking-routes/WalkingRouteEditPage").then(m => ({ default: m.WalkingRouteEditPage })));
const WalkingRoutesListPage = lazy(() => import("./pages/walking-routes/WalkingRoutesListPage").then(m => ({ default: m.WalkingRoutesListPage })));
const WalkingStationCreatePage = lazy(() => import("./pages/walking-stations/WalkingStationCreatePage").then(m => ({ default: m.WalkingStationCreatePage })));
const WalkingStationDetailPage = lazy(() => import("./pages/walking-stations/WalkingStationDetailPage").then(m => ({ default: m.WalkingStationDetailPage })));
const WalkingStationEditPage = lazy(() => import("./pages/walking-stations/WalkingStationEditPage").then(m => ({ default: m.WalkingStationEditPage })));
const WalkingStationsListPage = lazy(() => import("./pages/walking-stations/WalkingStationsListPage").then(m => ({ default: m.WalkingStationsListPage })));
const MyWalkingStationsListPage = lazy(() => import("./pages/walking-stations/MyWalkingStationsListPage").then(m => ({ default: m.MyWalkingStationsListPage })));
const StationReportPage = lazy(() => import("./pages/walking-stations/StationReportPage").then(m => ({ default: m.StationReportPage })));
const StationReservationHistoryPage = lazy(() => import("./pages/walking-stations/StationReservationHistoryPage").then(m => ({ default: m.StationReservationHistoryPage })));
const SupplierCreatePage = lazy(() => import("./pages/suppliers/SupplierCreatePage").then(m => ({ default: m.SupplierCreatePage })));
const SupplierDetailPage = lazy(() => import("./pages/suppliers/SupplierDetailPage").then(m => ({ default: m.SupplierDetailPage })));
const SupplierEditPage = lazy(() => import("./pages/suppliers/SupplierEditPage").then(m => ({ default: m.SupplierEditPage })));
const SuppliersListPage = lazy(() => import("./pages/suppliers/SuppliersListPage").then(m => ({ default: m.SuppliersListPage })));
const SupplierItemCreatePage = lazy(() => import("./pages/supplier-items/SupplierItemCreatePage").then(m => ({ default: m.SupplierItemCreatePage })));
const SupplierItemDetailPage = lazy(() => import("./pages/supplier-items/SupplierItemDetailPage").then(m => ({ default: m.SupplierItemDetailPage })));
const SupplierItemEditPage = lazy(() => import("./pages/supplier-items/SupplierItemEditPage").then(m => ({ default: m.SupplierItemEditPage })));
const SupplierItemsListPage = lazy(() => import("./pages/supplier-items/SupplierItemsListPage").then(m => ({ default: m.SupplierItemsListPage })));
const AccommodationLoanCreatePage = lazy(() => import("./pages/accommodation-loans/AccommodationLoanCreatePage").then(m => ({ default: m.AccommodationLoanCreatePage })));
const AccommodationLoanDetailPage = lazy(() => import("./pages/accommodation-loans/AccommodationLoanDetailPage").then(m => ({ default: m.AccommodationLoanDetailPage })));
const AccommodationLoanEditPage = lazy(() => import("./pages/accommodation-loans/AccommodationLoanEditPage").then(m => ({ default: m.AccommodationLoanEditPage })));
const AccommodationLoansListPage = lazy(() => import("./pages/accommodation-loans/AccommodationLoansListPage").then(m => ({ default: m.AccommodationLoansListPage })));
const LoanReportPage = lazy(() => import("./pages/accommodation-loans/LoanReportPage").then(m => ({ default: m.LoanReportPage })));
const ItemQuotaCreatePage = lazy(() => import("./pages/item-quotas/ItemQuotaCreatePage").then(m => ({ default: m.ItemQuotaCreatePage })));
const ItemQuotaDetailPage = lazy(() => import("./pages/item-quotas/ItemQuotaDetailPage").then(m => ({ default: m.ItemQuotaDetailPage })));
const ItemQuotaEditPage = lazy(() => import("./pages/item-quotas/ItemQuotaEditPage").then(m => ({ default: m.ItemQuotaEditPage })));
const ItemQuotasListPage = lazy(() => import("./pages/item-quotas/ItemQuotasListPage").then(m => ({ default: m.ItemQuotasListPage })));
const IssueVoucherPage = lazy(() => import("./pages/item-quota-vouchers/IssueVoucherPage").then(m => ({ default: m.IssueVoucherPage })));
const ItemQuotaVoucherCreatePage = lazy(() => import("./pages/item-quota-vouchers/ItemQuotaVoucherCreatePage").then(m => ({ default: m.ItemQuotaVoucherCreatePage })));
const ItemQuotaVoucherDetailPage = lazy(() => import("./pages/item-quota-vouchers/ItemQuotaVoucherDetailPage").then(m => ({ default: m.ItemQuotaVoucherDetailPage })));
const ItemQuotaVoucherEditPage = lazy(() => import("./pages/item-quota-vouchers/ItemQuotaVoucherEditPage").then(m => ({ default: m.ItemQuotaVoucherEditPage })));
const ItemQuotaVouchersAdminListPage = lazy(() => import("./pages/item-quota-vouchers/ItemQuotaVouchersAdminListPage").then(m => ({ default: m.ItemQuotaVouchersAdminListPage })));
const ItemQuotaVouchersListPage = lazy(() => import("./pages/item-quota-vouchers/ItemQuotaVouchersListPage").then(m => ({ default: m.ItemQuotaVouchersListPage })));
const ItemQuotaVoucherReportPage = lazy(() => import("./pages/item-quota-vouchers/ItemQuotaVoucherReportPage").then(m => ({ default: m.ItemQuotaVoucherReportPage })));
const MyVoucherDetailPage = lazy(() => import("./pages/item-quota-vouchers/MyVoucherDetailPage").then(m => ({ default: m.MyVoucherDetailPage })));
const MyVouchersListPage = lazy(() => import("./pages/item-quota-vouchers/MyVouchersListPage").then(m => ({ default: m.MyVouchersListPage })));
const MyLoanDetailPage = lazy(() => import("./pages/accommodation-loans/MyLoanDetailPage").then(m => ({ default: m.MyLoanDetailPage })));
const MyLoansListPage = lazy(() => import("./pages/accommodation-loans/MyLoansListPage").then(m => ({ default: m.MyLoansListPage })));
const IceVoucherCreatePage = lazy(() => import("./pages/ice-vouchers/MyIceVoucherCreatePage").then(m => ({ default: m.IceVoucherCreatePage })));
const IceVoucherEditPage = lazy(() => import("./pages/ice-vouchers/MyIceVoucherCreatePage").then(m => ({ default: m.IceVoucherEditPage })));
const MyIceVoucherCreatePage = lazy(() => import("./pages/ice-vouchers/MyIceVoucherCreatePage").then(m => ({ default: m.MyIceVoucherCreatePage })));
const IceVoucherDetailPage = lazy(() => import("./pages/ice-vouchers/IceVoucherDetailPage").then(m => ({ default: m.IceVoucherDetailPage })));
const IceVoucherReportPage = lazy(() => import("./pages/ice-vouchers/IceVoucherReportPage").then(m => ({ default: m.IceVoucherReportPage })));
const IceVouchersListPage = lazy(() => import("./pages/ice-vouchers/IceVouchersListPage").then(m => ({ default: m.IceVouchersListPage })));
const LogisticsSettingsPage = lazy(() => import("./pages/ice-vouchers/LogisticsSettingsPage").then(m => ({ default: m.LogisticsSettingsPage })));
const FoodCreatePage = lazy(() => import("./pages/nutrition/FoodCreatePage").then(m => ({ default: m.FoodCreatePage })));
const FoodDetailPage = lazy(() => import("./pages/nutrition/FoodDetailPage").then(m => ({ default: m.FoodDetailPage })));
const FoodEditPage = lazy(() => import("./pages/nutrition/FoodEditPage").then(m => ({ default: m.FoodEditPage })));
const FoodsListPage = lazy(() => import("./pages/nutrition/FoodsListPage").then(m => ({ default: m.FoodsListPage })));
const IngredientCreatePage = lazy(() => import("./pages/nutrition/IngredientCreatePage").then(m => ({ default: m.IngredientCreatePage })));
const IngredientDetailPage = lazy(() => import("./pages/nutrition/IngredientDetailPage").then(m => ({ default: m.IngredientDetailPage })));
const IngredientEditPage = lazy(() => import("./pages/nutrition/IngredientEditPage").then(m => ({ default: m.IngredientEditPage })));
const IngredientsListPage = lazy(() => import("./pages/nutrition/IngredientsListPage").then(m => ({ default: m.IngredientsListPage })));
const WarehouseCalculatorPage = lazy(() => import("./pages/nutrition/WarehouseCalculatorPage").then(m => ({ default: m.WarehouseCalculatorPage })));
const RestaurantMealPlanCreatePage = lazy(() => import("./pages/restaurant-meal-plans/RestaurantMealPlanCreatePage").then(m => ({ default: m.RestaurantMealPlanCreatePage })));
const RestaurantMealPlanDetailPage = lazy(() => import("./pages/restaurant-meal-plans/RestaurantMealPlanDetailPage").then(m => ({ default: m.RestaurantMealPlanDetailPage })));
const RestaurantMealPlanDistributePage = lazy(() => import("./pages/restaurant-meal-plans/RestaurantMealPlanDistributePage").then(m => ({ default: m.RestaurantMealPlanDistributePage })));
const RestaurantMealPlanEditPage = lazy(() => import("./pages/restaurant-meal-plans/RestaurantMealPlanEditPage").then(m => ({ default: m.RestaurantMealPlanEditPage })));
const RestaurantMealPlanItemsPage = lazy(() => import("./pages/restaurant-meal-plans/RestaurantMealPlanItemsPage").then(m => ({ default: m.RestaurantMealPlanItemsPage })));
const RestaurantMealPlansListPage = lazy(() => import("./pages/restaurant-meal-plans/RestaurantMealPlansListPage").then(m => ({ default: m.RestaurantMealPlansListPage })));
const RestaurantCreatePage = lazy(() => import("./pages/restaurants/RestaurantCreatePage").then(m => ({ default: m.RestaurantCreatePage })));
const RestaurantDetailPage = lazy(() => import("./pages/restaurants/RestaurantDetailPage").then(m => ({ default: m.RestaurantDetailPage })));
const RestaurantEditPage = lazy(() => import("./pages/restaurants/RestaurantEditPage").then(m => ({ default: m.RestaurantEditPage })));
const RestaurantsListPage = lazy(() => import("./pages/restaurants/RestaurantsListPage").then(m => ({ default: m.RestaurantsListPage })));
const MyIceVoucherDetailPage = lazy(() => import("./pages/ice-vouchers/MyIceVoucherDetailPage").then(m => ({ default: m.MyIceVoucherDetailPage })));
const MyIceVouchersListPage = lazy(() => import("./pages/ice-vouchers/MyIceVouchersListPage").then(m => ({ default: m.MyIceVouchersListPage })));
const EvaluationCampaignCreatePage = lazy(() => import("./pages/evaluations/EvaluationCampaignCreatePage").then(m => ({ default: m.EvaluationCampaignCreatePage })));
const EvaluationCampaignDetailPage = lazy(() => import("./pages/evaluations/EvaluationCampaignDetailPage").then(m => ({ default: m.EvaluationCampaignDetailPage })));
const EvaluationCampaignEditPage = lazy(() => import("./pages/evaluations/EvaluationCampaignEditPage").then(m => ({ default: m.EvaluationCampaignEditPage })));
const EvaluationCampaignsListPage = lazy(() => import("./pages/evaluations/EvaluationCampaignsListPage").then(m => ({ default: m.EvaluationCampaignsListPage })));
const EvaluationDetailPage = lazy(() => import("./pages/evaluations/EvaluationDetailPage").then(m => ({ default: m.EvaluationDetailPage })));
const EvaluationQuestionCreatePage = lazy(() => import("./pages/evaluations/EvaluationQuestionCreatePage").then(m => ({ default: m.EvaluationQuestionCreatePage })));
const EvaluationQuestionDetailPage = lazy(() => import("./pages/evaluations/EvaluationQuestionDetailPage").then(m => ({ default: m.EvaluationQuestionDetailPage })));
const EvaluationQuestionEditPage = lazy(() => import("./pages/evaluations/EvaluationQuestionEditPage").then(m => ({ default: m.EvaluationQuestionEditPage })));
const EvaluationQuestionsListPage = lazy(() => import("./pages/evaluations/EvaluationQuestionsListPage").then(m => ({ default: m.EvaluationQuestionsListPage })));
const EvaluationSubmitPage = lazy(() => import("./pages/evaluations/EvaluationSubmitPage").then(m => ({ default: m.EvaluationSubmitPage })));
const EvaluationsListPage = lazy(() => import("./pages/evaluations/EvaluationsListPage").then(m => ({ default: m.EvaluationsListPage })));
const MyEvaluationsPage = lazy(() => import("./pages/evaluations/MyEvaluationsPage").then(m => ({ default: m.MyEvaluationsPage })));
const HonoraryApplyPage = lazy(() => import("./pages/honorary-servants/HonoraryApplyPage").then(m => ({ default: m.HonoraryApplyPage })));
const HonoraryHistoryPage = lazy(() => import("./pages/honorary-servants/HonoraryHistoryPage").then(m => ({ default: m.HonoraryHistoryPage })));
const HonoraryServantCreatePage = lazy(() => import("./pages/honorary-servants/HonoraryServantCreatePage").then(m => ({ default: m.HonoraryServantCreatePage })));
const HonoraryServantDetailPage = lazy(() => import("./pages/honorary-servants/HonoraryServantDetailPage").then(m => ({ default: m.HonoraryServantDetailPage })));
const HonoraryServantEditPage = lazy(() => import("./pages/honorary-servants/HonoraryServantEditPage").then(m => ({ default: m.HonoraryServantEditPage })));
const HonoraryServantsListPage = lazy(() => import("./pages/honorary-servants/HonoraryServantsListPage").then(m => ({ default: m.HonoraryServantsListPage })));
const HonoraryServiceTypeCreatePage = lazy(() => import("./pages/honorary-servants/HonoraryServiceTypeCreatePage").then(m => ({ default: m.HonoraryServiceTypeCreatePage })));
const HonoraryServiceTypeDetailPage = lazy(() => import("./pages/honorary-servants/HonoraryServiceTypeDetailPage").then(m => ({ default: m.HonoraryServiceTypeDetailPage })));
const HonoraryServiceTypeEditPage = lazy(() => import("./pages/honorary-servants/HonoraryServiceTypeEditPage").then(m => ({ default: m.HonoraryServiceTypeEditPage })));
const HonoraryServiceTypesListPage = lazy(() => import("./pages/honorary-servants/HonoraryServiceTypesListPage").then(m => ({ default: m.HonoraryServiceTypesListPage })));
const DataManagementPage = lazy(() => import("./pages/system-management/DataManagementPage").then(m => ({ default: m.DataManagementPage })));
const RoleAccessCreatePage = lazy(() => import("./pages/system-management/RoleAccessCreatePage").then(m => ({ default: m.RoleAccessCreatePage })));
const RoleAccessDetailPage = lazy(() => import("./pages/system-management/RoleAccessDetailPage").then(m => ({ default: m.RoleAccessDetailPage })));
const RoleAccessEditPage = lazy(() => import("./pages/system-management/RoleAccessEditPage").then(m => ({ default: m.RoleAccessEditPage })));
const RoleAccessListPage = lazy(() => import("./pages/system-management/RoleAccessListPage").then(m => ({ default: m.RoleAccessListPage })));
const HealthcareSectionPage = lazy(() => import("./pages/healthcare/HealthcareSectionPage").then(m => ({ default: m.HealthcareSectionPage })));

function RedirectWithId({ to }: { to: string }) {
  const { id } = useParams();
  return <Navigate to={to.replace(":id", id ?? "")} replace />;
}

export default function DashboardRoutes() {
  return (
    <Routes>
      {/* Keep the public campaign in the same matcher as /participations/report and other static paths. */}
      <Route
        path="/participations/:id"
        element={<PublicCampaignPage />}
      />
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/honorary-apply" element={<HonoraryApplyPage />} />
          <Route
            path="/honorary-apply/:id"
            element={<HonoraryServantDetailPage />}
          />
          <Route path="/honorary-history" element={<HonoraryHistoryPage />} />
          <Route
            path="/honorary-history/:id"
            element={<HonoraryServantDetailPage />}
          />
          <Route element={<RequireMenuAccess path="/translator-reservations" />}>
            <Route
              path="/translator-reservations"
              element={<TranslatorReservationsListPage />}
            />
            <Route
              path="/translator-reservations/:id"
              element={<ReservationAdminDetailPage />}
            />
          </Route>
          <Route path="/account" element={<AccountPage />} />
          <Route element={<RequireMenuAccess path="/my-location/history" />}>
            <Route path="/my-location/history" element={<MyLocationHistoryPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/my-location" />}>
            <Route path="/my-location" element={<MyLocationPage />} />
          </Route>
          <Route path="/settings" element={<SettingsPage />} />
          <Route
            path="/settings/password"
            element={<ChangePasswordPage />}
          />
          <Route element={<RequireMenuAccess path="/pilgrims" />}>
            <Route path="/pilgrims" element={<PilgrimsListPage />} />
            <Route path="/pilgrims/new" element={<PilgrimCreatePage />} />
            <Route
              path="/pilgrims/:id/card"
              element={<PilgrimCardPage />}
            />
            <Route
              path="/pilgrims/:id/pilgrimage-history"
              element={<PilgrimPilgrimageHistoryPage />}
            />
            <Route
              path="/pilgrims/:id/sms"
              element={<PilgrimSendSmsPage />}
            />
            <Route
              path="/pilgrims/:id/password"
              element={<PilgrimSetPasswordPage />}
            />
            <Route
              path="/pilgrims/:id/edit"
              element={<PilgrimEditPage />}
            />
            <Route
              path="/pilgrims/:id/location/history"
              element={<PilgrimLocationHistoryPage />}
            />
            <Route
              path="/pilgrims/:id/location"
              element={<PilgrimLocationPage />}
            />
            <Route path="/pilgrims/:id" element={<PilgrimDetailPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/pilgrim-report" />}>
            <Route
              path="/pilgrim-report"
              element={<PilgrimsReportPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/caravans" />}>
            <Route path="/caravans" element={<CaravansListPage />} />
            <Route path="/caravans/new" element={<CaravanCreatePage />} />
            <Route
              path="/caravans/import"
              element={
                <Navigate
                  to="/system-management/data-management/import-caravans"
                  replace
                />
              }
            />
            <Route
              path="/caravans/:id/pilgrimage-history"
              element={<CaravanPilgrimageHistoryPage />}
            />
            <Route
              path="/caravans/:id/edit"
              element={<CaravanEditPage />}
            />
            <Route path="/caravans/:id" element={<CaravanDetailPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/caravan-report" />}>
            <Route
              path="/caravan-report"
              element={<CaravanReportPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/caravan-registration" />}
          >
            <Route
              path="/caravan-registration"
              element={<CaravanRegisterWizardPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/my-caravans" />}>
            <Route path="/my-caravans" element={<MyCaravansListPage />} />
            <Route
              path="/my-caravans/new"
              element={<MyCaravanCreatePage />}
            />
            <Route
              path="/my-caravans/:id/pilgrimage-history"
              element={<CaravanPilgrimageHistoryPage />}
            />
            <Route
              path="/my-caravans/:id/edit"
              element={<CaravanEditPage />}
            />
            <Route
              path="/my-caravans/:id"
              element={<CaravanDetailPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/groups" />}>
            <Route path="/groups" element={<GroupsListPage />} />
            <Route path="/groups/new" element={<GroupCreatePage />} />
            <Route path="/groups/:id/edit" element={<GroupEditPage />} />
            <Route path="/groups/:id" element={<GroupDetailPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/my-groups" />}>
            <Route path="/my-groups" element={<MyGroupsListPage />} />
            <Route
              path="/my-groups/new"
              element={<MyGroupCreatePage />}
            />
            <Route
              path="/my-groups/:id/edit"
              element={<GroupEditPage />}
            />
            <Route path="/my-groups/:id" element={<GroupDetailPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/my-reservations" />}>
            <Route
              path="/my-reservations"
              element={<MyReservationsListPage />}
            />
            <Route
              path="/my-reservations/new"
              element={<ReservationCreatePage />}
            />
            <Route
              path="/my-reservations/:id"
              element={<ReservationWizardPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/reservation-stats" />}>
            <Route
              path="/reservation-stats"
              element={<ReservationStatsPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/provincial-monitoring" />}
          >
            <Route
              path="/provincial-monitoring"
              element={<ProvincialMonitoringMapPage />}
            />
            <Route
              path="/provincial-monitoring/provinces/:provinceId"
              element={<ProvincialMonitoringProvincePage />}
            />
            <Route
              path="/provincial-monitoring/cities/:cityId"
              element={<ProvincialMonitoringCityPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/national-monitoring" />}
          >
            <Route
              path="/national-monitoring"
              element={<NationalMonitoringPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/reservations" />}>
            <Route
              path="/reservations"
              element={<ReservationsAdminListPage />}
            />
            <Route
              path="/reservations/new"
              element={<ReservationCreatePage />}
            />
            <Route
              path="/reservations/:id"
              element={<ReservationAdminDetailPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/reception" />}>
            <Route path="/reception" element={<ReceptionPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/support-request-report" />}>
            <Route
              path="/support-request-report"
              element={<SupportRequestReportPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/support-requests" />}>
            <Route
              path="/support-requests"
              element={<SupportRequestsListPage />}
            />
            <Route
              path="/support-requests/new"
              element={<SupportRequestCreatePage />}
            />
            <Route
              path="/support-requests/:id"
              element={<SupportRequestDetailPage />}
            />
            <Route
              path="/support-requests/:id/edit"
              element={<SupportRequestEditPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/reception-settings" />}
          >
            <Route
              path="/reception-settings"
              element={<ReceptionSettingsPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/base-info/countries" />}
          >
            <Route
              path="/base-info/countries"
              element={<CountriesListPage />}
            />
            <Route
              path="/base-info/countries/new"
              element={<CountryCreatePage />}
            />
            <Route
              path="/base-info/countries/:id"
              element={<CountryDetailPage />}
            />
            <Route
              path="/base-info/countries/:id/edit"
              element={<CountryEditPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/base-info/provinces" />}
          >
            <Route
              path="/base-info/provinces"
              element={<ProvincesListPage />}
            />
            <Route
              path="/base-info/provinces/new"
              element={<ProvinceCreatePage />}
            />
            <Route
              path="/base-info/provinces/:id"
              element={<ProvinceDetailPage />}
            />
            <Route
              path="/base-info/provinces/:id/edit"
              element={<ProvinceEditPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/base-info/cities" />}>
            <Route
              path="/base-info/cities"
              element={<CitiesListPage />}
            />
            <Route
              path="/base-info/cities/new"
              element={<CityCreatePage />}
            />
            <Route
              path="/base-info/cities/:id"
              element={<CityDetailPage />}
            />
            <Route
              path="/base-info/cities/:id/edit"
              element={<CityEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/base-info/entry-borders" />
            }
          >
            <Route
              path="/base-info/entry-borders"
              element={<EntryBordersListPage />}
            />
            <Route
              path="/base-info/entry-borders/new"
              element={<EntryBorderCreatePage />}
            />
            <Route
              path="/base-info/entry-borders/:id"
              element={<EntryBorderDetailPage />}
            />
            <Route
              path="/base-info/entry-borders/:id/edit"
              element={<EntryBorderEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/base-info/walking-stations" />
            }
          >
            <Route
              path="/base-info/walking-stations"
              element={<WalkingStationsListPage />}
            />
            <Route
              path="/base-info/walking-stations/new"
              element={<WalkingStationCreatePage />}
            />
            <Route
              path="/base-info/walking-stations/:id"
              element={<WalkingStationDetailPage />}
            />
            <Route
              path="/base-info/walking-stations/:id/edit"
              element={<WalkingStationEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/base-info/walking-routes" />
            }
          >
            <Route
              path="/base-info/walking-routes"
              element={<WalkingRoutesListPage />}
            />
            <Route
              path="/base-info/walking-routes/new"
              element={<WalkingRouteCreatePage />}
            />
            <Route
              path="/base-info/walking-routes/:id"
              element={<WalkingRouteDetailPage />}
            />
            <Route
              path="/base-info/walking-routes/:id/edit"
              element={<WalkingRouteEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/base-info/food-suppliers" />
            }
          >
            <Route
              path="/base-info/food-suppliers"
              element={<FoodSuppliersListPage />}
            />
            <Route
              path="/base-info/food-suppliers/new"
              element={<FoodSupplierCreatePage />}
            />
            <Route
              path="/base-info/food-suppliers/:id"
              element={<FoodSupplierDetailPage />}
            />
            <Route
              path="/base-info/food-suppliers/:id/edit"
              element={<FoodSupplierEditPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/base-info/benefactors" />}
          >
            <Route
              path="/base-info/benefactors"
              element={<BenefactorsListPage />}
            />
            <Route
              path="/base-info/benefactors/new"
              element={<BenefactorCreatePage />}
            />
            <Route
              path="/base-info/benefactors/:id"
              element={<BenefactorDetailPage />}
            />
            <Route
              path="/base-info/benefactors/:id/edit"
              element={<BenefactorEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/base-info/government-organizations" />
            }
          >
            <Route
              path="/base-info/government-organizations"
              element={<GovernmentOrganizationsListPage />}
            />
            <Route
              path="/base-info/government-organizations/new"
              element={<GovernmentOrganizationCreatePage />}
            />
            <Route
              path="/base-info/government-organizations/:id"
              element={<GovernmentOrganizationDetailPage />}
            />
            <Route
              path="/base-info/government-organizations/:id/edit"
              element={<GovernmentOrganizationEditPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/base-info/places" />}>
            <Route
              path="/base-info/places"
              element={<PlacesListPage />}
            />
            <Route
              path="/base-info/places/new"
              element={<PlaceCreatePage />}
            />
            <Route
              path="/base-info/places/types"
              element={<PlaceTypesListPage />}
            />
            <Route
              path="/base-info/places/types/new"
              element={<PlaceTypeCreatePage />}
            />
            <Route
              path="/base-info/places/types/:id"
              element={<PlaceTypeDetailPage />}
            />
            <Route
              path="/base-info/places/types/:id/edit"
              element={<PlaceTypeEditPage />}
            />
            <Route
              path="/base-info/places/:id"
              element={<PlaceDetailPage />}
            />
            <Route
              path="/base-info/places/:id/edit"
              element={<PlaceEditPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/licenses/new" />}>
            <Route
              path="/licenses/new"
              element={<IssueLicensePage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/licenses/issued" />}>
            <Route
              path="/licenses/issued"
              element={<IssuedLicensesPage />}
            />
            <Route
              path="/licenses/issued/:id"
              element={<IssuedLicenseDetailPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/sms/settings" />}>
            <Route path="/sms/settings" element={<SmsSettingsPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/sms/send" />}>
            <Route path="/sms/send" element={<SmsSendPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/sms/report" />}>
            <Route path="/sms/report" element={<SmsReportPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/users" />}>
            <Route path="/users" element={<UsersListPage />} />
            <Route path="/users/new" element={<UserCreatePage />} />
            <Route path="/users/:id" element={<UserDetailPage />} />
            <Route path="/users/:id/edit" element={<UserEditPage />} />
            <Route path="/users/:id/location/history" element={<UserLocationHistoryPage />} />
            <Route path="/users/:id/location" element={<UserLocationPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/caravan-managers" />}>
            <Route
              path="/caravan-managers"
              element={<CaravanManagersListPage />}
            />
            <Route
              path="/caravan-managers/new"
              element={<CaravanManagerCreatePage />}
            />
            <Route
              path="/caravan-managers/:id"
              element={<CaravanManagerDetailPage />}
            />
            <Route
              path="/caravan-managers/:id/edit"
              element={<CaravanManagerEditPage />}
            />
            <Route
              path="/caravan-managers/:id/location/history"
              element={<CaravanManagerLocationHistoryPage />}
            />
            <Route
              path="/caravan-managers/:id/location"
              element={<CaravanManagerLocationPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/accommodation-managers" />}
          >
            <Route
              path="/accommodation-managers"
              element={<AccommodationManagersListPage />}
            />
            <Route
              path="/accommodation-managers/new"
              element={<AccommodationManagerCreatePage />}
            />
            <Route
              path="/accommodation-managers/:id"
              element={<AccommodationManagerDetailPage />}
            />
            <Route
              path="/accommodation-managers/:id/edit"
              element={<AccommodationManagerEditPage />}
            />
            <Route
              path="/accommodation-managers/:id/location/history"
              element={<AccommodationManagerLocationHistoryPage />}
            />
            <Route
              path="/accommodation-managers/:id/location"
              element={<AccommodationManagerLocationPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/headquarters/info" />}
          >
            <Route
              path="/headquarters/info"
              element={<HeadquartersInfoListPage />}
            />
            <Route
              path="/headquarters/info/new"
              element={<HeadquartersInfoCreatePage />}
            />
            <Route
              path="/headquarters/info/:id/phones"
              element={<HeadquartersPhonesListPage />}
            />
            <Route
              path="/headquarters/info/:id/phones/new"
              element={<HeadquartersPhoneCreatePage />}
            />
            <Route
              path="/headquarters/info/:id/phones/:phoneId"
              element={<HeadquartersPhoneDetailPage />}
            />
            <Route
              path="/headquarters/info/:id/phones/:phoneId/edit"
              element={<HeadquartersPhoneEditPage />}
            />
            <Route
              path="/headquarters/info/:id"
              element={<HeadquartersInfoDetailPage />}
            />
            <Route
              path="/headquarters/info/:id/edit"
              element={<HeadquartersInfoEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/headquarters/representatives" />
            }
          >
            <Route
              path="/headquarters/representatives"
              element={<HeadquartersRepresentativesListPage />}
            />
            <Route
              path="/headquarters/representatives/new"
              element={<HeadquartersRepresentativeCreatePage />}
            />
            <Route
              path="/headquarters/representatives/:id"
              element={<HeadquartersRepresentativeDetailPage />}
            />
            <Route
              path="/headquarters/representatives/:id/edit"
              element={<HeadquartersRepresentativeEditPage />}
            />
            <Route
              path="/headquarters/representatives/:id/location/history"
              element={<HeadquartersRepresentativeLocationHistoryPage />}
            />
            <Route
              path="/headquarters/representatives/:id/location"
              element={<HeadquartersRepresentativeLocationPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/headquarters/units" />}
          >
            <Route
              path="/headquarters/units"
              element={<OrgUnitsListPage />}
            />
            <Route
              path="/headquarters/units/new"
              element={<OrgUnitCreatePage />}
            />
            <Route
              path="/headquarters/units/:id/liaisons"
              element={<OrgUnitLiaisonsPage />}
            />
            <Route
              path="/headquarters/units/:id"
              element={<OrgUnitDetailPage />}
            />
            <Route
              path="/headquarters/units/:id/edit"
              element={<OrgUnitEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/headquarters/accommodation-liaisons" />
            }
          >
            <Route
              path="/headquarters/accommodation-liaisons"
              element={<UnitAccommodationLiaisonsPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/headquarters/caravan-liaisons" />
            }
          >
            <Route
              path="/headquarters/caravan-liaisons"
              element={<UnitCaravanLiaisonsPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/headquarters/news" />}
          >
            <Route
              path="/headquarters/news"
              element={<HeadquartersNewsListPage />}
            />
            <Route
              path="/headquarters/news/new"
              element={<HeadquartersNewsCreatePage />}
            />
            <Route
              path="/headquarters/news/:id"
              element={<HeadquartersNewsDetailPage />}
            />
            <Route
              path="/headquarters/news/:id/edit"
              element={<HeadquartersNewsEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/headquarters/announcements" />
            }
          >
            <Route
              path="/headquarters/announcements"
              element={<HeadquartersAnnouncementsListPage />}
            />
            <Route
              path="/headquarters/announcements/new"
              element={<HeadquartersAnnouncementCreatePage />}
            />
            <Route
              path="/headquarters/announcements/:id"
              element={<HeadquartersAnnouncementDetailPage />}
            />
            <Route
              path="/headquarters/announcements/:id/edit"
              element={<HeadquartersAnnouncementEditPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/my-walking-stations" />}
          >
            <Route
              path="/my-walking-stations"
              element={<MyWalkingStationsListPage />}
            />
            <Route
              path="/my-walking-stations/:id"
              element={<WalkingStationDetailPage />}
            />
            <Route
              path="/my-walking-stations/:id/edit"
              element={<WalkingStationEditPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/station-report" />}
          >
            <Route
              path="/station-report"
              element={<StationReportPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/station-reservation-history" />
            }
          >
            <Route
              path="/station-reservation-history"
              element={<StationReservationHistoryPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/accommodation-introduction" />
            }
          >
            <Route
              path="/accommodation-introduction"
              element={<AccommodationIntroduceWizardPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/introduced-accommodations" />
            }
          >
            <Route
              path="/introduced-accommodations"
              element={<IntroducedAccommodationsListPage />}
            />
            <Route
              path="/introduced-accommodations/:id"
              element={<AccommodationDetailPage />}
            />
            <Route
              path="/introduced-accommodations/:id/edit"
              element={<AccommodationEditPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/my-accommodations" />}>
            <Route
              path="/my-accommodations"
              element={<MyAccommodationsListPage />}
            />
            <Route
              path="/my-accommodations/new"
              element={<MyAccommodationCreatePage />}
            />
            <Route
              path="/my-accommodations/:id"
              element={<AccommodationDetailPage />}
            />
            <Route
              path="/my-accommodations/:id/edit"
              element={<AccommodationEditPage />}
            />
          </Route>
          <Route element={<RequireAccommodationDirectory />}>
            <Route
              path="/accommodations"
              element={<AccommodationsListPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/accommodation-types" />
            }
          >
            <Route
              path="/accommodation-types"
              element={<AccommodationTypesListPage />}
            />
            <Route
              path="/accommodation-types/new"
              element={<AccommodationTypeCreatePage />}
            />
            <Route
              path="/accommodation-types/:id"
              element={<AccommodationTypeDetailPage />}
            />
            <Route
              path="/accommodation-types/:id/edit"
              element={<AccommodationTypeEditPage />}
            />
            <Route
              path="/accommodation-base-info"
              element={<Navigate to="/accommodation-types" replace />}
            />
            <Route
              path="/accommodation-base-info/types/new"
              element={<Navigate to="/accommodation-types/new" replace />}
            />
            <Route
              path="/accommodation-base-info/types/:id/edit"
              element={
                <RedirectWithId to="/accommodation-types/:id/edit" />
              }
            />
            <Route
              path="/accommodation-base-info/types/:id"
              element={<RedirectWithId to="/accommodation-types/:id" />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/school-districts" />}
          >
            <Route
              path="/school-districts"
              element={<SchoolDistrictsListPage />}
            />
            <Route
              path="/school-districts/new"
              element={<SchoolDistrictCreatePage />}
            />
            <Route
              path="/school-districts/:id"
              element={<SchoolDistrictDetailPage />}
            />
            <Route
              path="/school-districts/:id/edit"
              element={<SchoolDistrictEditPage />}
            />
            <Route
              path="/accommodation-base-info/schools"
              element={<Navigate to="/school-districts" replace />}
            />
            <Route
              path="/accommodation-base-info/schools/new"
              element={<Navigate to="/school-districts/new" replace />}
            />
            <Route
              path="/accommodation-base-info/schools/:id/edit"
              element={
                <RedirectWithId to="/school-districts/:id/edit" />
              }
            />
            <Route
              path="/accommodation-base-info/schools/:id"
              element={<RedirectWithId to="/school-districts/:id" />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess
                path="/accommodations"
                allowModule="accommodation"
              />
            }
          >
            <Route
              path="/accommodations/:id"
              element={<AccommodationDetailPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/accommodations" />}>
            <Route
              path="/accommodations/new"
              element={<AccommodationCreatePage />}
            />
            <Route
              path="/accommodations/:id/edit"
              element={<AccommodationEditPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/placements" />}>
            <Route path="/placements" element={<PlacementsListPage />} />
            <Route
              path="/placements/system"
              element={<PlacementSystemPage />}
            />
            <Route
              path="/placements/vacate"
              element={<PlacementVacatePage />}
            />
            <Route
              path="/placements/:reservationId"
              element={<PlacementDetailPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/accommodation-assignments" />
            }
          >
            <Route
              path="/accommodation-assignments"
              element={<AccommodationAssignmentPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/accommodation-report" />}
          >
            <Route
              path="/accommodation-report"
              element={<AccommodationReportPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/logistics/suppliers" />}
          >
            <Route
              path="/logistics/suppliers"
              element={<SuppliersListPage />}
            />
            <Route
              path="/logistics/suppliers/new"
              element={<SupplierCreatePage />}
            />
            <Route
              path="/logistics/suppliers/:supplierId/items"
              element={<SupplierItemsListPage />}
            />
            <Route
              path="/logistics/suppliers/:supplierId/items/new"
              element={<SupplierItemCreatePage />}
            />
            <Route
              path="/logistics/suppliers/:supplierId/items/:id"
              element={<SupplierItemDetailPage />}
            />
            <Route
              path="/logistics/suppliers/:supplierId/items/:id/edit"
              element={<SupplierItemEditPage />}
            />
            <Route
              path="/logistics/suppliers/:id"
              element={<SupplierDetailPage />}
            />
            <Route
              path="/logistics/suppliers/:id/edit"
              element={<SupplierEditPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/logistics/loans" />}>
            <Route
              path="/logistics/loans"
              element={<AccommodationLoansListPage />}
            />
            <Route
              path="/logistics/loans/new"
              element={<AccommodationLoanCreatePage />}
            />
            <Route
              path="/logistics/loans/:id"
              element={<AccommodationLoanDetailPage />}
            />
            <Route
              path="/logistics/loans/:id/edit"
              element={<AccommodationLoanEditPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/logistics/loan-report" />}
          >
            <Route
              path="/logistics/loan-report"
              element={<LoanReportPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/logistics/item-quotas" />}
          >
            <Route
              path="/logistics/item-quotas"
              element={<ItemQuotasListPage />}
            />
            <Route
              path="/logistics/item-quotas/new"
              element={<ItemQuotaCreatePage />}
            />
            <Route
              path="/logistics/item-quotas/:quotaId/vouchers"
              element={<ItemQuotaVouchersListPage />}
            />
            <Route
              path="/logistics/item-quotas/:quotaId/vouchers/new"
              element={<ItemQuotaVoucherCreatePage />}
            />
            <Route
              path="/logistics/item-quotas/:quotaId/vouchers/:id"
              element={<ItemQuotaVoucherDetailPage />}
            />
            <Route
              path="/logistics/item-quotas/:quotaId/vouchers/:id/edit"
              element={<ItemQuotaVoucherEditPage />}
            />
            <Route
              path="/logistics/item-quotas/:id"
              element={<ItemQuotaDetailPage />}
            />
            <Route
              path="/logistics/item-quotas/:id/edit"
              element={<ItemQuotaEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/logistics/issue-voucher" />
            }
          >
            <Route
              path="/logistics/issue-voucher"
              element={<IssueVoucherPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/logistics/vouchers" />}
          >
            <Route
              path="/logistics/vouchers"
              element={<ItemQuotaVouchersAdminListPage />}
            />
            <Route
              path="/logistics/vouchers/new"
              element={
                <IssueVoucherPage
                  titleKey="itemQuotaVouchers.create"
                  successTo="/logistics/vouchers"
                />
              }
            />
            <Route
              path="/logistics/vouchers/:id"
              element={<ItemQuotaVoucherDetailPage />}
            />
            <Route
              path="/logistics/vouchers/:id/edit"
              element={<ItemQuotaVoucherEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/logistics/voucher-report" />
            }
          >
            <Route
              path="/logistics/voucher-report"
              element={<ItemQuotaVoucherReportPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/logistics/my-vouchers" />}
          >
            <Route
              path="/logistics/my-vouchers"
              element={<MyVouchersListPage />}
            />
            <Route
              path="/logistics/my-vouchers/:id"
              element={<MyVoucherDetailPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/logistics/my-loans" />}
          >
            <Route
              path="/logistics/my-loans"
              element={<MyLoansListPage />}
            />
            <Route
              path="/logistics/my-loans/:id"
              element={<MyLoanDetailPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/logistics/settings" />}
          >
            <Route
              path="/logistics/settings"
              element={<LogisticsSettingsPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/logistics/ice-vouchers" />}
          >
            <Route
              path="/logistics/ice-vouchers"
              element={<IceVouchersListPage />}
            />
            <Route
              path="/logistics/ice-vouchers/new"
              element={
                <IceVoucherCreatePage basePath="/logistics/ice-vouchers" />
              }
            />
            <Route
              path="/logistics/ice-vouchers/:id/edit"
              element={<IceVoucherEditPage />}
            />
            <Route
              path="/logistics/ice-vouchers/:id"
              element={<IceVoucherDetailPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/logistics/my-ice-vouchers" />
            }
          >
            <Route
              path="/logistics/my-ice-vouchers"
              element={<MyIceVouchersListPage />}
            />
            <Route
              path="/logistics/my-ice-vouchers/new"
              element={<MyIceVoucherCreatePage />}
            />
            <Route
              path="/logistics/my-ice-vouchers/:id"
              element={<MyIceVoucherDetailPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/logistics/ice-voucher-report" />
            }
          >
            <Route
              path="/logistics/ice-voucher-report"
              element={<IceVoucherReportPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/logistics/ingredients" />}
          >
            <Route
              path="/logistics/ingredients"
              element={<IngredientsListPage />}
            />
            <Route
              path="/logistics/ingredients/new"
              element={<IngredientCreatePage />}
            />
            <Route
              path="/logistics/ingredients/:id"
              element={<IngredientDetailPage />}
            />
            <Route
              path="/logistics/ingredients/:id/edit"
              element={<IngredientEditPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/logistics/foods" />}>
            <Route path="/logistics/foods" element={<FoodsListPage />} />
            <Route path="/logistics/foods/new" element={<FoodCreatePage />} />
            <Route path="/logistics/foods/:id" element={<FoodDetailPage />} />
            <Route
              path="/logistics/foods/:id/edit"
              element={<FoodEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/logistics/warehouse-calculator" />
            }
          >
            <Route
              path="/logistics/warehouse-calculator"
              element={<WarehouseCalculatorPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/logistics/restaurants" />}
          >
            <Route
              path="/logistics/restaurants"
              element={<RestaurantsListPage />}
            />
            <Route
              path="/logistics/restaurants/new"
              element={<RestaurantCreatePage />}
            />
            <Route
              path="/logistics/restaurants/:id"
              element={<RestaurantDetailPage />}
            />
            <Route
              path="/logistics/restaurants/:id/edit"
              element={<RestaurantEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/logistics/restaurant-meal-plans" />
            }
          >
            <Route
              path="/logistics/restaurant-meal-plans"
              element={<RestaurantMealPlansListPage />}
            />
            <Route
              path="/logistics/restaurant-meal-plans/new"
              element={<RestaurantMealPlanCreatePage />}
            />
            <Route
              path="/logistics/restaurant-meal-plans/:id"
              element={<RestaurantMealPlanDetailPage />}
            />
            <Route
              path="/logistics/restaurant-meal-plans/:id/items"
              element={<RestaurantMealPlanItemsPage />}
            />
            <Route
              path="/logistics/restaurant-meal-plans/:id/distribute"
              element={<RestaurantMealPlanDistributePage />}
            />
            <Route
              path="/logistics/restaurant-meal-plans/:id/edit"
              element={<RestaurantMealPlanEditPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/evaluations/campaigns" />}
          >
            <Route
              path="/evaluations/campaigns"
              element={<EvaluationCampaignsListPage />}
            />
            <Route
              path="/evaluations/campaigns/new"
              element={<EvaluationCampaignCreatePage />}
            />
            <Route
              path="/evaluations/campaigns/:id"
              element={<EvaluationCampaignDetailPage />}
            />
            <Route
              path="/evaluations/campaigns/:id/edit"
              element={<EvaluationCampaignEditPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/evaluations/questions" />}
          >
            <Route
              path="/evaluations/questions"
              element={<EvaluationQuestionsListPage />}
            />
            <Route
              path="/evaluations/questions/new"
              element={<EvaluationQuestionCreatePage />}
            />
            <Route
              path="/evaluations/questions/:id"
              element={<EvaluationQuestionDetailPage />}
            />
            <Route
              path="/evaluations/questions/:id/edit"
              element={<EvaluationQuestionEditPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/evaluations/submit" />}>
            <Route
              path="/evaluations/submit"
              element={<EvaluationSubmitPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/evaluations" />}>
            <Route path="/evaluations" element={<EvaluationsListPage />} />
            <Route
              path="/evaluations/:id"
              element={<EvaluationDetailPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/my-evaluations" />}>
            <Route
              path="/my-evaluations"
              element={<MyEvaluationsPage />}
            />
            <Route
              path="/my-evaluations/:id"
              element={<EvaluationDetailPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/participations/report" />}
          >
            <Route
              path="/participations/report"
              element={<ContributionsReportPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/participations/goods-report" />
            }
          >
            <Route
              path="/participations/goods-report"
              element={<ContributionGoodsReportPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/participations/campaigns-report" />
            }
          >
            <Route
              path="/participations/campaigns-report"
              element={<CampaignsReportPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/participations/contributions/new" />
            }
          >
            <Route
              path="/participations/contributions/new"
              element={<ContributionCreatePage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/participations/contributions" />
            }
          >
            <Route
              path="/participations/contributions"
              element={<ContributionsListPage />}
            />
            <Route
              path="/participations/contributions/:id"
              element={<ContributionDetailPage />}
            />
            <Route
              path="/participations/contributions/:id/edit"
              element={<ContributionEditPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/participations/goods" />}
          >
            <Route
              path="/participations/goods"
              element={<ContributionGoodsListPage />}
            />
            <Route
              path="/participations/goods/new"
              element={<ContributionGoodCreatePage />}
            />
            <Route
              path="/participations/goods/:id"
              element={<ContributionGoodDetailPage />}
            />
            <Route
              path="/participations/goods/:id/edit"
              element={<ContributionGoodEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/participations/goods-units" />
            }
          >
            <Route
              path="/participations/goods-units"
              element={<GoodsUnitsListPage />}
            />
            <Route
              path="/participations/goods-units/new"
              element={<GoodsUnitCreatePage />}
            />
            <Route
              path="/participations/goods-units/:id"
              element={<GoodsUnitDetailPage />}
            />
            <Route
              path="/participations/goods-units/:id/edit"
              element={<GoodsUnitEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/participations/campaigns" />
            }
          >
            <Route
              path="/participations/campaigns/:id"
              element={<CampaignDetailPage />}
            />
            <Route element={<RequireAdmin fallback="/participations/campaigns" />}>
              <Route
                path="/participations/campaigns/new"
                element={<CampaignCreatePage />}
              />
              <Route
                path="/participations/campaigns/:id/edit"
                element={<CampaignEditPage />}
              />
              <Route
                path="/participations/campaigns/:id/participants"
                element={<ParticipantsListPage />}
              />
              <Route
                path="/participations/campaigns/:id/participants/new"
                element={<ParticipantCreatePage />}
              />
              <Route
                path="/participations/campaigns/:id/participants/:participantId"
                element={<ParticipantDetailPage />}
              />
              <Route
                path="/participations/campaigns/:id/participants/:participantId/edit"
                element={<ParticipantEditPage />}
              />
            </Route>
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/participations/bank-accounts" />
            }
          >
            <Route
              path="/participations/bank-accounts"
              element={<BankAccountsListPage />}
            />
            <Route
              path="/participations/bank-accounts/new"
              element={<BankAccountCreatePage />}
            />
            <Route
              path="/participations/bank-accounts/:id"
              element={<BankAccountDetailPage />}
            />
            <Route
              path="/participations/bank-accounts/:id/edit"
              element={<BankAccountEditPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/participations/crypto-wallets" />
            }
          >
            <Route
              path="/participations/crypto-wallets"
              element={<CryptoWalletsListPage />}
            />
            <Route
              path="/participations/crypto-wallets/new"
              element={<CryptoWalletCreatePage />}
            />
            <Route
              path="/participations/crypto-wallets/:id"
              element={<CryptoWalletDetailPage />}
            />
            <Route
              path="/participations/crypto-wallets/:id/edit"
              element={<CryptoWalletEditPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/honorary-service-types" />}
          >
            <Route
              path="/honorary-service-types"
              element={<HonoraryServiceTypesListPage />}
            />
            <Route
              path="/honorary-service-types/new"
              element={<HonoraryServiceTypeCreatePage />}
            />
            <Route
              path="/honorary-service-types/:id"
              element={<HonoraryServiceTypeDetailPage />}
            />
            <Route
              path="/honorary-service-types/:id/edit"
              element={<HonoraryServiceTypeEditPage />}
            />
          </Route>
          <Route
            element={<RequireMenuAccess path="/honorary-servants" />}
          >
            <Route
              path="/honorary-servants"
              element={<HonoraryServantsListPage />}
            />
            <Route
              path="/honorary-servants/new"
              element={<HonoraryServantCreatePage />}
            />
            <Route
              path="/honorary-servants/:id"
              element={<HonoraryServantDetailPage />}
            />
            <Route
              path="/honorary-servants/:id/edit"
              element={<HonoraryServantEditPage />}
            />
          </Route>
          <Route element={<RequireMenuAccess path="/healthcare/bases" />}>
            <Route path="/healthcare/bases" element={<HealthcareSectionPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/healthcare/servants" />}>
            <Route path="/healthcare/servants" element={<HealthcareSectionPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/healthcare/services" />}>
            <Route path="/healthcare/services" element={<HealthcareSectionPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/healthcare/visits" />}>
            <Route path="/healthcare/visits" element={<HealthcareSectionPage />} />
          </Route>
          <Route element={<RequireMenuAccess path="/healthcare/warehouse" />}>
            <Route
              path="/healthcare/warehouse"
              element={<HealthcareSectionPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/system-management/data-management" />
            }
          >
            <Route
              path="/system-management/data-management"
              element={<DataManagementPage />}
            />
            <Route
              path="/system-management/data-management/import-caravans"
              element={<CaravanImportPage />}
            />
            <Route
              path="/system-management/data-management/import"
              element={<PilgrimsImportPage />}
            />
          </Route>
          <Route
            element={
              <RequireMenuAccess path="/system-management/roles" />
            }
          >
            <Route
              path="/system-management/roles"
              element={<RoleAccessListPage />}
            />
            <Route
              path="/system-management/roles/new"
              element={<RoleAccessCreatePage />}
            />
            <Route
              path="/system-management/roles/:id"
              element={<RoleAccessDetailPage />}
            />
            <Route
              path="/system-management/roles/:id/edit"
              element={<RoleAccessEditPage />}
            />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
