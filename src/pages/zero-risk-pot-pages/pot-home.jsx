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
import contractAddresses from "../../artifacts/lottery-addresses.json";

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

// COIN token has 18 decimals
const COIN_DECIMALS = 18;
const POLYGON_TESTNET_CHAIN_ID = 80002;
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

  // Contract addresses
  const lotteryAddress = contractAddresses.ZeroLossLottery;
  const coinAddress = contractAddresses.Coin;


  // Check if user is owner
  const { data: owner } = useReadContract({
    address: lotteryAddress,
    abi: ZeroLossLotteryABI.abi,
    functionName: "owner",
    query: {
      enabled:
        isConnected && !!address && chain?.id === POLYGON_TESTNET_CHAIN_ID,
    },
  });

  useEffect(() => {
    if (owner && address) {
      setIsOwner(owner.toLowerCase() === address.toLowerCase());
    }
  }, [owner, address]);

  // Helper function to format COIN amounts (18 decimals)
  const formatCoin = (amount) => {
    return formatUnits(amount, COIN_DECIMALS);
  };

  // Helper function to parse COIN amounts (18 decimals)
  const parseCoin = (amount) => {
    return parseUnits(amount.toString(), COIN_DECIMALS);
  };

  // Read contract data using wagmi
  const { data: contractData, refetch: refetchData } = useReadContracts({
    contracts: [
      {
        address: lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "totalTickets",
      },
      {
        address: lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "interestPool",
      },
      {
        address: lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "drawCompleted",
      },
      {
        address: lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "tickets",
        args: [address],
      },
      {
        address: coinAddress,
        abi: MockCoinABI.abi,
        functionName: "balanceOf",
        args: [address],
      },
      {
        address: lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "isWinner",
        args: [address],
      },
      {
        address: lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "hasClaimed",
        args: [address],
      },
    ],
    query: {
      enabled:
        isConnected && !!address && chain?.id === POLYGON_TESTNET_CHAIN_ID,
    },
  });

  // Get winners data when draw is completed
  const { data: winnersData } = useReadContracts({
    contracts: [
      {
        address: lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "winners",
        args: [0],
      },
      {
        address: lotteryAddress,
        abi: ZeroLossLotteryABI.abi,
        functionName: "winners",
        args: [1],
      },
    ],
    query: {
      enabled:
        isConnected &&
        !!address &&
        chain?.id === POLYGON_TESTNET_CHAIN_ID &&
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
    address: lotteryAddress,
    abi: ZeroLossLotteryABI.abi,
    eventName: "TicketsPurchased",
    onLogs() {
      refreshData();
    },
    enabled: isConnected && chain?.id === POLYGON_TESTNET_CHAIN_ID,
  });

  useWatchContractEvent({
    address: lotteryAddress,
    abi: ZeroLossLotteryABI.abi,
    eventName: "InterestAdded",
    onLogs() {
      refreshData();
    },
    enabled: isConnected && chain?.id === POLYGON_TESTNET_CHAIN_ID,
  });

  useWatchContractEvent({
    address: lotteryAddress,
    abi: ZeroLossLotteryABI.abi,
    eventName: "DrawCompleted",
    onLogs() {
      refreshData();
    },
    enabled: isConnected && chain?.id === POLYGON_TESTNET_CHAIN_ID,
  });

  useWatchContractEvent({
    address: lotteryAddress,
    abi: ZeroLossLotteryABI.abi,
    eventName: "FundsClaimed",
    onLogs() {
      refreshData();
    },
    enabled: isConnected && chain?.id === POLYGON_TESTNET_CHAIN_ID,
  });


  // Render different pages based on state
  const renderPage = () => {
    switch (page) {
      case "buy":
        return (
          <BuyTickets
            lotteryAddress={lotteryAddress}
            coinAddress={coinAddress}
            lotteryData={lotteryData}
            refreshData={refreshData}
            parseCoin={parseCoin}
          />
        );
      case "admin":
        return isOwner ? (
          <AdminPanel
            lotteryAddress={lotteryAddress}
            coinAddress={coinAddress}
            lotteryData={lotteryData}
            refreshData={refreshData}
            parseCoin={parseCoin}
          />
        ) : (
          <div className="error-message">
            You are not authorized to access this page.
          </div>
        );
      case "claim":
        return (
          <ClaimFunds
            lotteryAddress={lotteryAddress}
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
      />
      <div className="container">{renderPage()}</div>

    </div>
  );
}

export default potHome;
