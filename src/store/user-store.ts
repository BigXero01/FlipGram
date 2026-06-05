import { create } from 'zustand';
import { TRADING_CONFIG } from '../constants/trading-config';

interface UserPreferences {
  riskPercent: number;
  slPips: number;
  tpPips: number;
  notifications: boolean;
  haptics: boolean;
}

export type DataSource = 'simulation' | 'twelvedata' | 'oanda';

interface UserState {
  isAuthenticated: boolean;
  userId: string;
  displayName: string;
  email: string;
  avatar: string;
  joinedAt: number;
  preferences: UserPreferences;

  /** Live data source selection */
  dataSource: DataSource;
  tdApiKey: string;
  oandaToken: string;
  oandaAccountId: string;

  login: (name: string, email: string) => void;
  logout: () => void;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  setDataSource: (src: DataSource) => void;
  setApiCredentials: (creds: { tdApiKey?: string; oandaToken?: string; oandaAccountId?: string }) => void;
}

export const useUserStore = create<UserState>((set) => ({
  isAuthenticated: false,
  userId: '',
  displayName: '',
  email: '',
  avatar: '💰',
  joinedAt: 0,

  preferences: {
    riskPercent: TRADING_CONFIG.risk.defaultRiskPercent,
    slPips: TRADING_CONFIG.risk.defaultSlPips,
    tpPips: TRADING_CONFIG.risk.defaultTpPips,
    notifications: true,
    haptics: true,
  },

  dataSource: 'simulation',
  tdApiKey: '',
  oandaToken: '',
  oandaAccountId: '',

  login: (name, email) =>
    set({
      isAuthenticated: true,
      userId: `user_${Date.now()}`,
      displayName: name,
      email,
      joinedAt: Date.now(),
    }),

  logout: () =>
    set({
      isAuthenticated: false,
      userId: '',
      displayName: '',
      email: '',
    }),

  updatePreferences: (prefs) =>
    set((s) => ({
      preferences: { ...s.preferences, ...prefs },
    })),

  setDataSource: (dataSource) => set({ dataSource }),

  setApiCredentials: (creds) => set((s) => ({ ...s, ...creds })),
}));
