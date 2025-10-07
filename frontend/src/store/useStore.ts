import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
export interface Location {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  region: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface RiskZone {
  id: number;
  name: string;
  description: string;
  center_latitude: number;
  center_longitude: number;
  radius_km: number;
  risk_type: 'flood' | 'fire' | 'drought' | 'pollution' | 'earthquake' | 'storm';
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  confidence_score: number;
  population_at_risk: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Alert {
  id: number;
  title: string;
  message: string;
  alert_type: 'flood' | 'fire' | 'drought' | 'pollution' | 'earthquake' | 'storm';
  alert_level: 'info' | 'warning' | 'danger' | 'critical';
  status: 'pending' | 'sent' | 'confirmed' | 'false_positive' | 'expired';
  latitude?: number;
  longitude?: number;
  location?: Location;
  confidence_score: number;
  ai_explanation: string;
  created_at: string;
  updated_at: string;
  sent_at?: string;
  expires_at?: string;
}

export interface Guardian {
  id: number;
  user: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  guardian_type: 'volunteer' | 'municipal' | 'farmer' | 'ngo' | 'emergency_responder';
  status: 'active' | 'inactive' | 'suspended';
  phone_number: string;
  whatsapp_number: string;
  preferred_language: string;
  coverage_latitude?: number;
  coverage_longitude?: number;
  coverage_radius_km: number;
  alerts_received: number;
  alerts_validated: number;
  accuracy_score: number;
  created_at: string;
  updated_at: string;
  last_active?: string;
}

export interface EnvironmentalData {
  id: number;
  source: {
    id: number;
    name: string;
    source_type: string;
  };
  location: Location;
  data_type: string;
  value: number;
  unit: string;
  timestamp: string;
  raw_data?: any;
}

export interface Prediction {
  id: number;
  model: {
    id: number;
    name: string;
    task_type: string;
  };
  prediction_type: 'fire_risk' | 'flood_risk' | 'drought_risk' | 'pollution_level' | 'general_risk';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  latitude?: number;
  longitude?: number;
  location?: Location;
  confidence_score: number;
  risk_level?: string;
  probability?: number;
  explanation: string;
  created_at: string;
  completed_at?: string;
}

// Store interface
interface TerraShieldStore {
  // Auth
  isAuthenticated: boolean;
  token: string | null;
  user: any | null;
  
  // Data
  locations: Location[];
  riskZones: RiskZone[];
  alerts: Alert[];
  guardians: Guardian[];
  environmentalData: EnvironmentalData[];
  predictions: Prediction[];
  
  // UI State
  selectedLocation: Location | null;
  selectedAlert: Alert | null;
  mapCenter: [number, number];
  mapZoom: number;
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  
  // Loading states
  loading: {
    locations: boolean;
    riskZones: boolean;
    alerts: boolean;
    guardians: boolean;
    environmentalData: boolean;
    predictions: boolean;
  };
  
  // Actions
  setAuth: (token: string, user: any) => void;
  logout: () => void;
  setLocations: (locations: Location[]) => void;
  setRiskZones: (riskZones: RiskZone[]) => void;
  setAlerts: (alerts: Alert[]) => void;
  setGuardians: (guardians: Guardian[]) => void;
  setEnvironmentalData: (data: EnvironmentalData[]) => void;
  setPredictions: (predictions: Prediction[]) => void;
  setSelectedLocation: (location: Location | null) => void;
  setSelectedAlert: (alert: Alert | null) => void;
  setMapCenter: (center: [number, number]) => void;
  setMapZoom: (zoom: number) => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setLoading: (key: keyof TerraShieldStore['loading'], loading: boolean) => void;
  
  // Computed values
  getActiveAlerts: () => Alert[];
  getHighRiskZones: () => RiskZone[];
  getNearbyGuardians: (lat: number, lng: number, radius: number) => Guardian[];
  getAlertsByType: (type: string) => Alert[];
}

// Store implementation
export const useStore = create<TerraShieldStore>()(
  persist(
    (set, get) => ({
      // Initial state
      isAuthenticated: false,
      token: null,
      user: null,
      
      locations: [],
      riskZones: [],
      alerts: [],
      guardians: [],
      environmentalData: [],
      predictions: [],
      
      selectedLocation: null,
      selectedAlert: null,
      mapCenter: [6.1375, 1.2123], // Lomé, Togo
      mapZoom: 8,
      sidebarOpen: true,
      theme: 'light',
      
      loading: {
        locations: false,
        riskZones: false,
        alerts: false,
        guardians: false,
        environmentalData: false,
        predictions: false,
      },
      
      // Actions
      setAuth: (token: string, user: any) => {
        set({ isAuthenticated: true, token, user });
        localStorage.setItem('auth_token', token);
      },
      
      logout: () => {
        set({ isAuthenticated: false, token: null, user: null });
        localStorage.removeItem('auth_token');
      },
      
      setLocations: (locations: Location[]) => set({ locations }),
      setRiskZones: (riskZones: RiskZone[]) => set({ riskZones }),
      setAlerts: (alerts: Alert[]) => set({ alerts }),
      setGuardians: (guardians: Guardian[]) => set({ guardians }),
      setEnvironmentalData: (data: EnvironmentalData[]) => set({ environmentalData: data }),
      setPredictions: (predictions: Prediction[]) => set({ predictions }),
      
      setSelectedLocation: (location: Location | null) => set({ selectedLocation: location }),
      setSelectedAlert: (alert: Alert | null) => set({ selectedAlert: alert }),
      setMapCenter: (center: [number, number]) => set({ mapCenter: center }),
      setMapZoom: (zoom: number) => set({ mapZoom: zoom }),
      setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),
      setTheme: (theme: 'light' | 'dark') => set({ theme }),
      
      setLoading: (key: keyof TerraShieldStore['loading'], loading: boolean) =>
        set((state) => ({
          loading: { ...state.loading, [key]: loading }
        })),
      
      // Computed values
      getActiveAlerts: () => {
        const { alerts } = get();
        return alerts.filter(alert => 
          alert.status === 'pending' || 
          alert.status === 'sent' || 
          alert.status === 'confirmed'
        );
      },
      
      getHighRiskZones: () => {
        const { riskZones } = get();
        return riskZones.filter(zone => 
          zone.risk_level === 'high' || zone.risk_level === 'critical'
        );
      },
      
      getNearbyGuardians: (lat: number, lng: number, radius: number) => {
        const { guardians } = get();
        return guardians.filter(guardian => {
          if (!guardian.coverage_latitude || !guardian.coverage_longitude) return false;
          
          const distance = Math.sqrt(
            Math.pow(guardian.coverage_latitude - lat, 2) + 
            Math.pow(guardian.coverage_longitude - lng, 2)
          ) * 111; // Approximation en km
          
          return distance <= radius;
        });
      },
      
      getAlertsByType: (type: string) => {
        const { alerts } = get();
        return alerts.filter(alert => alert.alert_type === type);
      },
    }),
    {
      name: 'terrashield-store',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        token: state.token,
        user: state.user,
        mapCenter: state.mapCenter,
        mapZoom: state.mapZoom,
        sidebarOpen: state.sidebarOpen,
        theme: state.theme,
      }),
    }
  )
);
