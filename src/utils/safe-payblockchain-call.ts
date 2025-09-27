import { 
  writeContract, 
  readContract, 
  waitForTransactionReceipt 
} from 'wagmi/actions';
import { parseEther, formatEther, decodeEventLog } from 'viem';
import contractAddresses from './contract-address/safePay-address.json';

// We'll need to pass config from components
let wagmiConfig: any = null;

export const setWagmiConfig = (config: any) => {
  wagmiConfig = config;
};

// Function to get contract address based on chainId
const getContractAddress = (chainId: number): `0x${string}` => {
  const deployment = contractAddresses.find(d => d.chainId === chainId.toString());
  if (!deployment) {
    throw new Error(`No contract address found for chain ID: ${chainId}`);
  }
  return deployment.contractAddress as `0x${string}`;
};
const SafePayContractABI = [
  {
    inputs: [],
    name: "ReentrancyGuardReentrantCall",
    type: "error",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "bytes32",
        name: "transactionId",
        type: "bytes32",
      },
      {
        indexed: true,
        internalType: "address",
        name: "recipient_address",
        type: "address",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "amount",
        type: "uint256",
      },
    ],
    name: "TransactionClaimed",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "bytes32",
        name: "transactionId",
        type: "bytes32",
      },
      {
        indexed: true,
        internalType: "address",
        name: "sender_address",
        type: "address",
      },
      {
        indexed: true,
        internalType: "address",
        name: "recipient_address",
        type: "address",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "amount",
        type: "uint256",
      },
      {
        indexed: false,
        internalType: "string",
        name: "note",
        type: "string",
      },
    ],
    name: "TransactionInitiated",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "bytes32",
        name: "transactionId",
        type: "bytes32",
      },
      {
        indexed: true,
        internalType: "address",
        name: "sender_address",
        type: "address",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "amount",
        type: "uint256",
      },
    ],
    name: "TransactionRefunded",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "userAddress",
        type: "address",
      },
      {
        indexed: false,
        internalType: "string",
        name: "userId",
        type: "string",
      },
    ],
    name: "UserRegistered",
    type: "event",
  },
  {
    inputs: [
      {
        internalType: "bytes32",
        name: "_transactionId",
        type: "bytes32",
      },
    ],
    name: "claimTransactionById",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_sender_address",
        type: "address",
      },
    ],
    name: "getPendingTransactions",
    outputs: [
      {
        internalType: "bytes32[]",
        name: "",
        type: "bytes32[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "bytes32",
        name: "_transactionId",
        type: "bytes32",
      },
    ],
    name: "getTransactionDetails",
    outputs: [
      {
        internalType: "bytes32",
        name: "transactionId",
        type: "bytes32",
      },
      {
        internalType: "address",
        name: "sender_address",
        type: "address",
      },
      {
        internalType: "address",
        name: "recipient_address",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "amount",
        type: "uint256",
      },
      {
        internalType: "uint256",
        name: "timestamp",
        type: "uint256",
      },
      {
        internalType: "enum SafePay.TransactionStatus",
        name: "status",
        type: "uint8",
      },
      {
        internalType: "string",
        name: "note",
        type: "string",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_userAddress",
        type: "address",
      },
    ],
    name: "getUserByAddress",
    outputs: [
      {
        internalType: "string",
        name: "",
        type: "string",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "_userId",
        type: "string",
      },
    ],
    name: "getUserByUserId",
    outputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_userAddress",
        type: "address",
      },
    ],
    name: "getUserProfile",
    outputs: [
      {
        internalType: "string",
        name: "userId",
        type: "string",
      },
      {
        internalType: "bytes32[]",
        name: "transactionIds",
        type: "bytes32[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_userAddress",
        type: "address",
      },
    ],
    name: "getUserTransactions",
    outputs: [
      {
        components: [
          {
            internalType: "address",
            name: "sender_address",
            type: "address",
          },
          {
            internalType: "address",
            name: "recipient_address",
            type: "address",
          },
          {
            internalType: "uint256",
            name: "amount",
            type: "uint256",
          },
          {
            internalType: "uint256",
            name: "timestamp",
            type: "uint256",
          },
          {
            internalType: "enum SafePay.TransactionStatus",
            name: "status",
            type: "uint8",
          },
          {
            internalType: "string",
            name: "note",
            type: "string",
          },
        ],
        internalType: "struct SafePay.Transaction[]",
        name: "",
        type: "tuple[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "",
        type: "uint256",
      },
    ],
    name: "pendingTransactionsBySender_address",
    outputs: [
      {
        internalType: "bytes32",
        name: "",
        type: "bytes32",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "bytes32",
        name: "_transactionId",
        type: "bytes32",
      },
    ],
    name: "refundTransaction",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "_userId",
        type: "string",
      },
    ],
    name: "registerUserId",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "_userId",
        type: "string",
      },
      {
        internalType: "string",
        name: "_note",
        type: "string",
      },
    ],
    name: "sendToUserId",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_recipient_address",
        type: "address",
      },
      {
        internalType: "string",
        name: "_note",
        type: "string",
      },
    ],
    name: "sendToWalletAddress",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "bytes32",
        name: "",
        type: "bytes32",
      },
    ],
    name: "transactions",
    outputs: [
      {
        internalType: "address",
        name: "sender_address",
        type: "address",
      },
      {
        internalType: "address",
        name: "recipient_address",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "amount",
        type: "uint256",
      },
      {
        internalType: "uint256",
        name: "timestamp",
        type: "uint256",
      },
      {
        internalType: "enum SafePay.TransactionStatus",
        name: "status",
        type: "uint8",
      },
      {
        internalType: "string",
        name: "note",
        type: "string",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "",
        type: "string",
      },
    ],
    name: "usernameToWalletAddress",
    outputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    name: "users",
    outputs: [
      {
        internalType: "string",
        name: "userId",
        type: "string",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
];

// Types for all events and returns
interface TransactionEvent {
  type: "TransactionInitiated" | "TransactionClaimed" | "TransactionRefunded";
  transactionId: string;
  sender_address?: string;
  recipient_address?: string;
  amount: string;
  note?: string;
  event?: any;
}

interface UserProfile {
  userId: string;
  transactionIds: string[];
}

// Contract configuration
// Helper to get the current contract config
const getContractConfig = () => {
  if (!wagmiConfig) throw new Error('Wagmi config not set');
  const chainId = wagmiConfig.state.chainId;
  return {
    address: getContractAddress(chainId),
    abi: SafePayContractABI,
  };
};

// User Registration and Management
export const registerUserId = async (userId: string) => {
  if (!wagmiConfig) throw new Error('Wagmi config not set');
  const hash = await writeContract(wagmiConfig, {
    ...getContractConfig(),
    functionName: 'registerUserId',
    args: [userId],
  });
  await waitForTransactionReceipt(wagmiConfig, { hash });
};

export const getUserByUserId = async (userId: string) => {
  if (!wagmiConfig) throw new Error('Wagmi config not set');
  return await readContract(wagmiConfig, {
    ...getContractConfig(),
    functionName: 'getUserByUserId',
    args: [userId],
  });
};

export const getUserByAddress = async (address: string) => {
  if (!wagmiConfig) throw new Error('Wagmi config not set');
  return await readContract(wagmiConfig, {
    ...getContractConfig(),
    functionName: 'getUserByAddress',
    args: [address as `0x${string}`],
  });
};

export const getUserProfile = async (
  userAddress: string
): Promise<UserProfile> => {
  if (!wagmiConfig) throw new Error('Wagmi config not set');
  
  try {
    console.log('🔍 Getting user profile for address:', userAddress);
    
    const result = await readContract(wagmiConfig, {
      ...getContractConfig(),
      functionName: 'getUserProfile',
      args: [userAddress as `0x${string}`],
    }) as any;
    
    console.log('📋 Raw user profile result:', result);
    console.log('🔍 Is array:', Array.isArray(result), 'Length:', result?.length);
    
    // The contract returns an array: [userId, transactionIds]
    if (!result || !Array.isArray(result) || result.length < 2) {
      console.log('❌ Invalid user profile format, returning empty profile');
      return {
        userId: '',
        transactionIds: [],
      };
    }
    
    const [userId, transactionIds] = result;
    
    console.log('📊 Parsed user profile - userId:', userId, 'transactionIds:', transactionIds);
    
    return {
      userId: userId || '',
      transactionIds: transactionIds || [],
    };
  } catch (error) {
    console.error('❌ Error getting user profile:', error);
    // Return empty profile if user doesn't exist
    return {
      userId: '',
      transactionIds: [],
    };
  }
};

// Basic Transaction Functions
export const sendToWalletAddress = async (
  recipient_address: string,
  amount: string,
  note: string
): Promise<string> => {
  if (!wagmiConfig) throw new Error('Wagmi config not set');
  const hash = await writeContract(wagmiConfig, {
    ...getContractConfig(),
    functionName: 'sendToWalletAddress',
    args: [recipient_address as `0x${string}`, note],
    value: parseEther(amount),
  });
  
  const receipt = await waitForTransactionReceipt(wagmiConfig, { hash });
  
  // Find the TransactionInitiated event to get the transactionId
  for (const log of receipt.logs) {
    try {
      const decodedLog = decodeEventLog({
        abi: SafePayContractABI,
        data: log.data,
        topics: log.topics,
      });
      if (decodedLog.eventName === 'TransactionInitiated' && decodedLog.args) {
        return (decodedLog.args as any).transactionId as string;
      }
    } catch (e) {
      // Skip logs that can't be decoded
      continue;
    }
  }

  throw new Error("Transaction ID not found in transaction receipt");
};

export const sendToUserId = async (
  userId: string,
  amount: string,
  note: string
): Promise<string> => {
  if (!wagmiConfig) throw new Error('Wagmi config not set');
  const hash = await writeContract(wagmiConfig, {
    ...getContractConfig(),
    functionName: 'sendToUserId',
    args: [userId, note],
    value: parseEther(amount),
  });
  
  const receipt = await waitForTransactionReceipt(wagmiConfig, { hash });
  
  // Find the TransactionInitiated event to get the transactionId
  for (const log of receipt.logs) {
    try {
      const decodedLog = decodeEventLog({
        abi: SafePayContractABI,
        data: log.data,
        topics: log.topics,
      });
      if (decodedLog.eventName === 'TransactionInitiated' && decodedLog.args) {
        return (decodedLog.args as any).transactionId as string;
      }
    } catch (e) {
      // Skip logs that can't be decoded
      continue;
    }
  }

  throw new Error("Transaction ID not found in transaction receipt");
};

export const claimTransactionById = async (transactionId: string) => {
  if (!wagmiConfig) throw new Error('Wagmi config not set');
  const hash = await writeContract(wagmiConfig, {
    ...getContractConfig(),
    functionName: 'claimTransactionById',
    args: [transactionId], // bytes32 value, no casting needed
  });
  await waitForTransactionReceipt(wagmiConfig, { hash });
};

export const refundTransaction = async (transactionId: string) => {
  if (!wagmiConfig) throw new Error('Wagmi config not set');
  const hash = await writeContract(wagmiConfig, {
    ...getContractConfig(),
    functionName: 'refundTransaction',
    args: [transactionId], // bytes32 value, no casting needed
  });
  await waitForTransactionReceipt(wagmiConfig, { hash });
};

// Transaction History Functions
interface RawContractTransaction {
  sender_address: string;
  recipient_address: string;
  amount: bigint;
  timestamp: bigint;
  status: number;
  note: string;
}

export const getUserTransactions = async (
  userAddress: string
): Promise<Transaction[]> => {
  if (!wagmiConfig) throw new Error('Wagmi config not set');
  const transactions = await readContract(wagmiConfig, {
    ...getContractConfig(),
    functionName: 'getUserTransactions',
    args: [userAddress as `0x${string}`],
  }) as RawContractTransaction[];

  return transactions.map((transaction: RawContractTransaction) => ({
    sender_address: transaction.sender_address,
    recipient_address: transaction.recipient_address,
    amount: formatEther(transaction.amount),
    timestamp: Number(transaction.timestamp),
    status: transaction.status,
    note: transaction.note,
  }));
};

export const getTransactionDetails = async (transactionId: string) => {
  if (!wagmiConfig) throw new Error('Wagmi config not set');
  
  try {
    console.log('Getting transaction details for ID:', transactionId);
    
    // Ensure transaction ID is in proper format
    // If it's from user input, it should be a hex string
    // If it's from contract, it's already in bytes32 format
    let formattedTransactionId = transactionId;
    
    // If it doesn't start with 0x, it might already be bytes32
    // If it starts with 0x and is 66 chars (0x + 64 hex chars), it's a proper bytes32 hex string
    if (transactionId.startsWith('0x') && transactionId.length !== 66) {
      throw new Error('Invalid transaction ID format');
    }
    
    const result = await readContract(wagmiConfig, {
      ...getContractConfig(),
      functionName: 'getTransactionDetails',
      args: [formattedTransactionId],
    }) as any;
    
    console.log('Raw transaction data:', result);
    console.log('Is array:', Array.isArray(result), 'Length:', result?.length);
    
    // The contract returns an array of values, not an object:
    // [transactionId, sender_address, recipient_address, amount, timestamp, status, note]
    if (!result || !Array.isArray(result) || result.length < 7) {
      throw new Error('Transaction not found');
    }
    
    const [
      returnedTransactionId,
      sender_address, 
      recipient_address, 
      amount, 
      timestamp, 
      status, 
      note
    ] = result;
    
    // Check if transaction exists (sender_address should not be zero address)
    if (!sender_address || sender_address === '0x0000000000000000000000000000000000000000') {
      throw new Error('Transaction not found');
    }
    
    return {
      transactionId: returnedTransactionId || transactionId,
      sender_address: sender_address || '',
      recipient_address: recipient_address || '',
      amount: amount ? formatEther(amount) : '0',
      timestamp: timestamp ? Number(timestamp) : 0,
      status: status !== undefined ? status : -1,
      note: note || '',
    };
  } catch (error) {
    console.error('Error getting transaction details for ID:', transactionId, 'Error:', error);
    throw new Error('Transaction not found');
  }
};

export const getPendingTransactions = async (sender_address: string) => {
  if (!wagmiConfig) throw new Error('Wagmi config not set');
  
  try {
    const result = await readContract(wagmiConfig, {
      ...getContractConfig(),
      functionName: 'getPendingTransactions',
      args: [sender_address as `0x${string}`],
    });
    
    console.log('Raw pending transactions result:', result);
    console.log('Type of result:', typeof result, 'Is array:', Array.isArray(result));
    
    // Ensure we always return an array
    const transactions = result || [];
    console.log('Pending transaction IDs:', transactions);
    
    return transactions;
  } catch (error) {
    console.error('Error getting pending transactions:', error);
    return [];
  }
};

// Event Listeners - Note: For wagmi, event listening is typically handled by hooks like useWatchContractEvent
// This function is kept for compatibility but consider using wagmi's event hooks in components
export const listenForAllEvents = (
  callback: (event: TransactionEvent) => void
) => {
  // With wagmi, event listening is typically handled in components using useWatchContractEvent
  // This is a placeholder - implement using wagmi's event watching hooks in components
  console.log('Event listening should be implemented using wagmi hooks in components');
  
  return () => {
    console.log('Event listeners cleanup');
  };
};

// Helper Functions
export const formatAmount = (amount: bigint): string => {
  return formatEther(amount);
};

export const parseAmount = (amount: string): bigint => {
  return parseEther(amount);
};

export const formatTimestamp = (timestamp: bigint): Date => {
  return new Date(Number(timestamp) * 1000);
};

export interface Transaction {
  transactionId?: string;
  sender_address: string;
  recipient_address: string;
  amount: string;
  timestamp: number;
  status: number;
  note: string;
}
