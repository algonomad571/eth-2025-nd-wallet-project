# X402 Wallet Integration Guide

This guide shows you how to integrate the x402 payment system into your existing wallet application.

## Quick Integration Steps

### 1. Install Dependencies

```bash
npm install qrcode @types/qrcode viem axios
```

### 2. Basic Integration

```typescript
import { X402WalletIntegration } from './wallet-integration/X402WalletIntegration';

// Initialize x402 in your wallet
const x402Config = {
  facilitatorUrl: 'https://x402.org/facilitator',
  merchantWallet: '0x15caD99AfF1A33142563AABe09099118803345AF',
  supportedChains: [
    { id: 8453, name: 'Base Sepolia', rpcUrl: 'https://sepolia.base.org', nativeCurrency: 'ETH' },
    { id: 1, name: 'Ethereum', rpcUrl: 'https://eth-mainnet.alchemyapi.io/v2/your_key', nativeCurrency: 'ETH' }
  ]
};

const x402Integration = new X402WalletIntegration(x402Config);
```

### 3. Add to Your Wallet Features

#### A. Payment QR Code Generation (for receiving payments)

```typescript
// In your wallet's "Receive" or "Request Payment" section
async function generatePaymentQR() {
  const paymentRequest = {
    amount: '10.50',
    currency: 'USDC' as const,
    chainId: 8453,
    recipient: '0x15caD99AfF1A33142563AABe09099118803345AF',
    description: 'Coffee payment'
  };

  const result = await x402Integration.generatePaymentQR(paymentRequest);
  
  // Show result.qrCode (base64 image) to user
  // Share result.paymentUrl for online payments
}
```

#### B. QR Code Scanner (for making payments)

```typescript
// In your wallet's "Send" or "Scan to Pay" section
async function handleQRScan(qrData: string) {
  const userPrivateKey = getUserPrivateKey(); // Your wallet's method
  
  const result = await x402Integration.processPaymentFromQR(qrData, userPrivateKey);
  
  if (result.success) {
    showSuccess(`Payment sent! TX: ${result.transactionHash}`);
  } else {
    showError(`Payment failed: ${result.error}`);
  }
}
```

#### C. Enable Your Wallet as a Merchant

```typescript
// If your wallet offers services (DeFi features, premium features, etc.)
const merchantServices = await x402Integration.enableMerchantServices([
  {
    endpoint: '/api/premium-analytics',
    price: '5.00',
    currency: 'USDC',
    description: 'Premium DeFi Analytics'
  },
  {
    endpoint: '/api/advanced-swap',
    price: '2.50',
    currency: 'USDC',
    description: 'Advanced Token Swap Features'
  }
]);
```

## Integration with Your Existing Wallet Features

### 1. Safe P2P Transactions
```typescript
// Add x402 support to your P2P feature
async function sendP2PWithX402(recipient: string, amount: string) {
  // Generate payment request
  const paymentQR = await x402Integration.generatePaymentQR({
    amount,
    currency: 'USDC',
    chainId: 8453,
    recipient: recipient as `0x${string}`,
    description: 'P2P Transfer'
  });
  
  // Show QR or send link to recipient
  return paymentQR.paymentUrl;
}
```

### 2. Bulk Transactions with X402 Fees
```typescript
// Add x402 payment for bulk transaction fees
async function processBulkTransactions(transactions: any[]) {
  const feeAmount = calculateBulkTransactionFee(transactions.length);
  
  const feePayment = await x402Integration.generatePaymentQR({
    amount: feeAmount.toString(),
    currency: 'USDC',
    chainId: 8453,
    recipient: '0x15caD99AfF1A33142563AABe09099118803345AF',
    description: `Bulk transaction fee (${transactions.length} txs)`
  });
  
  // Show payment QR, then process bulk transactions after payment
}
```

