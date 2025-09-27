/**
 * X402 Payment Component for React Wallet UI
 * 
 * This provides ready-to-use React components for x402 integration
 */

import React, { useState, useEffect } from 'react';
import { X402WalletIntegration, PaymentRequest, PaymentResponse } from './X402WalletIntegration';

interface X402PaymentComponentProps {
  walletIntegration: X402WalletIntegration;
  onPaymentComplete?: (response: PaymentResponse) => void;
  onError?: (error: string) => void;
}

// Payment QR Code Generator Component
export const X402PaymentGenerator: React.FC<{
  integration: X402WalletIntegration;
  amount: string;
  currency: string;
  description?: string;
}> = ({ integration, amount, currency, description }) => {
  const [qrCode, setQrCode] = useState<string>('');
  const [paymentUrl, setPaymentUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const generateQR = async () => {
    setLoading(true);
    try {
      const paymentRequest: PaymentRequest = {
        amount,
        currency: currency as any,
        chainId: 8453, // Base Sepolia
        recipient: '0x15caD99AfF1A33142563AABe09099118803345AF', // Your merchant wallet
        description
      };

      const result = await integration.generatePaymentQR(paymentRequest);
      setQrCode(result.qrCode);
      setPaymentUrl(result.paymentUrl);
    } catch (error: any) {
      console.error('QR generation failed:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (amount && currency) {
      generateQR();
    }
  }, [amount, currency, description]);

  return (
    <div className="x402-payment-generator">
      <h3>Request Payment</h3>
      <div className="payment-details">
        <p><strong>Amount:</strong> {amount} {currency}</p>
        {description && <p><strong>Description:</strong> {description}</p>}
      </div>
      
      {loading ? (
        <div className="loading">Generating QR code...</div>
      ) : (
        <div className="qr-container">
          {qrCode && (
            <>
              <img src={qrCode} alt="Payment QR Code" className="qr-image" />
              <div className="payment-url">
                <small>{paymentUrl}</small>
              </div>
              <button 
                onClick={() => navigator.clipboard.writeText(paymentUrl)}
                className="copy-button"
              >
                Copy Payment Link
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

// QR Scanner Component for making payments
export const X402QRScanner: React.FC<{
  integration: X402WalletIntegration;
  privateKey: `0x${string}`;
  onPaymentComplete: (response: PaymentResponse) => void;
}> = ({ integration, privateKey, onPaymentComplete }) => {
  const [scanning, setScanning] = useState(false);
  const [processing, setProcessing] = useState(false);

  const processQRData = async (qrData: string) => {
    setProcessing(true);
    try {
      const response = await integration.processPaymentFromQR(qrData, privateKey);
      onPaymentComplete(response);
    } catch (error: any) {
      console.error('Payment processing failed:', error);
      onPaymentComplete({
        success: false,
        paymentId: '',
        timestamp: Date.now(),
        error: error.message
      });
    }
    setProcessing(false);
  };

  // Simulate QR scan (you'd integrate with actual camera/QR scanner)
  const handleQRScan = () => {
    setScanning(true);
    // In real implementation, you'd use camera to scan QR
    // For demo, we'll use a sample QR data
    setTimeout(() => {
      const sampleQRData = 'x402://pay?data=%7B%22version%22%3A%221.0%22%2C%22type%22%3A%22x402-payment%22%7D';
      processQRData(sampleQRData);
      setScanning(false);
    }, 2000);
  };

  return (
    <div className="x402-qr-scanner">
      <h3>Scan to Pay</h3>
      
      {!scanning && !processing && (
        <button onClick={handleQRScan} className="scan-button">
          📱 Scan QR Code
        </button>
      )}
      
      {scanning && (
        <div className="scanning-indicator">
          <div className="camera-placeholder">
            📷 Camera scanning...
          </div>
        </div>
      )}
      
      {processing && (
        <div className="processing">
          ⏳ Processing payment...
        </div>
      )}
    </div>
  );
};

// Payment History Component
export const X402PaymentHistory: React.FC<{
  integration: X402WalletIntegration;
  address: `0x${string}`;
}> = ({ integration, address }) => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const result = await integration.getX402Transactions(address);
        setTransactions(result.transactions);
      } catch (error) {
        console.error('Failed to load transactions:', error);
      }
      setLoading(false);
    };

    loadTransactions();
  }, [address]);

  return (
    <div className="x402-payment-history">
      <h3>X402 Payment History</h3>
      
      {loading ? (
        <div className="loading">Loading transactions...</div>
      ) : (
        <div className="transaction-list">
          {transactions.length === 0 ? (
            <p>No x402 transactions found</p>
          ) : (
            transactions.map((tx, index) => (
              <div key={index} className="transaction-item">
                <div className="tx-hash">{tx.hash}</div>
                <div className="tx-amount">{tx.amount} {tx.currency}</div>
                <div className="tx-date">{new Date(tx.timestamp).toLocaleDateString()}</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

// Main X402 Wallet Integration Component
export const X402WalletInterface: React.FC<X402PaymentComponentProps> = ({
  walletIntegration,
  onPaymentComplete,
  onError
}) => {
  const [activeTab, setActiveTab] = useState<'send' | 'receive' | 'history'>('receive');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USDC');
  const [description, setDescription] = useState('');

  const handlePaymentComplete = (response: PaymentResponse) => {
    if (onPaymentComplete) {
      onPaymentComplete(response);
    }
    
    if (!response.success && onError) {
      onError(response.error || 'Payment failed');
    }
  };

  return (
    <div className="x402-wallet-interface">
      <div className="tab-navigation">
        <button 
          className={activeTab === 'receive' ? 'active' : ''}
          onClick={() => setActiveTab('receive')}
        >
          Receive Payment
        </button>
        <button 
          className={activeTab === 'send' ? 'active' : ''}
          onClick={() => setActiveTab('send')}
        >
          Send Payment
        </button>
        <button 
          className={activeTab === 'history' ? 'active' : ''}
          onClick={() => setActiveTab('history')}
        >
          History
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'receive' && (
          <div className="receive-payment">
            <div className="payment-form">
              <input
                type="number"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                <option value="USDC">USDC</option>
                <option value="USDT">USDT</option>
                <option value="ETH">ETH</option>
              </select>
              <input
                type="text"
                placeholder="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            
            {amount && (
              <X402PaymentGenerator
                integration={walletIntegration}
                amount={amount}
                currency={currency}
                description={description}
              />
            )}
          </div>
        )}

        {activeTab === 'send' && (
          <X402QRScanner
            integration={walletIntegration}
            privateKey="0x418f9b48306219e1369d178ec7c28a6207b81c20f0b788231fb899b876a4fc7a" // Get from wallet state
            onPaymentComplete={handlePaymentComplete}
          />
        )}

        {activeTab === 'history' && (
          <X402PaymentHistory
            integration={walletIntegration}
            address="0x15caD99AfF1A33142563AABe09099118803345AF" // Get from wallet state
          />
        )}
      </div>
    </div>
  );
};