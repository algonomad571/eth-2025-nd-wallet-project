/**
 * X402 Integration Examples for Different Wallet Architectures
 * 
 * This file shows how to integrate x402 into common wallet patterns
 */

// =============================================================================
// 1. REACT NATIVE WALLET INTEGRATION
// =============================================================================

export class ReactNativeWalletIntegration {
  /**
   * For React Native wallets (mobile apps)
   */
  
  // Add to your main wallet component
  static addToReceiveScreen() {
    return `
// In your ReceiveScreen.tsx
import { X402WalletIntegration } from './x402/X402WalletIntegration';

const ReceiveScreen = () => {
  const [qrCode, setQrCode] = useState('');
  const [amount, setAmount] = useState('');
  
  const generateX402QR = async () => {
    const x402 = new X402WalletIntegration(config);
    const result = await x402.generatePaymentQR({
      amount,
      currency: 'USDC',
      chainId: 8453,
      recipient: userWallet.address,
      description: 'Payment Request'
    });
    
    setQrCode(result.qrCode);
    // Show QR in your UI
  };
  
  return (
    <View>
      <TextInput value={amount} onChangeText={setAmount} placeholder="Amount" />
      <Button title="Generate X402 QR" onPress={generateX402QR} />
      {qrCode && <Image source={{uri: qrCode}} style={{width: 200, height: 200}} />}
    </View>
  );
};`;
  }

  static addToScanScreen() {
    return `
// In your ScanScreen.tsx
import { RNCamera } from 'react-native-camera';

const ScanScreen = () => {
  const processX402QR = async (qrData: string) => {
    if (qrData.startsWith('x402://')) {
      const x402 = new X402WalletIntegration(config);
      const result = await x402.processPaymentFromQR(qrData, userPrivateKey);
      
      if (result.success) {
        showAlert('Payment Sent!', \`TX: \${result.transactionHash}\`);
      } else {
        showAlert('Payment Failed', result.error);
      }
    }
  };
  
  return (
    <RNCamera onBarCodeRead={(data) => processX402QR(data.data)} />
  );
};`;
  }
}

// =============================================================================
// 2. WEB WALLET INTEGRATION (React/Next.js)
// =============================================================================

export class WebWalletIntegration {
  /**
   * For web-based wallets
   */
  
  static addToWalletProvider() {
    return `
// In your WalletProvider.tsx
import { createContext, useContext } from 'react';
import { X402WalletIntegration } from './x402/X402WalletIntegration';

interface WalletContextType {
  x402: X402WalletIntegration;
  generatePaymentQR: (amount: string, currency: string) => Promise<string>;
  processPayment: (qrData: string) => Promise<boolean>;
}

const WalletContext = createContext<WalletContextType | null>(null);

export const WalletProvider = ({ children }) => {
  const x402 = new X402WalletIntegration({
    facilitatorUrl: 'https://x402.org/facilitator',
    merchantWallet: process.env.NEXT_PUBLIC_MERCHANT_WALLET,
    supportedChains: [...],
  });

  const generatePaymentQR = async (amount: string, currency: string) => {
    const result = await x402.generatePaymentQR({
      amount, currency, chainId: 8453,
      recipient: userWallet.address,
      description: 'Payment Request'
    });
    return result.qrCode;
  };

  return (
    <WalletContext.Provider value={{ x402, generatePaymentQR, processPayment }}>
      {children}
    </WalletContext.Provider>
  );
};`;
  }

  static addToPaymentComponent() {
    return `
// PaymentComponent.tsx
const PaymentComponent = () => {
  const { generatePaymentQR } = useWallet();
  const [qrCode, setQrCode] = useState('');

  const handleGenerateQR = async () => {
    const qr = await generatePaymentQR('10.00', 'USDC');
    setQrCode(qr);
  };

  return (
    <div className="payment-component">
      <button onClick={handleGenerateQR}>Generate Payment QR</button>
      {qrCode && <img src={qrCode} alt="Payment QR" />}
    </div>
  );
};`;
  }
}

// =============================================================================
// 3. CHROME EXTENSION WALLET INTEGRATION
// =============================================================================

export class ExtensionWalletIntegration {
  /**
   * For browser extension wallets (like MetaMask)
   */
  