### 3. QR Code-Based Payment Links
```typescript
// Enhance your existing QR payment feature
async function createEnhancedPaymentLink(amount: string, token: string) {
  const x402Link = await x402Integration.generatePaymentQR({
    amount,
    currency: token as any,
    chainId: 8453,
    recipient: '0x15caD99AfF1A33142563AABe09099118803345AF',
    description: 'Payment Request'
  });
  
  return {
    qrCode: x402Link.qrCode,
    shareUrl: x402Link.paymentUrl,
    fallbackLink: x402Integration.generatePaymentLink(amount, token)
  };
}
```

### 4. Zero Loss Lottery with X402 Entry Fees
```typescript
// Add x402 payment for lottery entry
async function enterLottery() {
  const entryFee = '1.00'; // 1 USDC entry fee
  
  const entryPayment = await x402Integration.generatePaymentQR({
    amount: entryFee,
    currency: 'USDC',
    chainId: 8453,
    recipient: '0x15caD99AfF1A33142563AABe09099118803345AF',
    description: 'Lottery Entry Fee',
    metadata: { 
      service: 'lottery',
      entryId: generateEntryId()
    }
  });
  
  // Show payment QR, enter lottery after payment confirmation
}
```

### 5. Token Swap Fees with X402
```typescript
// Add x402 payment for premium swap features
async function premiumSwap(tokenA: string, tokenB: string, amount: string) {
  const premiumFee = '0.50'; // 0.5 USDC for premium swap features
  
  const swapPayment = await x402Integration.generatePaymentQR({
    amount: premiumFee,
    currency: 'USDC',
    chainId: 8453,
    recipient: '0x15caD99AfF1A33142563AABe09099118803345AF',
    description: 'Premium Swap Fee',
    metadata: {
      service: 'swap',
      fromToken: tokenA,
      toToken: tokenB,
      amount
    }
  });
  
  // Show payment, then execute premium swap
}
```

## Backend Integration

Add this to your wallet's backend server:

```typescript
import express from 'express';
import { X402WalletIntegration } from './X402WalletIntegration';

const app = express();
const x402 = new X402WalletIntegration(config);

// Middleware to handle x402 payments for premium features
app.use('/api/premium/*', async (req, res, next) => {
  const paymentHeader = req.headers['x-payment'];
  
  if (!paymentHeader) {
    return res.status(402).json({
      error: 'Payment Required',
      x402: {
        scheme: 'evm',
        network: 'base-sepolia',
        asset: 'USDC',
        amount: '1000', // 0.001 USDC
        payTo: '0x15caD99AfF1A33142563AABe09099118803345AF'
      }
    });
  }
  
  const paymentValid = await x402.handleIncomingPayment(JSON.parse(paymentHeader as string));
  
  if (paymentValid) {
    next(); // Payment verified, proceed to premium feature
  } else {
    res.status(402).json({ error: 'Invalid payment' });
  }
});
```

## Testing Your Integration

1. **Start the x402 server** (already running from earlier):
   ```bash
   cmd /c "set API_PORT=3000 && npx ts-node src/manualServer.ts"
   ```

2. **Test payment generation**:
   ```bash
   npx ts-node src/manualClient.ts
   ```

3. **Verify QR code generation** in your wallet UI

4. **Test payment processing** by scanning generated QR codes

## Benefits for Your Wallet

- ✅ **Instant Micropayments**: Accept payments as low as $0.001
- ✅ **Cross-Chain Support**: Works across all EVM chains
- ✅ **QR Code Integration**: Seamless mobile payments
- ✅ **Revenue Generation**: Monetize premium wallet features
- ✅ **P2P Enhancement**: Better user experience for transfers
- ✅ **DeFi Integration**: Payment gates for advanced features

## Next Steps

1. **Integrate the core class** (`X402WalletIntegration`) into your wallet
2. **Add QR generation/scanning** to your UI
3. **Enable merchant services** for premium features
4. **Test with live transactions** on Base Sepolia testnet
5. **Deploy to mainnet** when ready

Your x402 integration is now ready! The payment system will work seamlessly with all your existing wallet features while providing new monetization opportunities.