import { create } from 'zustand';
import { TRADING_CONFIG } from '../constants/trading-config';

interface UserPreferences {
  riskPercent: number;
  slPips: number;
  tpPips: number;
  notifications: boolean;
  haptics: boolean;
}

interface UserState {
  isAuthenticated: boolean;
  userId: string;
  displayName: string;
  email: string;
  avatar: string;
  joinedAt: number;
  preferences: UserPreferences;

  login: (name: string, email: string) => void;
  logout: () => void;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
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
}));
