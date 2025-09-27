import React, { useState, useEffect } from "react";
import {
  useAccount,
  usePublicClient,
  useWalletClient,
  useReadContract,
  useReadContracts,
  useWatchContractEvent,
} from "wagmi";
import { formatUnits, parseUnits, getContract } from "viem";
import "../../styles/zero-risk-pot/pot-home.css";
import contractAddresses from "../../utils/contract-address/lottery-address.json";

// Function to get contract addresses based on chainId
const getContractAddresses = (chainId) => {
  const deployment = contractAddresses.find(d => d.chainId === chainId.toString());
  if (!deployment) {
    throw new Error(`No contract deployment found for chain ID: ${chainId}`);
  }
  return {
    coinAddress: deployment.coinAddress,
    lotteryAddress: deployment.lotteryAddress,
    tokenDecimals: deployment.tokenDecimals || 18, // Default to 18 if not specified
    tokenSymbol: deployment.tokenSymbol || 'COIN'
  };
};

// Components
import Navbar from "../../components/zero-risk-pot/Navbar";
import { Header } from "../../components/Header";
import Home from "./Home";
import BuyTickets from "./BuyTickets";
import AdminPanel from "./AdminPanel";
import ClaimFunds from "./ClaimFunds";

// Contract ABIs
import ZeroLossLotteryABI from "../../artifacts/contracts/ZeroLossLottery.sol/ZeroLossLottery.json";
import MockCoinABI from "../../artifacts/contracts/Coin.sol/Coin.json";

