import { Vehicle } from '../types/vehicle';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type VehicleStackParamList = {
  VehicleList: undefined;
  VehicleDetail: { vehicleId: number | string; plate?: string };
  VehicleRegister: { scannedPlate?: string; placa?: string } | undefined;
  EvidenceCapture: { vehicleId: number | string };
};

export type AdminTabParamList = {
  DashboardTab: undefined;
  VehiclesTab: undefined;
  ScannerTab: undefined;
  UsersTab: undefined;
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
  MechanicMain: undefined;
};

export type MechanicStackParamList = {
  MechanicHome: undefined;
  MechanicScanner: undefined;
  MechanicVehicleDetail: {
    vehicleId: number | string;
    vehicle?: Vehicle;
    detectedPlate?: string;
  };
};