  static addToContentScript() {
    return `
// content-script.js - Inject x402 payment detection
window.addEventListener('x402-payment-request', async (event) => {
  const { amount, currency, recipient } = event.detail;
  
  // Send to extension popup
  chrome.runtime.sendMessage({
    type: 'X402_PAYMENT_REQUEST',
    data: { amount, currency, recipient }
  });
});

// Listen for x402 payment links on web pages
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="x402://"]');
  if (link) {
    event.preventDefault();
    chrome.runtime.sendMessage({
      type: 'X402_PAYMENT_LINK',
      data: { href: link.href }
    });
  }
});`;
  }

  static addToPopup() {
    return `
// popup.tsx - Extension popup with x402 support
const ExtensionPopup = () => {
  useEffect(() => {
    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === 'X402_PAYMENT_REQUEST') {
        showPaymentDialog(message.data);
      }
    });
  }, []);

  const showPaymentDialog = (paymentData) => {
    setShowPayment(true);
    setPaymentAmount(paymentData.amount);
    setCurrency(paymentData.currency);
  };

  const processX402Payment = async () => {
    const x402 = new X402WalletIntegration(config);
    const result = await x402.processPaymentFromQR(paymentUrl, userPrivateKey);
    
    if (result.success) {
      showNotification('Payment sent successfully!');
    }
  };

  return (
    <div className="extension-popup">
      {showPayment && (
        <div className="payment-dialog">
          <h3>X402 Payment Request</h3>
          <p>Amount: {paymentAmount} {currency}</p>
          <button onClick={processX402Payment}>Confirm Payment</button>
        </div>
      )}
    </div>
  );
};`;
  }
}

// =============================================================================
// 4. DESKTOP WALLET INTEGRATION (Electron)
// =============================================================================

export class DesktopWalletIntegration {
  /**
   * For desktop wallets (Electron apps)
   */
  
  static addToMainProcess() {
    return `
// main.js - Electron main process
const { ipcMain } = require('electron');
const { X402WalletIntegration } = require('./x402/X402WalletIntegration');

// Handle x402 operations in main process
ipcMain.handle('x402-generate-qr', async (event, paymentData) => {
  const x402 = new X402WalletIntegration(config);
  const result = await x402.generatePaymentQR(paymentData);
  return result;
});

ipcMain.handle('x402-process-payment', async (event, qrData, privateKey) => {
  const x402 = new X402WalletIntegration(config);
  const result = await x402.processPaymentFromQR(qrData, privateKey);
  return result;
});

// Register x402:// protocol handler
app.setAsDefaultProtocolClient('x402');

app.on('open-url', (event, url) => {
  if (url.startsWith('x402://')) {
    // Send to renderer process
    mainWindow.webContents.send('x402-url-opened', url);
  }
});`;
  }

  static addToRenderer() {
    return `
// renderer.js - Electron renderer process
const { ipcRenderer } = require('electron');

// Listen for x402 URLs
ipcRenderer.on('x402-url-opened', (event, url) => {
  processX402URL(url);
});

const generatePaymentQR = async (amount, currency) => {
  const result = await ipcRenderer.invoke('x402-generate-qr', {
    amount, currency, chainId: 8453,
    recipient: userWallet.address,
    description: 'Payment Request'
  });
  
  displayQRCode(result.qrCode);
  return result.paymentUrl;
};

const processX402URL = async (url) => {
  const result = await ipcRenderer.invoke('x402-process-payment', url, userPrivateKey);
  
  if (result.success) {
    showNotification('Payment processed successfully!');
  } else {
    showError(result.error);
  }
};`;
  }
}

// =============================================================================
// 5. BACKEND API INTEGRATION
// =============================================================================

export class BackendAPIIntegration {
  /**
   * For wallet backend services
   */
  
  static addToExpressServer() {
    return `
// server.js - Express backend with x402 support
const express = require('express');
const { X402WalletIntegration } = require('./x402/X402WalletIntegration');

const app = express();
const x402 = new X402WalletIntegration(config);

// Middleware for premium features
const requireX402Payment = (price, currency = 'USDC') => {
  return async (req, res, next) => {
    const paymentHeader = req.headers['x-payment'];
    
    if (!paymentHeader) {
      return res.status(402).json({
        error: 'Payment Required',
        x402: {
          scheme: 'evm',
          network: 'base-sepolia',
          asset: currency,
          amount: (parseFloat(price) * 1000000).toString(), // Convert to micro units
          payTo: process.env.MERCHANT_WALLET,
          facilitator: 'https://x402.org/facilitator'
        }
      });
    }
    
    const paymentValid = await x402.handleIncomingPayment(JSON.parse(paymentHeader));
    if (paymentValid) {
      next();
    } else {
      res.status(402).json({ error: 'Invalid payment' });
    }
  };
};

// Apply x402 payment to premium endpoints
app.get('/api/premium-analytics', requireX402Payment('2.50'), (req, res) => {
  res.json({ analytics: 'Premium portfolio data...' });
});

app.get('/api/bulk-transactions', requireX402Payment('1.00'), (req, res) => {
  res.json({ status: 'Bulk transaction processing enabled' });
});`;
  }

