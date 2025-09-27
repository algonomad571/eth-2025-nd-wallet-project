/**
 * X402 Wallet Integration Module
 * 
 * This module provides easy integration of x402 payment system into your existing wallet.
 * It handles payment flows, QR code generation, and merchant services.
 */

import { createWalletClient, http, parseEther, formatEther } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { baseSepolia, mainnet, polygon, arbitrum, bsc } from 'viem/chains';
import axios from 'axios';
// @ts-ignore
import QRCode from 'qrcode';

export interface X402Config {
  facilitatorUrl: string;
  supportedChains: Array<{
    id: number;
    name: string;
    rpcUrl: string;
    nativeCurrency: string;
  }>;
  merchantWallet: `0x${string}`;
  defaultChain?: number;
}

export interface PaymentRequest {
  amount: string;
  currency: 'USDC' | 'USDT' | 'ETH' | 'MATIC' | 'BNB' | 'ARB';
  chainId: number;
  recipient: `0x${string}`;
  description?: string;
  metadata?: Record<string, any>;
}

export interface PaymentResponse {
  success: boolean;
  transactionHash?: string;
  paymentId: string;
  timestamp: number;
  error?: string;
}

export class X402WalletIntegration {
  private config: X402Config;
  private walletClient: any;

  constructor(config: X402Config) {
    this.config = config;
  }

  /**
   * Initialize wallet integration with private key
   */
  async initialize(privateKey: `0x${string}`, chainId: number = 8453) {
    const account = privateKeyToAccount(privateKey);
    
    const chain = this.getChainConfig(chainId);
    this.walletClient = createWalletClient({
      account,
      chain,
      transport: http(chain.rpcUrls?.default?.http?.[0])
    });

    return {
      address: account.address,
      chainId,
      ready: true
    };
  }

  /**
   * Generate x402 payment QR code for your wallet
   * This creates a QR code that other wallets can scan to pay
   */
  async generatePaymentQR(paymentRequest: PaymentRequest): Promise<{
    qrCode: string; // base64 image
    paymentUrl: string;
    paymentId: string;
  }> {
    const paymentId = `x402_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    
    // Create x402 payment URL structure
    const paymentData = {
      version: '1.0',
      type: 'x402-payment',
      amount: paymentRequest.amount,
      currency: paymentRequest.currency,
      chainId: paymentRequest.chainId,
      recipient: paymentRequest.recipient,
      description: paymentRequest.description || 'Wallet Payment',
      paymentId,
      facilitator: this.config.facilitatorUrl,
      timestamp: Date.now(),
      metadata: paymentRequest.metadata
    };

    const paymentUrl = `x402://pay?data=${encodeURIComponent(JSON.stringify(paymentData))}`;
    
    // Generate QR code
    const qrCode = await QRCode.toDataURL(paymentUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    return {
      qrCode,
      paymentUrl,
      paymentId
    };
  }

  /**
   * Process x402 payment from QR code scan in your wallet
   */
  async processPaymentFromQR(qrData: string, payerPrivateKey: `0x${string}`): Promise<PaymentResponse> {
    try {
      // Parse QR data
      const url = new URL(qrData);
      const paymentDataStr = url.searchParams.get('data');
      
      if (!paymentDataStr) {
        throw new Error('Invalid QR code format');
      }

      const paymentData = JSON.parse(decodeURIComponent(paymentDataStr));
      
      // Initialize payer wallet
      const payerAccount = privateKeyToAccount(payerPrivateKey);
      const chain = this.getChainConfig(paymentData.chainId);
      
      const payerClient = createWalletClient({
        account: payerAccount,
        chain,
        transport: http(chain.rpcUrls?.default?.http?.[0])
      });

      // Create payment transaction
      const txHash = await this.executePayment({
        from: payerAccount.address,
        to: paymentData.recipient,
        amount: paymentData.amount,
        currency: paymentData.currency,
        chainId: paymentData.chainId,
        client: payerClient
      });

      return {
        success: true,
        transactionHash: txHash,
        paymentId: paymentData.paymentId,
        timestamp: Date.now()
      };

    } catch (error: any) {
      return {
        success: false,
        paymentId: '',
        timestamp: Date.now(),
        error: error.message
      };
    }
  }

  /**
   * Enable x402 payments for your wallet's services
   * This makes your wallet a merchant that can receive x402 payments
   */
  async enableMerchantServices(services: Array<{
    endpoint: string;
    price: string;
    currency: 'USDC' | 'USDT' | 'ETH';
    description: string;
  }>) {
    // This integrates with your existing wallet backend
    return {
      merchantId: this.config.merchantWallet,
      services: services.map(service => ({
        ...service,
        x402Endpoint: `${service.endpoint}?x402=true`,
        paymentRequired: true
      })),
      facilitator: this.config.facilitatorUrl
    };
  }

  /**
   * Handle incoming x402 payment requests to your wallet
   */
  async handleIncomingPayment(request: {
    from: `0x${string}`;
    amount: string;
    currency: string;
    signature: string;
    timestamp: number;
  }): Promise<boolean> {
    try {
      // Verify payment signature with facilitator
      const verificationResponse = await axios.post(`${this.config.facilitatorUrl}/verify`, {
        signature: request.signature,
        amount: request.amount,
        currency: request.currency,
        from: request.from,
        to: this.config.merchantWallet,
        timestamp: request.timestamp
      });

      if (verificationResponse.data.valid) {
        // Payment verified, grant access or execute service
        return true;
      }

      return false;
    } catch (error) {
      console.error('Payment verification failed:', error);
      return false;
    }
  }

  /**
   * Generate payment links for sharing (like PayPal.me but for crypto)
   */
  generatePaymentLink(amount: string, currency: string, description?: string): string {
    const linkData = {
      recipient: this.config.merchantWallet,
      amount,
      currency,
      description: description || 'Payment Request',
      chainId: this.config.defaultChain || 8453
    };

    return `https://yourwallet.app/pay?${new URLSearchParams(linkData as any).toString()}`;
  }

  /**
   * Integration with your wallet's transaction history
   */
  async getX402Transactions(address: `0x${string}`, limit: number = 50) {
    // This would integrate with your wallet's transaction history
    // and filter for x402-related transactions
    return {
      transactions: [],
      totalCount: 0,
      hasMore: false
    };
  }

  // Helper methods
  private getChainConfig(chainId: number) {
    const chainMap: Record<number, any> = {
      1: mainnet,
      8453: baseSepolia, // Using sepolia for demo
      137: polygon,
      42161: arbitrum,
      56: bsc
    };

    return chainMap[chainId] || baseSepolia;
  }

  private async executePayment(params: {
    from: `0x${string}`;
    to: `0x${string}`;
    amount: string;
    currency: string;
    chainId: number;
    client: any;
  }): Promise<string> {
    // For native currency (ETH, MATIC, BNB, etc.)
    if (params.currency === 'ETH') {
      const txHash = await params.client.sendTransaction({
        to: params.to,
        value: parseEther(params.amount)
      });
      return txHash;
    }

    // For ERC20 tokens (USDC, USDT)
    // This would need the token contract address and ABI
    // Implementation depends on your wallet's token handling
    throw new Error('ERC20 payments not implemented in this demo');
  }
}

// Export types for your wallet integration