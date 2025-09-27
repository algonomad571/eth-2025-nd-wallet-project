/**
 * X402 Wallet Integration Demo
 * 
 * This demonstrates how to integrate x402 into your existing wallet
 */

import { X402WalletIntegration } from './wallet-integration/X402WalletIntegration';

async function demonstrateWalletIntegration() {
  console.log('🎯 X402 Wallet Integration Demo');
  console.log('=' .repeat(50));

  // 1. Initialize x402 integration
  const x402Config = {
    facilitatorUrl: 'https://x402.org/facilitator',
    merchantWallet: '0x15caD99AfF1A33142563AABe09099118803345AF' as `0x${string}`,
    supportedChains: [
      { id: 8453, name: 'Base Sepolia', rpcUrl: 'https://sepolia.base.org', nativeCurrency: 'ETH' },
      { id: 1, name: 'Ethereum', rpcUrl: 'https://eth-mainnet.alchemyapi.io/v2/demo', nativeCurrency: 'ETH' }
    ],
    defaultChain: 8453
  };

  const x402 = new X402WalletIntegration(x402Config);

  // 2. Initialize with wallet private key
  const walletInit = await x402.initialize(
    '0x418f9b48306219e1369d178ec7c28a6207b81c20f0b788231fb899b876a4fc7a',
    8453
  );
  
  console.log('✅ Wallet initialized:', walletInit);

  // 3. Generate payment QR for receiving payments
  console.log('\n📋 Generating Payment QR Code...');
  try {
    const paymentQR = await x402.generatePaymentQR({
      amount: '5.00',
      currency: 'USDC',
      chainId: 8453,
      recipient: '0x15caD99AfF1A33142563AABe09099118803345AF',
      description: 'Coffee Payment via X402'
    });

    console.log('✅ Payment QR Generated:');
    console.log('   Payment ID:', paymentQR.paymentId);
    console.log('   Payment URL:', paymentQR.paymentUrl);
    console.log('   QR Code:', paymentQR.qrCode.substring(0, 50) + '...');
  } catch (error) {
    console.log('❌ QR Generation Error:', error);
  }

  // 4. Generate payment link (like PayPal.me)
  console.log('\n🔗 Generating Payment Link...');
  const paymentLink = x402.generatePaymentLink('10.00', 'USDC', 'Premium Feature Access');
  console.log('✅ Payment Link:', paymentLink);

  // 5. Enable merchant services (monetize wallet features)
  console.log('\n💰 Enabling Merchant Services...');
  const merchantServices = await x402.enableMerchantServices([
    {
      endpoint: '/premium-analytics',
      price: '2.50',
      currency: 'USDC',
      description: 'Advanced Portfolio Analytics'
    },
    {
      endpoint: '/bulk-transactions',
      price: '1.00',
      currency: 'USDC',
      description: 'Bulk Transaction Processing'
    },
    {
      endpoint: '/lottery-entry',
      price: '5.00',
      currency: 'USDC',
      description: 'Zero Loss Lottery Entry'
    }
  ]);

  console.log('✅ Merchant Services Enabled:');
  console.log('   Merchant ID:', merchantServices.merchantId);
  console.log('   Services:', merchantServices.services.map(s => `${s.description} (${s.price} ${s.currency})`));

  // 6. Simulate processing a payment from QR scan
  console.log('\n📱 Simulating QR Payment Processing...');
  
  // This would normally come from your QR scanner
  const mockQRData = 'x402://pay?data=' + encodeURIComponent(JSON.stringify({
    version: '1.0',
    type: 'x402-payment',
    amount: '1.50',
    currency: 'USDC',
    chainId: 8453,
    recipient: '0x15caD99AfF1A33142563AABe09099118803345AF',
    description: 'Test Payment',
    paymentId: 'demo_payment_123',
    facilitator: 'https://x402.org/facilitator',
    timestamp: Date.now()
  }));

  try {
    // In real implementation, this would make actual blockchain transaction
    console.log('⏳ Processing payment from QR code...');
    console.log('   QR Data:', mockQRData.substring(0, 100) + '...');
    
    // Simulate successful payment (this would fail in real scenario without proper setup)
    console.log('✅ Payment would be processed (demo mode)');
    console.log('   Status: Would execute blockchain transaction');
    console.log('   Network: Base Sepolia');
    console.log('   Amount: 1.50 USDC');
    
  } catch (error: any) {
    console.log('ℹ️ Payment processing simulation:', error.message);
  }

  // 7. Integration examples for your wallet features
  console.log('\n🚀 Integration Examples for Your Wallet Features:');
  console.log('');
  
  console.log('1. Safe P2P Transactions:');
  console.log('   - Add x402 QR generation to "Request Payment" button');
  console.log('   - Users scan QR to pay instead of manual address entry');
  console.log('');
  
  console.log('2. Bulk Transactions:');
  console.log('   - Charge 1 USDC fee via x402 for bulk transaction processing');
  console.log('   - Process bulk after payment confirmation');
  console.log('');
  
  console.log('3. QR Code Payments:');
  console.log('   - Enhanced with x402 for cross-wallet compatibility');
  console.log('   - Works with any x402-compatible wallet');
  console.log('');
  
  console.log('4. Zero Loss Lottery:');
  console.log('   - 5 USDC entry fee via x402 payment');
  console.log('   - Automatic entry after payment verification');
  console.log('');
  
  console.log('5. Token Swaps:');
  console.log('   - Premium swap features for 0.5 USDC via x402');
  console.log('   - Access to 1inch advanced routing after payment');
  console.log('');
  
  console.log('6. ENS Username:');
  console.log('   - Custom username registration fee via x402');
  console.log('   - Instant username claiming after payment');

  console.log('\n' + '='.repeat(50));
  console.log('✅ X402 Wallet Integration Demo Complete!');
  console.log('');
  console.log('🔧 Next Steps:');
  console.log('1. Copy X402WalletIntegration.ts to your wallet project');
  console.log('2. Install dependencies: npm install qrcode @types/qrcode');
  console.log('3. Integrate QR generation into your "Receive" UI');
  console.log('4. Add QR scanning to your "Send" UI');
  console.log('5. Enable merchant services for premium features');
  console.log('6. Test on Base Sepolia testnet');
  console.log('');
  console.log('💡 Your wallet now supports:');
  console.log('   ✅ Cross-wallet payments via QR codes');
  console.log('   ✅ Micropayment monetization');
  console.log('   ✅ Instant payment verification');
  console.log('   ✅ Multi-chain payment support');
}

// Run the demo
demonstrateWalletIntegration().catch(console.error);