  static addToNextJSAPI() {
    return `
// pages/api/premium/[feature].js - Next.js API with x402
import { X402WalletIntegration } from '../../../x402/X402WalletIntegration';

const x402 = new X402WalletIntegration(config);

export default async function handler(req, res) {
  const { feature } = req.query;
  const paymentHeader = req.headers['x-payment'];
  
  if (!paymentHeader) {
    return res.status(402).json({
      error: 'Payment Required',
      x402: {
        scheme: 'evm',
        network: 'base-sepolia',
        asset: 'USDC',
        amount: getFeaturePrice(feature),
        payTo: process.env.MERCHANT_WALLET
      }
    });
  }
  
  const paymentValid = await x402.handleIncomingPayment(JSON.parse(paymentHeader));
  if (!paymentValid) {
    return res.status(402).json({ error: 'Invalid payment' });
  }
  
  // Process premium feature request
  const result = await processPremiumFeature(feature, req.body);
  res.json(result);
}`;
  }
}

// =============================================================================
// 6. INTEGRATION WITH YOUR SPECIFIC WALLET FEATURES
// =============================================================================

export class SpecificFeatureIntegration {
  /**
   * Integration examples for your listed wallet features
   */
  
  static safeP2PTransaction() {
    return `
// Enhanced P2P with x402 QR codes
class SafeP2PWithX402 {
  static async initiateP2PPayment(recipient: string, amount: string, currency: string) {
    const x402 = new X402WalletIntegration(config);
    
    // Generate payment request QR
    const paymentQR = await x402.generatePaymentQR({
      amount,
      currency: currency as any,
      chainId: 8453,
      recipient: recipient as \`0x\${string}\`,
      description: 'Safe P2P Transfer',
      metadata: { type: 'p2p', safe: true }
    });
    
    // Share QR with recipient or embed in chat
    return {
      qrCode: paymentQR.qrCode,
      paymentUrl: paymentQR.paymentUrl,
      shareMessage: \`Pay me \${amount} \${currency}: \${paymentQR.paymentUrl}\`
    };
  }
  
  static async processP2PPayment(qrData: string, payerPrivateKey: string) {
    const x402 = new X402WalletIntegration(config);
    const result = await x402.processPaymentFromQR(qrData, payerPrivateKey as \`0x\${string}\`);
    
    if (result.success) {
      // Update P2P transaction history
      await updateP2PHistory({
        transactionHash: result.transactionHash,
        paymentId: result.paymentId,
        timestamp: result.timestamp
      });
    }
    
    return result;
  }
}`;
  }

  static bulkTransactionFee() {
    return `
// Bulk transaction with x402 fees
class BulkTransactionWithX402 {
  static async processBulkTransactions(transactions: any[]) {
    const feeAmount = this.calculateBulkFee(transactions.length);
    const x402 = new X402WalletIntegration(config);
    
    // Generate fee payment QR
    const feePayment = await x402.generatePaymentQR({
      amount: feeAmount.toString(),
      currency: 'USDC',
      chainId: 8453,
      recipient: process.env.MERCHANT_WALLET as \`0x\${string}\`,
      description: \`Bulk transaction fee (\${transactions.length} txs)\`,
      metadata: { 
        type: 'bulk-fee', 
        transactionCount: transactions.length,
        estimatedGas: this.estimateGasForBulk(transactions)
      }
    });
    
    return {
      feeQR: feePayment.qrCode,
      feeAmount,
      message: \`Pay \${feeAmount} USDC to process \${transactions.length} transactions\`
    };
  }
  
  private static calculateBulkFee(txCount: number): number {
    return Math.max(1.0, txCount * 0.1); // Min 1 USDC, 0.1 per tx
  }
}`;
  }

