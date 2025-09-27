import axios from 'axios';
import { createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { baseSepolia } from 'viem/chains';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Manual x402 Client Demo
 * This demonstrates the x402 payment flow manually
 */

const baseUrl = process.env.PAID_API_URL || 'http://127.0.0.1:4021';

// Create wallet client with better error handling
let account: any;
try {
  const privateKey = process.env.AGENT_PRIVATE_KEY;
  console.log('🔑 Private key from env:', privateKey ? 'Found' : 'Not found');
  
  if (!privateKey) {
    throw new Error('AGENT_PRIVATE_KEY not found in .env file');
  }
  
  // Ensure private key has proper format
  const formattedKey = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;
  console.log(`🔑 Formatted key length: ${formattedKey.length}`);
  
  if (formattedKey.length !== 66) {
    throw new Error(`Invalid private key length: ${formattedKey.length}, expected 66 characters (including 0x)`);
  }
  
  account = privateKeyToAccount(formattedKey as `0x${string}`);
  console.log('✅ Wallet account created successfully');
} catch (error) {
  console.error('❌ Error creating wallet account:', error);
  process.exit(1);
}

async function testX402Flow() {
  console.log('🎯 Manual x402 Payment Flow Demo');
  console.log('=' .repeat(50));
  console.log(`🔑 Wallet: ${account.address}`);
  console.log(`🌐 Server: ${baseUrl}`);
  console.log(`🌐 Actual URL: ${baseUrl}`);
  console.log();

  try {
    // Step 1: Test free endpoint
    console.log('1️⃣ Testing free health endpoint...');
    try {
      console.log(`Making request to: ${baseUrl}/health`);
      const healthResponse = await axios.get(`${baseUrl}/health`);
      console.log('✅ Health check successful:', healthResponse.data.status);
    } catch (error: any) {
      console.log('❌ Health check failed:', error.message);
      return;
    }

    console.log('\n' + '-'.repeat(50) + '\n');

    // Step 2: Test paid endpoint without payment (should get 402)
    console.log('2️⃣ Testing /weather endpoint without payment...');
    let paymentChallenge;
    
    try {
      const weatherResponse = await axios.get(`${baseUrl}/weather`);
      console.log('⚠️  Unexpected success (should have been 402):', weatherResponse.data);
      return;
    } catch (error: any) {
      if (error.response?.status === 402) {
        console.log('✅ Got expected 402 Payment Required!');
        paymentChallenge = error.response.data;
        console.log('📋 Payment challenge received:');
        console.log(JSON.stringify(paymentChallenge, null, 2));
      } else {
        console.log('❌ Unexpected error:', error.message);
        return;
      }
    }

    console.log('\n' + '-'.repeat(50) + '\n');

    // Step 3: Create mock payment and retry
    console.log('3️⃣ Creating payment signature and retrying...');
    
    if (!paymentChallenge) {
      console.log('❌ No payment challenge received');
      return;
    }

    const requirement = paymentChallenge.accepts[0];
    
    // Create a mock payment (in production, this would be a real signature)
    const mockPayment = {
      scheme: 'evm',
      network: requirement.network,
      asset: requirement.asset,
      amount: requirement.maxAmountRequired,
      payTo: requirement.payTo,
      from: account.address,
      nonce: requirement.extras?.nonce,
      signature: 'mock_signature_' + Date.now(),
      timestamp: new Date().toISOString()
    };

    console.log('🔐 Generated payment:', JSON.stringify(mockPayment, null, 2));

    // Step 4: Retry with payment
    console.log('\n4️⃣ Retrying request with payment...');
    
    try {
      const paidResponse = await axios.get(`${baseUrl}/weather`, {
        headers: {
          'X-Payment': JSON.stringify(mockPayment)
        }
      });
      
      console.log('🎉 Payment successful!');
      console.log('📦 Weather data received:');
      console.log(JSON.stringify(paidResponse.data, null, 2));
      
    } catch (error: any) {
      console.log('❌ Payment failed:', error.message);
      if (error.response) {
        console.log('Response:', error.response.data);
      }
    }

    console.log('\n' + '='.repeat(50));
    console.log('✅ x402 Manual Flow Demo Complete!');
    console.log('💡 This demonstrates the core x402 payment pattern:');
    console.log('   1. Request → 402 Payment Required');
    console.log('   2. Generate Payment → Retry with X-Payment header');
    console.log('   3. Payment Verified → Access Granted');

  } catch (error) {
    console.error('💥 Demo failed:', error);
  }
}

async function testServerInfo() {
  console.log('\n📋 Getting server information...');
  try {
    const infoResponse = await axios.get(`${baseUrl}/info`);
    console.log(JSON.stringify(infoResponse.data, null, 2));
  } catch (error: any) {
    console.log('❌ Failed to get server info:', error.message);
  }
}

// Main execution
async function main() {
  await testX402Flow();
  await testServerInfo();
}

if (require.main === module) {
  main().catch(console.error);
}

export { testX402Flow };