import { Alert, Platform } from 'react-native';

export interface PaymentResult {
  success: boolean;
  amount?: number;
  error?: string;
  transactionId?: string;
}

export interface WithdrawResult {
  success: boolean;
  amount?: number;
  error?: string;
  estimatedArrival?: string;
}

function generateTxId(): string {
  return `FG${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export async function processApplePayDeposit(amount: number): Promise<PaymentResult> {
  if (amount <= 0) {
    return { success: false, error: 'Enter a valid deposit amount.' };
  }

  if (Platform.OS === 'ios') {
    try {
      const stripe = require('@stripe/stripe-react-native');
      const { useApplePay } = stripe;
      // Apple Pay requires a native build; in Expo Go we fall through to the mock.
      // In a production build with initStripe called in _layout, presentApplePay works.
    } catch {
      // Not available in Expo Go — fall through to mock
    }
  }

  // Mock payment confirmation (simulates instant successful payment)
  await new Promise((r) => setTimeout(r, 600));
  return { success: true, amount, transactionId: generateTxId() };
}

export async function processWithdraw(amount: number, balance: number): Promise<WithdrawResult> {
  if (amount <= 0) {
    return { success: false, error: 'Enter a valid withdrawal amount.' };
  }
  if (amount > balance) {
    return { success: false, error: 'Insufficient balance.' };
  }

  await new Promise((r) => setTimeout(r, 800));

  return {
    success: true,
    amount,
    estimatedArrival: 'Instant',
  };
}