  static zeroLossLottery() {
    return `
// Zero Loss Lottery with x402 entry fees
class ZeroLossLotteryWithX402 {
  static async enterLottery(userAddress: string) {
    const entryFee = '5.00'; // 5 USDC entry
    const x402 = new X402WalletIntegration(config);
    
    const entryPayment = await x402.generatePaymentQR({
      amount: entryFee,
      currency: 'USDC',
      chainId: 8453,
      recipient: process.env.LOTTERY_CONTRACT as \`0x\${string}\`,
      description: 'Zero Loss Lottery Entry',
      metadata: {
        type: 'lottery-entry',
        participant: userAddress,
        round: await this.getCurrentLotteryRound(),
        timestamp: Date.now()
      }
    });
    
    return {
      entryQR: entryPayment.qrCode,
      entryFee,
      lotteryRound: await this.getCurrentLotteryRound(),
      prizePool: await this.getPrizePool()
    };
  }
  
  static async processLotteryEntry(qrData: string, participantKey: string) {
    const x402 = new X402WalletIntegration(config);
    const result = await x402.processPaymentFromQR(qrData, participantKey as \`0x\${string}\`);
    
    if (result.success) {
      // Register participant in lottery smart contract
      await this.registerParticipant(result.transactionHash);
      
      // Use Pyth network for random number when drawing
      const pythRandomness = await this.getPythRandomness();
      await this.scheduleDrawing(pythRandomness);
    }
    
    return result;
  }
}`;
  }

  static tokenSwapWithX402() {
    return `
// Token swap with x402 premium fees
class TokenSwapWithX402 {
  static async premiumSwap(fromToken: string, toToken: string, amount: string) {
    const premiumFee = '0.50'; // 0.5 USDC for 1inch premium routing
    const x402 = new X402WalletIntegration(config);
    
    const swapPayment = await x402.generatePaymentQR({
      amount: premiumFee,
      currency: 'USDC',
      chainId: 8453,
      recipient: process.env.SWAP_SERVICE_WALLET as \`0x\${string}\`,
      description: '1inch Premium Swap Access',
      metadata: {
        type: 'premium-swap',
        fromToken,
        toToken,
        amount,
        features: ['MEV protection', 'Best price routing', 'Gas optimization']
      }
    });
    
    return {
      feeQR: swapPayment.qrCode,
      premiumFeatures: ['MEV Protection', 'Optimal Routing', 'Gas Savings'],
      estimatedSavings: await this.estimatePremiumSavings(fromToken, toToken, amount)
    };
  }
  
  static async executeSwapAfterPayment(paymentTx: string, swapParams: any) {
    // Verify x402 payment first
    const paymentVerified = await this.verifySwapPayment(paymentTx);
    
    if (paymentVerified) {
      // Execute swap with 1inch premium features
      const swapResult = await this.execute1inchPremiumSwap(swapParams);
      return swapResult;
    }
    
    throw new Error('Payment verification failed');
  }
}`;
  }

  static ensUsernameWithX402() {
    return `
// Custom ENS username with x402 registration fees
class ENSUsernameWithX402 {
  static async registerCustomUsername(username: string, userAddress: string) {
    const registrationFee = '10.00'; // 10 USDC for custom username
    const x402 = new X402WalletIntegration(config);
    
    // Check username availability first
    const available = await this.checkUsernameAvailability(username);
    if (!available) {
      throw new Error('Username not available');
    }
    
    const registrationPayment = await x402.generatePaymentQR({
      amount: registrationFee,
      currency: 'USDC',
      chainId: 8453,
      recipient: process.env.ENS_SERVICE_WALLET as \`0x\${string}\`,
      description: \`Custom username: @\${username}\`,
      metadata: {
        type: 'ens-registration',
        username,
        userAddress,
        validityPeriod: '1 year'
      }
    });
    
    return {
      registrationQR: registrationPayment.qrCode,
      username,
      fee: registrationFee,
      benefits: [
        'Custom @username for transactions',
        'Easy payments via username',
        'No need to share long addresses',
        '1 year validity'
      ]
    };
  }
  
  static async processUsernameRegistration(qrData: string, userKey: string) {
    const x402 = new X402WalletIntegration(config);
    const result = await x402.processPaymentFromQR(qrData, userKey as \`0x\${string}\`);
    
    if (result.success) {
      // Deploy username to custom ENS contract
      const ensRegistration = await this.deployUsernameToENS(result);
      
      // Update username directory
      await this.updateUsernameDirectory(ensRegistration);
      
      return {
        ...result,
        usernameActive: true,
        ensAddress: ensRegistration.contractAddress
      };
    }
    
    return result;
  }
}`;
  }
}

// Export all integration examples
export {
  ReactNativeWalletIntegration,
  WebWalletIntegration, 
  ExtensionWalletIntegration,
  DesktopWalletIntegration,
  BackendAPIIntegration,
  SpecificFeatureIntegration
};