// Token decimals are now handled dynamically based on the network
function potHome() {
  // Wagmi hooks
  const { address, isConnected, chain } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  // State variables
  const [isOwner, setIsOwner] = useState(false);
  const [page, setPage] = useState("home");
  const [lotteryData, setLotteryData] = useState({
    totalTickets: 0,
    interestPool: 0,
    drawCompleted: false,
    userTickets: 0,
    coinBalance: 0,
    isWinner: 0,
    hasClaimed: false,
    winner: "",
    secondWinner: "",
  });

  // Contract addresses state
  const [contractAddrs, setContractAddrs] = useState({
    lotteryAddress: null,
    coinAddress: null,
    tokenDecimals: 18,
    tokenSymbol: 'COIN'
  });

  // Update contract addresses when chain changes
  useEffect(() => {
    if (chain?.id) {
      try {
        const addresses = getContractAddresses(chain.id);
        setContractAddrs(addresses);
      } catch (error) {
        console.error("Error loading contract addresses:", error.message);
        setContractAddrs({ lotteryAddress: null, coinAddress: null, tokenDecimals: 18, tokenSymbol: 'COIN' });
      }
    }
  }, [chain?.id]);


  // Check if user is owner
  const { data: owner } = useReadContract({
    address: contractAddrs.lotteryAddress,
    abi: ZeroLossLotteryABI.abi,
    functionName: "owner",
    query: {
      enabled:
        isConnected && !!address && !!contractAddrs.lotteryAddress,
    },
  });

  useEffect(() => {
    if (owner && address) {
      setIsOwner(owner.toLowerCase() === address.toLowerCase());
    }
  }, [owner, address]);

  // Helper function to format token amounts (dynamic decimals)
  const formatCoin = (amount) => {
    return formatUnits(amount, contractAddrs.tokenDecimals);
  };

  // Helper function to parse token amounts (dynamic decimals)
  const parseCoin = (amount) => {
    return parseUnits(amount.toString(), contractAddrs.tokenDecimals);
  };

  // Read contract data using wagmi
  const { data: contractData, refetch: refetchData } = useReadContracts({
    contracts: [
      {
        address: contractAddrs.lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "totalTickets",
      },
      {
        address: contractAddrs.lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "interestPool",
      },
      {
        address: contractAddrs.lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "drawCompleted",
      },
      {
        address: contractAddrs.lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "tickets",
        args: [address],
      },
      {
        address: contractAddrs.coinAddress,
        abi: MockCoinABI.abi,
        functionName: "balanceOf",
        args: [address],
      },
      {
        address: contractAddrs.lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "isWinner",
        args: [address],
      },
      {
        address: contractAddrs.lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "hasClaimed",
        args: [address],
      },
    ],
    query: {
      enabled:
        isConnected && !!address && !!contractAddrs.lotteryAddress && !!contractAddrs.coinAddress,
    },
  });

  // Get winners data when draw is completed
  const { data: winnersData } = useReadContracts({
    contracts: [
      {
        address: contractAddrs.lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "winners",
        args: [0],
      },
      {
        address: contractAddrs.lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "winners",
        args: [1],
      },
    ],
    query: {
      enabled:
        isConnected &&
        !!address &&
        !!contractAddrs.lotteryAddress &&
        contractData?.[2]?.result,
    },
  });

  // Update lottery data when contract data changes
  useEffect(() => {
    if (
      contractData &&
      contractData.every((result) => result.status === "success")
    ) {
      setLotteryData({
        totalTickets: Number(contractData[0].result),
        interestPool: formatCoin(contractData[1].result || 0n),
        drawCompleted: contractData[2].result || false,
        userTickets: Number(contractData[3].result || 0),
        coinBalance: formatCoin(contractData[4].result || 0n),
        isWinner: Number(contractData[5].result || 0),
        hasClaimed: contractData[6].result || false,
        winner: winnersData?.[0]?.result || "",
        secondWinner: winnersData?.[1]?.result || "",
      });
    }
  }, [contractData, winnersData]);

  // Refresh function for child components
  const refreshData = () => {
    refetchData();
  };

  // Watch for contract events to refresh data
  useWatchContractEvent({
    address: contractAddrs.lotteryAddress,
    abi: ZeroLossLotteryABI.abi,
    eventName: "TicketsPurchased",
    onLogs() {
      refreshData();
    },
    enabled: isConnected && !!contractAddrs.lotteryAddress,
  });

  useWatchContractEvent({
    address: contractAddrs.lotteryAddress,
    abi: ZeroLossLotteryABI.abi,
    eventName: "InterestAdded",
    onLogs() {
      refreshData();
    },
    enabled: isConnected && !!contractAddrs.lotteryAddress,
  });

  useWatchContractEvent({
    address: contractAddrs.lotteryAddress,
    abi: ZeroLossLotteryABI.abi,
    eventName: "DrawCompleted",
    onLogs() {
      refreshData();
    },
    enabled: isConnected && !!contractAddrs.lotteryAddress,
  });

  useWatchContractEvent({
    address: contractAddrs.lotteryAddress,
    abi: ZeroLossLotteryABI.abi,
    eventName: "FundsClaimed",
    onLogs() {
      refreshData();
    },
    enabled: isConnected && !!contractAddrs.lotteryAddress,
  });


  // Render different pages based on state
  const renderPage = () => {
    switch (page) {
      case "buy":
        return (
          <BuyTickets
            lotteryAddress={contractAddrs.lotteryAddress}
            coinAddress={contractAddrs.coinAddress}
            lotteryData={lotteryData}
            refreshData={refreshData}
            parseCoin={parseCoin}
            tokenDecimals={contractAddrs.tokenDecimals}
            tokenSymbol={contractAddrs.tokenSymbol}
          />
        );
      case "admin":
        return isOwner ? (
          <AdminPanel
            lotteryAddress={contractAddrs.lotteryAddress}
            coinAddress={contractAddrs.coinAddress}
            lotteryData={lotteryData}
            refreshData={refreshData}
            parseCoin={parseCoin}
            tokenDecimals={contractAddrs.tokenDecimals}
            tokenSymbol={contractAddrs.tokenSymbol}
          />
        ) : (
          <div className="error-message">
            You are not authorized to access this page.
          </div>
        );
      case "claim":
        return (
          <ClaimFunds
            lotteryAddress={contractAddrs.lotteryAddress}
            lotteryData={lotteryData}
            refreshData={refreshData}
          />
        );
      default:
        return (
          <Home lotteryData={lotteryData} setPage={setPage} isOwner={isOwner} />
        );
    }
  };

  return (
    <div className="app">
      <Header />
      {/* add margin 100px between header and navbar */}
      <div style={{ marginTop: "80px" }}></div>
      <Navbar
        account={address}
        connectWallet={null} // Not needed with wagmi, wallet connection handled by parent
        setPage={setPage}
        isOwner={isOwner}
        coinBalance={lotteryData.coinBalance}
        tokenSymbol={contractAddrs.tokenSymbol}
      />
      <div className="container">{renderPage()}</div>

    </div>
  );
}

export default potHome;
