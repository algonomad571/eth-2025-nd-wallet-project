import React, { useState } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import "../../styles/zero-risk-pot/AdminPanel.css";

// Contract ABIs
import ZeroLossLotteryABI from "../../artifacts/contracts/ZeroLossLottery.sol/ZeroLossLottery.json";
import MockCoinABI from "../../artifacts/contracts/Coin.sol/Coin.json";

function AdminPanel({
  lotteryAddress,
  coinAddress,
  lotteryData,
  refreshData,
  parseCoin,
}) {
  // Helper function to truncate address
  const truncateAddress = (address) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Calculate winner's prize (50% of interest pool)
  const calculateWinnerPrize = () => {
    return (parseFloat(lotteryData.interestPool) * 0.5).toFixed(2);
  };

  // Calculate second winner's prize (30% of interest pool)
  const calculateSecondWinnerPrize = () => {
    return (parseFloat(lotteryData.interestPool) * 0.3).toFixed(2);
  };
  const [interestPercentage, setInterestPercentage] = useState(10);
  const [randomSeed, setRandomSeed] = useState(
    Math.floor(Math.random() * 1000000)
  );
  const [message, setMessage] = useState({ text: "", type: "" });

  // Wagmi hooks for contract interactions
  const { writeContract: writeApprove, data: approveHash, isPending: isApproving, error: approveError } = useWriteContract();
  const { writeContract: writeAddInterest, data: addInterestHash, isPending: isAddingInterest, error: addInterestError } = useWriteContract();
  const { writeContract: writeDrawWinners, data: drawWinnersHash, isPending: isDrawingWinners, error: drawWinnersError } = useWriteContract();
  const { writeContract: writeClaimPlatformFee, data: claimFeeHash, isPending: isClaimingFee, error: claimFeeError } = useWriteContract();

  // Wait for transaction receipts
  const { isLoading: isApproveLoading, isSuccess: isApproveSuccess, isError: isApproveError } = useWaitForTransactionReceipt({ hash: approveHash });
  const { isLoading: isAddInterestLoading, isSuccess: isAddInterestSuccess, isError: isAddInterestError } = useWaitForTransactionReceipt({ hash: addInterestHash });
  const { isLoading: isDrawWinnersLoading, isSuccess: isDrawWinnersSuccess, isError: isDrawWinnersError } = useWaitForTransactionReceipt({ hash: drawWinnersHash });
  const { isLoading: isClaimFeeLoading, isSuccess: isClaimFeeSuccess, isError: isClaimFeeError } = useWaitForTransactionReceipt({ hash: claimFeeHash });

  const loading = isApproving || isAddingInterest || isDrawingWinners || isClaimingFee || 
                 isApproveLoading || isAddInterestLoading || isDrawWinnersLoading || isClaimFeeLoading;

  // Handle transaction success states
  React.useEffect(() => {
    if (isApproveSuccess) {
      setMessage({ text: "COIN approved, adding interest...", type: "info" });
      // Continue with addInterest after approval
      setTimeout(() => {
        writeAddInterest({
          address: lotteryAddress,
          abi: ZeroLossLotteryABI.abi,
          functionName: 'addInterest',
          args: [interestPercentage],
        });
      }, 1000);
    }
  }, [isApproveSuccess, lotteryAddress, interestPercentage, writeAddInterest]);

  React.useEffect(() => {
    if (isAddInterestSuccess) {
      setMessage({ text: "Interest added successfully!", type: "success" });
      refreshData();
    }
  }, [isAddInterestSuccess, refreshData]);

  React.useEffect(() => {
    if (isDrawWinnersSuccess) {
      setMessage({ text: "Winners drawn successfully!", type: "success" });
      refreshData();
    }
  }, [isDrawWinnersSuccess, refreshData]);

  React.useEffect(() => {
    if (isClaimFeeSuccess) {
      setMessage({ text: "Platform fee claimed successfully!", type: "success" });
      refreshData();
    }
  }, [isClaimFeeSuccess, refreshData]);

  // Handle transaction error states
  React.useEffect(() => {
    if (approveError) {
      setMessage({ text: "Failed to approve COIN. Please try again.", type: "error" });
    }
  }, [approveError]);

  React.useEffect(() => {
    if (isApproveError) {
      setMessage({ text: "COIN approval failed. Please try again.", type: "error" });
    }
  }, [isApproveError]);

  React.useEffect(() => {
    if (addInterestError) {
      setMessage({ text: "Failed to add interest. Please try again.", type: "error" });
    }
  }, [addInterestError]);

  React.useEffect(() => {
    if (isAddInterestError) {
      setMessage({ text: "Adding interest failed. Please try again.", type: "error" });
    }
  }, [isAddInterestError]);

  React.useEffect(() => {
    if (drawWinnersError) {
      setMessage({ text: "Failed to draw winners. Please try again.", type: "error" });
    }
  }, [drawWinnersError]);

  React.useEffect(() => {
    if (isDrawWinnersError) {
      setMessage({ text: "Drawing winners failed. Please try again.", type: "error" });
    }
  }, [isDrawWinnersError]);

  React.useEffect(() => {
    if (claimFeeError) {
      setMessage({ text: "Failed to claim platform fee. Please try again.", type: "error" });
    }
  }, [claimFeeError]);

  React.useEffect(() => {
    if (isClaimFeeError) {
      setMessage({ text: "Claiming platform fee failed. Please try again.", type: "error" });
    }
  }, [isClaimFeeError]);

  const handleInterestChange = (e) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value > 0 && value <= 100) {
      setInterestPercentage(value);
    }
  };

  const handleRandomSeedChange = (e) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value > 0) {
      setRandomSeed(value);
    }
  };

  const handleAddInterest = async () => {
    setMessage({ text: "Approving COIN...", type: "info" });

    const totalInterestAmount =
      (lotteryData.totalTickets * interestPercentage) / 100;
    const amountToApprove = parseCoin(totalInterestAmount);

    // First approve COIN
    writeApprove({
      address: coinAddress,
      abi: MockCoinABI.abi,
      functionName: 'approve',
      args: [lotteryAddress, amountToApprove],
    });
  };

  const handleDrawWinners = async () => {
    setMessage({ text: "Drawing winners...", type: "info" });

    writeDrawWinners({
      address: lotteryAddress,
      abi: ZeroLossLotteryABI.abi,
      functionName: 'drawWinners',
      args: [randomSeed],
    });
  };

  const handleClaimPlatformFee = async () => {
    setMessage({ text: "Claiming platform fee...", type: "info" });

    writeClaimPlatformFee({
      address: lotteryAddress,
      abi: ZeroLossLotteryABI.abi,
      functionName: 'claimPlatformFee',
      args: [],
    });
  };

  return (
    <div className="admin-panel-container">
      <h1>Admin Panel</h1>

      <div className="admin-section">
        <h2>Lottery Status</h2>
        <div className="status-summary">
          <div className="status-item">
            <h3>Total Tickets</h3>
            <p>{lotteryData.totalTickets}</p>
          </div>

          <div className="status-item">
            <h3>Interest Pool</h3>
            <p>{parseFloat(lotteryData.interestPool).toFixed(2)} COIN</p>
          </div>

          <div className="status-item">
            <h3>Draw Status</h3>
            <p className={lotteryData.drawCompleted ? "completed" : "pending"}>
              {lotteryData.drawCompleted ? "Completed" : "Pending"}
            </p>
          </div>
        </div>
      </div>

      <div className="admin-section">
        <h2>Actions</h2>

        {!lotteryData.drawCompleted ? (
          <>
            <div className="action-card">
              <h3>Add Interest</h3>
              <p>
                Add interest to the lottery pool as a percentage of the total
                ticket value.
              </p>

              <div className="input-group">
                <label htmlFor="interest-percentage">
                  Interest Percentage (%)
                </label>
                <input
                  type="number"
                  id="interest-percentage"
                  value={interestPercentage}
                  onChange={handleInterestChange}
                  min="1"
                  max="100"
                  disabled={loading || lotteryData.totalTickets === 0}
                />
              </div>

              <div className="action-info">
                <p>
                  Total Interest Amount:{" "}
                  {(
                    (lotteryData.totalTickets * interestPercentage) /
                    100
                  ).toFixed(2)}{" "}
                  COIN
                </p>
              </div>

              <button
                className="admin-button add-interest-button"
                onClick={handleAddInterest}
                disabled={loading || lotteryData.totalTickets === 0}
              >
                {loading ? "Processing..." : "Add Interest"}
              </button>

              {lotteryData.totalTickets === 0 && (
                <p className="warning-text">
                  Cannot add interest until tickets are sold.
                </p>
              )}
            </div>
            {message.text && (
              <div className={`admin-message ${message.type}`}>
                {message.text}
              </div>
            )}

            <div className="action-card">
              <h3>Draw Winners</h3>
              <p>Select lottery winners based on a random seed.</p>

              <div className="input-group">
                <label htmlFor="random-seed">Random Seed</label>
                <input
                  type="number"
                  id="random-seed"
                  value={randomSeed}
                  onChange={handleRandomSeedChange}
                  min="1"
                  disabled={
                    loading ||
                    lotteryData.interestPool <= 0 ||
                    lotteryData.totalTickets < 2
                  }
                />
              </div>

              <button
                className="admin-button draw-winners-button"
                onClick={handleDrawWinners}
                disabled={
                  loading ||
                  lotteryData.interestPool <= 0 ||
                  lotteryData.totalTickets < 2
                }
              >
                {loading ? "Processing..." : "Draw Winners"}
              </button>

              {lotteryData.interestPool <= 0 && (
                <p className="warning-text">
                  Cannot draw winners until interest is added.
                </p>
              )}

              {lotteryData.totalTickets < 2 && (
                <p className="warning-text">
                  Need at least 2 participants to draw winners.
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="action-card">
            <h3>Claim Platform Fee</h3>
            <p>
              Claim the platform fee (20% of interest) and reset the lottery for
              the next round.
            </p>

            <div className="action-info">
              <p>
                Platform Fee:{" "}
                {(parseFloat(lotteryData.interestPool) * 0.2).toFixed(2)} COIN
              </p>
            </div>

            <button
              className="admin-button claim-fee-button"
              onClick={handleClaimPlatformFee}
              disabled={loading}
            >
              {loading ? "Processing..." : "Claim Fee & Reset Lottery"}
            </button>
          </div>
        )}
        {lotteryData.drawCompleted && lotteryData.winner && (
          <div className="winner-section">
            <h2 className="winner-title">Lottery Winners!</h2>
            <div className="winner-info">
              <div className="winner-card first-place">
                <h3>🏆 First Place Winner</h3>
                <p className="winner-address">
                  {truncateAddress(lotteryData.winner)}
                </p>
                <p className="prize-amount">
                  Prize: <span>{calculateWinnerPrize()} COIN</span>
                </p>
              </div>
              {lotteryData.secondWinner && (
                <div className="winner-card second-place">
                  <h3>🥈 Second Place Winner</h3>
                  <p className="winner-address">
                    {truncateAddress(lotteryData.secondWinner)}
                  </p>
                  <p className="prize-amount">
                    Prize: <span>{calculateSecondWinnerPrize()} COIN</span>
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
