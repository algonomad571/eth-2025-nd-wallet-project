import { agentAccount } from './agenticClient';
import { polygonAmoy } from 'viem/chains';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Configuration constants for the x402 project
 */
export const CONFIG = {
  // Network configuration
  CHAIN_ID: polygonAmoy.id,
  NETWORK_NAME: 'polygon-amoy',
  RPC_URL: process.env.AMOY_RPC_URL!,
  
  // Contract addresses
  USDC_CONTRACT: process.env.USDC_AMOY_ADDRESS! as `0x${string}`,
  FACILITATOR_CONTRACT: process.env.FACILITATOR_ADDRESS! as `0x${string}`,
  
  // Agent configuration
  AGENT_PRIVATE_KEY: process.env.AGENT_PRIVATE_KEY! as `0x${string}`,
  
  // API configuration
  API_PORT: parseInt(process.env.API_PORT || '4000'),
  PAID_API_URL: process.env.PAID_API_URL || 'http://localhost:4000/premium-data',
  
  // Merchant configuration
  MERCHANT_WALLET: process.env.MERCHANT_WALLET! as `0x${string}`,
  
  // Payment configuration
  PAYMENT_VALIDITY_DURATION: 3600, // 1 hour in seconds
  
  // EIP-712 Domain
  EIP712_DOMAIN: {
    name: 'USD Coin',
    version: '1',
  },
};

/**
 * Validates that all required environment variables are set
 */
export function validateEnvironment(): void {
  const requiredVars = [
    'AGENT_PRIVATE_KEY',
    'AMOY_RPC_URL',
    'USDC_AMOY_ADDRESS',
    'FACILITATOR_ADDRESS',
    'MERCHANT_WALLET'
  ];

  const missingVars = requiredVars.filter(varName => !process.env[varName]);

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(', ')}\n` +
      'Please check your .env file and ensure all required variables are set.'
    );
  }
}

/**
 * Format amount from atomic units to human readable format
 */
export function formatUSDCAmount(atomicUnits: string | bigint): string {
  const amount = typeof atomicUnits === 'string' ? BigInt(atomicUnits) : atomicUnits;
  const decimals = 6; // USDC has 6 decimal places
  const divisor = BigInt(10 ** decimals);
  
  const wholePart = amount / divisor;
  const fractionalPart = amount % divisor;
  
  if (fractionalPart === 0n) {
    return `${wholePart} USDC`;
  }
  
  const fractionalStr = fractionalPart.toString().padStart(decimals, '0').replace(/0+$/, '');
  return `${wholePart}.${fractionalStr} USDC`;
}

/**
 * Convert human readable USDC amount to atomic units
 */
export function parseUSDCAmount(amount: number): bigint {
  const decimals = 6; // USDC has 6 decimal places
  const multiplier = BigInt(10 ** decimals);
  return BigInt(Math.floor(amount * (10 ** decimals))) * BigInt(1);
}

/**
 * Common payment amounts in atomic units
 */
export const PAYMENT_AMOUNTS = {
  HALF_USDC: '500000',      // 0.5 USDC
  ONE_USDC: '1000000',      // 1 USDC
  FIVE_USDC: '5000000',     // 5 USDC
  TEN_USDC: '10000000',     // 10 USDC
} as const;

/**
 * Log configuration information
 */
export function logConfiguration(): void {
  console.log('📋 x402 Project Configuration:');
  console.log('================================');
  console.log(`🔑 Agent Address: ${agentAccount?.address || 'Not available'}`);
  console.log(`🌐 Network: ${CONFIG.NETWORK_NAME} (Chain ID: ${CONFIG.CHAIN_ID})`);
  console.log(`🪙 USDC Contract: ${CONFIG.USDC_CONTRACT}`);
  console.log(`🏪 Merchant Wallet: ${CONFIG.MERCHANT_WALLET}`);
  console.log(`🚀 API Port: ${CONFIG.API_PORT}`);
  console.log(`🎯 API URL: ${CONFIG.PAID_API_URL}`);
  console.log('================================');
}