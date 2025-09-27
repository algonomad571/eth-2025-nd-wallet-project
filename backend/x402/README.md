# x402 Agentic Payment Project

A complete implementation of the x402 Agentic Payment system using Smart Accounts on Polygon Amoy testnet. This project demonstrates autonomous payment capabilities where an AI agent can automatically handle HTTP 402 (Payment Required) responses by generating and submitting ERC-3009 compliant payment signatures.

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- A Smart Account on Polygon Amoy with delegated agent permissions
- USDC test tokens on Polygon Amoy
- An RPC endpoint for Polygon Amoy testnet

### Installation

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Configure environment variables:**
Copy `.env.example` to `.env` and update the values:

```env
# Your agent's private key (must be delegated by your Smart Account)
AGENT_PRIVATE_KEY=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef

# Polygon Amoy RPC URL
AMOY_RPC_URL=https://rpc-amoy.polygon.technology

# Contract addresses on Polygon Amoy
USDC_AMOY_ADDRESS=0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582
FACILITATOR_ADDRESS=0x742d35Cc6634C0532925a3b8D138C69eaE4E8C5a

# Your merchant wallet address
MERCHANT_WALLET=0xYourMerchantWalletAddressOnAmoy

# API configuration
API_PORT=4000
PAID_API_URL=http://localhost:4000/premium-data
```

3. **Build the project:**
```bash
npm run build
```

## 🎯 Usage

### Running the Complete Demo

Start both the seller server and run a client demo:

```bash
npm run dev
```

This will:
1. Start the seller server on port 4000
2. Run the agentic client demo that tests different payment scenarios

### Running Components Separately

**Start the seller server:**
```bash
npm run dev:server
```

**Run the agentic client:**
```bash
npm run dev:client
```

## 🏗️ Project Structure

```
src/
├── agenticClient.ts    # Main agentic payment client logic
├── sellerServer.ts     # Demo seller server with 402 endpoints
├── config.ts          # Configuration and utilities
└── demo.ts            # Demo script showing usage patterns
```

## 🔧 Core Components

### 1. Agentic Client (`agenticClient.ts`)

The heart of the system that:
- Automatically detects HTTP 402 responses
- Generates ERC-3009 signatures using the delegated agent key
- Retries requests with payment headers
- Handles the complete payment flow autonomously

**Key Functions:**
- `generateX402PaymentPayload()` - Creates EIP-712 signed payment data
- `fetchAgenticResource()` - Main function for autonomous payment flow

### 2. Seller Server (`sellerServer.ts`)

A demo Express.js server that:
- Provides both free and paid endpoints
- Issues HTTP 402 challenges with payment requirements
- Validates payment headers (basic validation for demo)
- Serves protected content after successful payment

**Available Endpoints:**
- `GET /health` - Health check (free)
- `GET /free-data` - Free content (no payment required)  
- `GET /premium-data` - Premium content (0.5 USDC)
- `GET /ultra-premium-data` - Ultra premium content (1 USDC)

### 3. Configuration (`config.ts`)

Central configuration management with:
- Environment variable validation
- Network and contract configurations
- Utility functions for USDC amount formatting
- Common payment amounts constants

### 4. Demo Script (`demo.ts`)

Comprehensive demo showing:
- Environment validation
- Sequential testing of different payment scenarios
- Error handling and logging
- Multiple endpoint access patterns

## 🔐 Security Considerations

### Agent Key Management

The agent private key (`AGENT_PRIVATE_KEY`) must be:
1. **Delegated by your Smart Account** - The Smart Account owner must authorize this key on-chain
2. **Securely stored** - Use environment variables or a proper Key Management System
3. **Rotated regularly** - Implement key rotation policies for production use

### Payment Validation

In production, you should:
1. **Use the x402 Facilitator** - Send payment payloads to the facilitator's `/verify` endpoint
2. **Implement replay protection** - Check nonce uniqueness and validity periods
3. **Validate signatures** - Ensure EIP-712 signatures are cryptographically valid
4. **Check balances** - Verify the payer has sufficient balance before accepting

## 🌐 Network Configuration

### Polygon Amoy Testnet

- **Chain ID:** 80002
- **RPC URL:** https://rpc-amoy.polygon.technology
- **Block Explorer:** https://amoy.polygonscan.com/
- **USDC Contract:** 0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582

### Getting Test Tokens

1. Get MATIC from [Polygon Faucet](https://faucet.polygon.technology/)
2. Get USDC test tokens from [Circle Faucet](https://faucet.circle.com/) (if available)
3. Use DEX aggregators to swap MATIC for USDC on testnet

## 📊 Payment Flow

1. **Initial Request:** Agent makes HTTP request to protected endpoint
2. **402 Challenge:** Server responds with HTTP 402 and payment requirements
3. **Payment Generation:** Agent automatically generates ERC-3009 signature
4. **Payment Submission:** Agent retries request with `X-Payment` header
5. **Validation:** Server validates payment (or forwards to facilitator)
6. **Content Delivery:** Server returns protected content upon successful payment

## 🛠️ Development

### Scripts

- `npm run build` - Build TypeScript to JavaScript
- `npm run dev:client` - Run agentic client in development mode
- `npm run dev:server` - Run seller server in development mode
- `npm run dev` - Run both server and client demo concurrently

### Environment Variables

All required environment variables are documented in `.env`. Make sure to:
1. Replace placeholder private keys and addresses with real values
2. Use a secure RPC endpoint for production
3. Set up proper merchant wallet addresses

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with proper TypeScript types
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🔗 Resources

- [x402 Protocol Specification](https://github.com/x402-protocol/x402-protocol)
- [ERC-3009: Transfer With Authorization](https://eips.ethereum.org/EIPS/eip-3009)
- [Polygon Amoy Documentation](https://wiki.polygon.technology/docs/pos/design/bridge/l1-l2-communication/fx-portal/)
- [Smart Account Standards](https://eips.ethereum.org/EIPS/eip-4337)

---

**⚠️ This is a demonstration project for hackathon purposes. For production use, implement proper security measures, error handling, and compliance with relevant regulations.**