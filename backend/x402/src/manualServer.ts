import express from 'express';
import { createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { baseSepolia } from 'viem/chains';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = parseInt(process.env.API_PORT || '3000');

// Create wallet client for payment verification
const merchantWallet = process.env.MERCHANT_WALLET as `0x${string}`;

console.log('🚀 x402 Manual Demo Server Starting...');
console.log(`💰 Merchant Wallet: ${merchantWallet}`);
console.log(`🌐 Network: Base Sepolia testnet`);
console.log(`🚀 Server will run on port: ${PORT}`);

app.use(express.json());

// Manual 402 implementation for /weather endpoint
app.get('/weather', (req, res) => {
  const paymentHeader = req.headers['x-payment'];
  
  if (!paymentHeader) {
    // Return 402 Payment Required with payment instructions
    console.log('💳 Payment required for /weather endpoint');
    
    res.status(402).json({
      error: 'Payment Required',
      message: 'This endpoint requires payment of $0.001 USDC',
      accepts: [{
        asset: 'USDC',
        network: 'base-sepolia',
        payTo: merchantWallet,
        maxAmountRequired: '1000', // 0.001 USDC in micro-units
        extras: {
          nonce: 'weather-nonce-' + Date.now()
        }
      }],
      instructions: {
        step1: 'Generate a payment signature for 0.001 USDC',
        step2: 'Include the payment in X-Payment header',
        step3: 'Retry the request with the payment'
      }
    });
    return;
  }
  
  // If payment header is present, simulate payment verification
  console.log('✅ Payment received for /weather:', paymentHeader);
  
  try {
    const payment = JSON.parse(paymentHeader as string);
    console.log('📋 Payment details:', payment);
    
    // In a real implementation, you'd verify the signature here
    // For demo purposes, we'll accept any payment
    
    res.json({
      success: true,
      data: {
        weather: 'sunny',
        temperature: 70,
        humidity: 45,
        location: 'Demo City'
      },
      payment: {
        verified: true,
        amount: payment.amount || '1000',
        from: payment.from,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    res.status(400).json({
      error: 'Invalid payment format',
      message: 'Payment header must be valid JSON'
    });
  }
});

// Free health endpoint
app.get('/health', (req, res) => {
  console.log('✅ Health check requested');
  res.json({
    status: 'healthy',
    server: 'x402 Manual Demo',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Free info endpoint
app.get('/info', (req, res) => {
  console.log('ℹ️ Server info requested');
  res.json({
    service: 'x402 Manual Demo Server',
    version: '1.0.0',
    network: 'base-sepolia',
    merchant: merchantWallet,
    endpoints: {
      free: ['/health', '/info'],
      paid: ['/weather ($0.001 USDC)']
    },
    payment_flow: {
      step1: 'GET /weather without payment → 402 Response',
      step2: 'Generate payment signature',
      step3: 'GET /weather with X-Payment header → Success'
    }
  });
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('💥 Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server with error handling
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ x402 Manual Demo Server listening at http://127.0.0.1:${PORT}`);
  console.log('\n📋 Test the x402 flow:');
  console.log(`  1. GET http://127.0.0.1:${PORT}/health (free)`);
  console.log(`  2. GET http://127.0.0.1:${PORT}/weather (requires payment)`);
  console.log(`  3. GET http://127.0.0.1:${PORT}/info (server info)`);
  console.log('\n💡 The /weather endpoint will return 402 Payment Required');
  console.log('🔧 Then you can test with payment headers manually');
});

server.on('error', (err: any) => {
  console.error('💥 Server startup error:', err);
  if (err.code === 'EADDRINUSE') {
    console.log(`❌ Port ${PORT} is already in use. Try a different port.`);
  }
});

export default app;