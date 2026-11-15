import api from './api';

export interface EmergencyPayload {
  userId?: number | null;
  latitude: number;
  longitude: number;
  altitude?: number | null;
  accuracy?: number | null;
  serviceType?: string;
}

export interface EmergencyRecord {
  id: number;
  user?: {
    id: number;
    name: string;
    email: string;
  } | null;
  latitude: number;
  longitude: number;
  mapsUrl?: string;
  status: string;
  serviceType: string;
  timestamp: string;
}

export const emergencyService = {
  dispatch: async (payload: EmergencyPayload): Promise<any> => {
    const response = await api.post('/assistance/dispatch', payload);
    return response.data;
  },

  getEmergencies: async (): Promise<EmergencyRecord[]> => {
    const response = await api.get('/assistance/emergencies');
    return response.data;
  },
};
