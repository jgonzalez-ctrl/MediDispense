/**
 * Clover Payment API Client
 * Handles payment processing and refunds via Clover REST API
 */

const CLOVER_API_KEY = process.env.CLOVER_API_KEY;
const CLOVER_MERCHANT_ID = process.env.CLOVER_MERCHANT_ID;

// Determine if we're in sandbox mode based on API key prefix or explicit env var
const IS_SANDBOX = process.env.CLOVER_SANDBOX === 'true' || CLOVER_API_KEY?.startsWith('test_');
const CLOVER_BASE_URL = IS_SANDBOX 
  ? 'https://apisandbox.dev.clover.com'
  : 'https://api.clover.com';

interface CloverPaymentRequest {
  amount: number; // Amount in cents
  currency?: string;
  source?: string; // Card token
  description?: string;
  metadata?: Record<string, string>;
}

interface CloverPaymentResponse {
  id: string;
  amount: number;
  currency: string;
  status: string; // 'succeeded', 'pending', 'failed'
  created: number;
  description?: string;
  metadata?: Record<string, string>;
}

interface CloverRefundRequest {
  amount: number; // Amount in cents to refund
  reason?: string;
}

interface CloverRefundResponse {
  id: string;
  chargeId: string;
  amount: number;
  status: string;
  created: number;
  reason?: string;
}

export class CloverClient {
  private apiKey: string;
  private merchantId: string;
  private baseUrl: string;

  constructor() {
    if (!CLOVER_API_KEY || !CLOVER_MERCHANT_ID) {
      throw new Error('Clover API credentials not configured');
    }
    this.apiKey = CLOVER_API_KEY;
    this.merchantId = CLOVER_MERCHANT_ID;
    this.baseUrl = CLOVER_BASE_URL;
  }

  /**
   * Create a payment charge
   */
  async createCharge(request: CloverPaymentRequest): Promise<CloverPaymentResponse> {
    const url = `${this.baseUrl}/v3/merchants/${this.merchantId}/charges`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: request.amount,
        currency: request.currency || 'usd',
        source: request.source,
        description: request.description,
        metadata: request.metadata,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Clover API error: ${response.status} - ${errorText}`);
    }

    return await response.json();
  }

  /**
   * Create a manual payment record (for cash/check payments)
   * This creates a payment record in Clover without processing a card
   */
  async createManualPayment(
    amount: number,
    paymentType: 'cash' | 'check',
    description?: string
  ): Promise<CloverPaymentResponse> {
    const url = `${this.baseUrl}/v3/merchants/${this.merchantId}/payments`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amount,
        tender: {
          label: paymentType === 'cash' ? 'Cash' : 'Check',
          labelKey: paymentType === 'cash' ? 'com.clover.tender.cash' : 'com.clover.tender.check',
        },
        note: description,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Clover API error: ${response.status} - ${errorText}`);
    }

    return await response.json();
  }

  /**
   * Create a refund for a previous payment
   */
  async createRefund(
    chargeId: string,
    request: CloverRefundRequest
  ): Promise<CloverRefundResponse> {
    const url = `${this.baseUrl}/v3/merchants/${this.merchantId}/charges/${chargeId}/refunds`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: request.amount,
        reason: request.reason,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Clover API error: ${response.status} - ${errorText}`);
    }

    return await response.json();
  }

  /**
   * Get payment details
   */
  async getPayment(paymentId: string): Promise<CloverPaymentResponse> {
    const url = `${this.baseUrl}/v3/merchants/${this.merchantId}/payments/${paymentId}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Clover API error: ${response.status} - ${errorText}`);
    }

    return await response.json();
  }

  /**
   * Get refund details
   */
  async getRefund(chargeId: string, refundId: string): Promise<CloverRefundResponse> {
    const url = `${this.baseUrl}/v3/merchants/${this.merchantId}/charges/${chargeId}/refunds/${refundId}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Clover API error: ${response.status} - ${errorText}`);
    }

    return await response.json();
  }
}

// Export singleton instance
export const cloverClient = new CloverClient();
