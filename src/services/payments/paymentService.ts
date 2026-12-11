import { ENV } from '@/constants/config';
import { delay } from '@/utils/delay';

/**
 * Payment service — mock flow only.
 * Real Razorpay/Stripe keys must stay on the backend.
 */
export const paymentService = {
  async processMockPayment(amount: number): Promise<{
    success: boolean;
    transactionId: string;
    amount: number;
  }> {
    if (!ENV.enablePayments || ENV.useMockApi) {
      await delay(1500);
      return {
        success: true,
        transactionId: `txn_mock_${Date.now()}`,
        amount,
      };
    }
    throw new Error('Live payment gateway not configured');
  },
};
