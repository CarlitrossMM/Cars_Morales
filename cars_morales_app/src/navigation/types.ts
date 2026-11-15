export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type VehicleStackParamList = {
  VehicleList: undefined;
  VehicleDetail: { vehicleId: number | string; plate?: string };
  VehicleRegister: { scannedPlate?: string } | undefined;
  EvidenceCapture: { vehicleId: number | string };
};

export type AdminTabParamList = {
  DashboardTab: undefined;
  VehiclesTab: undefined;
  ScannerTab: undefined;
  AlertsTab: undefined;
  ProfileTab: undefined;
};

export type ClientTabParamList = {
  ClientVehiclesTab: undefined;
  HelpTab: undefined;
  NotificationsTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  AdminMain: undefined;
  ClientMain: undefined;
};
