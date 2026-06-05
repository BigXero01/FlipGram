export interface ForexPair {
  id: string;
  symbol: string;
  base: string;
  quote: string;
  displayName: string;
  basePrice: number;
  pipSize: number;
  pipValue: number;
  volatility: number;
  emoji: string;
}

export const FOREX_PAIRS: ForexPair[] = [
  {
    id: 'EURUSD',
    symbol: 'EUR/USD',
    base: 'EUR',
    quote: 'USD',
    displayName: 'Euro / US Dollar',
    basePrice: 1.0850,
    pipSize: 0.0001,
    pipValue: 10,
    volatility: 0.00015,
    emoji: '🇪🇺',
  },
  {
    id: 'USDJPY',
    symbol: 'USD/JPY',
    base: 'USD',
    quote: 'JPY',
    displayName: 'US Dollar / Japanese Yen',
    basePrice: 149.50,
    pipSize: 0.01,
    pipValue: 6.68,
    volatility: 0.00018,
    emoji: '🇯🇵',
  },
  {
    id: 'GBPUSD',
    symbol: 'GBP/USD',
    base: 'GBP',
    quote: 'USD',
    displayName: 'British Pound / US Dollar',
    basePrice: 1.2650,
    pipSize: 0.0001,
    pipValue: 10,
    volatility: 0.00020,
    emoji: '🇬🇧',
  },
  {
    id: 'USDCHF',
    symbol: 'USD/CHF',
    base: 'USD',
    quote: 'CHF',
    displayName: 'US Dollar / Swiss Franc',
    basePrice: 0.8920,
    pipSize: 0.0001,
    pipValue: 11.21,
    volatility: 0.00014,
    emoji: '🇨🇭',
  },
  {
    id: 'AUDUSD',
    symbol: 'AUD/USD',
    base: 'AUD',
    quote: 'USD',
    displayName: 'Australian Dollar / US Dollar',
    basePrice: 0.6520,
    pipSize: 0.0001,
    pipValue: 10,
    volatility: 0.00017,
    emoji: '🇦🇺',
  },
  {
    id: 'USDCAD',
    symbol: 'USD/CAD',
    base: 'USD',
    quote: 'CAD',
    displayName: 'US Dollar / Canadian Dollar',
    basePrice: 1.3650,
    pipSize: 0.0001,
    pipValue: 7.33,
    volatility: 0.00013,
    emoji: '🇨🇦',
  },
  {
    id: 'NZDUSD',
    symbol: 'NZD/USD',
    base: 'NZD',
    quote: 'USD',
    displayName: 'New Zealand Dollar / US Dollar',
    basePrice: 0.5980,
    pipSize: 0.0001,
    pipValue: 10,
    volatility: 0.00019,
    emoji: '🇳🇿',
  },
  {
    id: 'EURJPY',
    symbol: 'EUR/JPY',
    base: 'EUR',
    quote: 'JPY',
    displayName: 'Euro / Japanese Yen',
    basePrice: 162.30,
    pipSize: 0.01,
    pipValue: 6.68,
    volatility: 0.00022,
    emoji: '🌍',
  },
];

export const PAIR_IDS = FOREX_PAIRS.map((p) => p.id);

export function getPair(id: string): ForexPair | undefined {
  return FOREX_PAIRS.find((p) => p.id === id);
}
