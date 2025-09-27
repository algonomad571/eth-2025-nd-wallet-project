import React, { useState, useEffect } from "react";
import { useWriteContract, useWaitForTransactionReceipt, useReadContract, useAccount } from "wagmi";
import "../../styles/zero-risk-pot/BuyTickets.css";

// Contract ABIs
import ZeroLossLotteryABI from "../../artifacts/contracts/ZeroLossLottery.sol/ZeroLossLottery.json";
import MockCoinABI from "../../artifacts/contracts/Coin.sol/Coin.json";

function BuyTickets({
  lotteryAddress,
  coinAddress,
  lotteryData,
  refreshData,
  parseCoin,
}) {
  const [numTickets, setNumTickets] = useState(1);
  const [message, setMessage] = useState({ text: "", type: "" });

  const { address } = useAccount();
  
  const maxTicketsAvailable = 10 - lotteryData.userTickets;
  const totalCost = numTickets;
  const hasSufficientCoin = parseFloat(lotteryData.coinBalance) >= totalCost;

  // Wagmi hooks for contract interactions
  const { writeContract: writeApprove, data: approveHash, isPending: isApproving, error: approveError } = useWriteContract();
  const { writeContract: writeBuyTickets, data: buyTicketsHash, isPending: isBuyingTickets, error: buyTicketsError } = useWriteContract();
  const { writeContract: writeMintCoin, data: mintCoinHash, isPending: isMintingCoin, error: mintCoinError } = useWriteContract();

  // Wait for transaction receipts
  const { isLoading: isApproveLoading, isSuccess: isApproveSuccess, isError: isApproveError } = useWaitForTransactionReceipt({ hash: approveHash });
  const { isLoading: isBuyTicketsLoading, isSuccess: isBuyTicketsSuccess, isError: isBuyTicketsError } = useWaitForTransactionReceipt({ hash: buyTicketsHash });
  const { isLoading: isMintCoinLoading, isSuccess: isMintCoinSuccess, isError: isMintCoinError } = useWaitForTransactionReceipt({ hash: mintCoinHash });

  const loading = isApproving || isBuyingTickets || isMintingCoin || 
                 isApproveLoading || isBuyTicketsLoading || isMintCoinLoading;

  // Handle transaction success states
  useEffect(() => {
    if (isApproveSuccess) {
      setMessage({ text: "COIN approved successfully!", type: "success" });
      refreshData(); // This will update allowance and show buy button
    }
  }, [isApproveSuccess, refreshData]);

  useEffect(() => {
    if (isBuyTicketsSuccess) {
      setMessage({
        text: `Successfully purchased ${numTickets} ticket(s)!`,
        type: "success",
      });
      refreshData();
    }
  }, [isBuyTicketsSuccess, numTickets, refreshData]);

  useEffect(() => {
    if (isMintCoinSuccess) {
      setMessage({
        text: "Successfully received 100 test COIN!",
        type: "success",
      });
      refreshData();
    }
  }, [isMintCoinSuccess, refreshData]);

  // Handle transaction error states
  useEffect(() => {
    if (approveError) {
      setMessage({
        text: "Failed to approve COIN. Please try again.",
        type: "error",
      });
    }
  }, [approveError]);

  useEffect(() => {
    if (isApproveError) {
      setMessage({
        text: "COIN approval failed. Please try again.",
        type: "error",
      });
    }
  }, [isApproveError]);

  useEffect(() => {
    if (buyTicketsError) {
      setMessage({
        text: "Failed to buy tickets. Please try again.",
        type: "error",
      });
    }
  }, [buyTicketsError]);

  useEffect(() => {
    if (isBuyTicketsError) {
      setMessage({
        text: "Ticket purchase failed. Please try again.",
        type: "error",
      });
    }
  }, [isBuyTicketsError]);

  useEffect(() => {
    if (mintCoinError) {
      setMessage({
        text: "Failed to get test COIN. Please try again.",
        type: "error",
      });
    }
  }, [mintCoinError]);

  useEffect(() => {
    if (isMintCoinError) {
      setMessage({
        text: "Test COIN minting failed. Please try again.",
        type: "error",
      });
    }
  }, [isMintCoinError]);

  // Check COIN allowance
  const { data: allowance } = useReadContract({
    address: coinAddress,
    abi: MockCoinABI.abi,
    functionName: 'allowance',
    args: [address, lotteryAddress],
    query: {
      enabled: !!address,
    },
  });

  const amountNeeded = parseCoin(totalCost);
  const isApproved = allowance && allowance >= amountNeeded;

  const handleNumTicketsChange = (e) => {
    const value = parseInt(e.target.value);
    if (value >= 1 && value <= maxTicketsAvailable) {
      setNumTickets(value);
    }
  };

  const handleApprove = async () => {
    setMessage({ text: "Approving COIN...", type: "info" });
    writeApprove({
      address: coinAddress,
      abi: MockCoinABI.abi,
      functionName: 'approve',
      args: [lotteryAddress, amountNeeded],
    });
  };

  const handleBuyTickets = async () => {
    setMessage({ text: "Buying tickets...", type: "info" });
    writeBuyTickets({
      address: lotteryAddress,
      abi: ZeroLossLotteryABI.abi,
      functionName: 'buyTickets',
      args: [numTickets],
    });
  };

  // Get test COIN function
  const mintTestCoin = async () => {
    setMessage({ text: "Getting test COIN...", type: "info" });
    writeMintCoin({
      address: coinAddress,
      abi: MockCoinABI.abi,
      functionName: 'getTokens',
      args: [],
    });
  };

  // Show COIN Faucet Info if user has no COIN
  if (parseFloat(lotteryData.coinBalance) === 0) {
    return (
      <div className="coin-faucet-popup">
        <div className="coin-faucet-card">
          <h2>You need COIN to participate</h2>
          <p>
            You currently have 0 COIN in your wallet. This is a test
            application, so you can mint some test COIN to get started.
          </p>

          <button
            onClick={mintTestCoin}
            disabled={loading}
            className="mint-coin-button"
          >
            {loading ? "Getting..." : "Get 100 Test COIN"}
          </button>

          {message.text && (
            <div className={`message ${message.type}`}>{message.text}</div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="buy-tickets-container">
      <h1>Buy Lottery Tickets</h1>

      {lotteryData.drawCompleted ? (
        <div className="draw-completed-message">
          <h2>Draw Completed</h2>
          <p>
            This lottery round has already completed. Please wait for the next
            round.
          </p>
        </div>
      ) : lotteryData.userTickets >= 10 ? (
        <div className="max-tickets-message">
          <h2>Maximum Tickets Reached</h2>
          <p>
            You have already purchased the maximum allowed tickets (10) for this
            lottery round.
          </p>
        </div>
      ) : (
        <div className="ticket-purchase-form">
          <div className="ticket-purchase-summary">
            <div className="summary-item">
              <h3>COIN Balance</h3>
              <p>{parseFloat(lotteryData.coinBalance).toFixed(2)}</p>
            </div>

            <div className="summary-item">
              <h3>Tickets Owned</h3>
              <p>{lotteryData.userTickets}/10</p>
            </div>

            <div className="summary-item">
              <h3>Tickets Available</h3>
              <p>{maxTicketsAvailable}</p>
            </div>
          </div>

          <div className="ticket-selection " style={{ textAlign: "center" }}>
            <h3>Select Number of Tickets</h3>
            <div className="ticket-input-wrapper">
              <button
                className="ticket-adjust-btn"
                onClick={() => numTickets > 1 && setNumTickets(numTickets - 1)}
                disabled={numTickets <= 1}
              >
                -
              </button>
              <input
                type="number"
                value={numTickets}
                onChange={handleNumTicketsChange}
                min="1"
                max={maxTicketsAvailable}
                className="ticket-input"
              />
              <button
                className="ticket-adjust-btn"
                onClick={() =>
                  numTickets < maxTicketsAvailable &&
                  setNumTickets(numTickets + 1)
                }
                disabled={numTickets >= maxTicketsAvailable}
              >
                +
              </button>
            </div>
          </div>

          <div className="ticket-cost">
            <h3>Total Cost</h3>
            <p className="cost-value">{totalCost} COIN</p>
            {!hasSufficientCoin && (
              <p className="insufficient-funds">
                Insufficient COIN balance. Visit the COIN faucet to get more
                tokens.
              </p>
            )}
          </div>

          {message.text && (
            <div className={`purchase-message ${message.type}`}>
              {message.text}
            </div>
          )}

          <div className="ticket-actions">
            {!isApproved ? (
              <button
                className="approve-button"
                onClick={handleApprove}
                disabled={loading || !hasSufficientCoin}
              >
                {loading ? "Processing..." : "Approve COIN"}
              </button>
            ) : (
              <button
                className="buy-button"
                onClick={handleBuyTickets}
                disabled={loading || !hasSufficientCoin || !isApproved}
              >
                {loading ? "Processing..." : "Buy Tickets"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default BuyTickets;
