const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

// File path for contract addresses
const CONTRACT_ADDRESSES_FILE = path.join(
  __dirname,
  "..",
  "contract-address",
  "lottery-address.json"
);

// Function to load existing contract addresses
function loadExistingAddresses() {
  try {
    if (fs.existsSync(CONTRACT_ADDRESSES_FILE)) {
      const data = fs.readFileSync(CONTRACT_ADDRESSES_FILE, "utf8");
      const parsed = JSON.parse(data);
      // Ensure backward compatibility
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed;
    }
  } catch (error) {
    console.warn("Warning: Could not load existing addresses:", error.message);
  }
  return [];
}

async function main() {
  try {
    // Get the deployer's signer and network
    const [deployer] = await hre.ethers.getSigners();
    const network = await deployer.provider.getNetwork();

    // Log deployer and balance
    const balance = await deployer.provider.getBalance(deployer.address);
    console.log(`Deploying with account: ${deployer.address}`);
    console.log(`Account balance: ${hre.ethers.formatEther(balance)}`);

    // Deploy Coin first
    const Coin = await hre.ethers.getContractFactory("contracts/lottery-contract/Coin.sol:Coin");
    const coin = await Coin.deploy();
    await coin.waitForDeployment();
    const coinAddress = await coin.getAddress();
    console.log(`Coin deployed to: ${coinAddress}`);

    // Deploy ZeroLossLottery using the Coin address
    const ZeroLossLottery = await hre.ethers.getContractFactory("contracts/lottery-contract/ZeroLossLottery.sol:ZeroLossLottery");
    const lottery = await ZeroLossLottery.deploy(coinAddress);
    await lottery.waitForDeployment();
    const lotteryAddress = await lottery.getAddress();
    console.log(`ZeroLossLottery deployed to: ${lotteryAddress}`);

    // Log deployment info
    console.log(`Network: ${network.name} (Chain ID: ${network.chainId})`);

    // Prepare the deployment directory
    const addressDir = path.join(__dirname, "..", "contract-address");
    if (!fs.existsSync(addressDir)) {
      fs.mkdirSync(addressDir, { recursive: true });
    }

    // Load existing deployments
    const deployments = loadExistingAddresses();

    // Create new deployment entry
    const newDeployment = {
      coinAddress: coinAddress,
      lotteryAddress: lotteryAddress,
      chainId: network.chainId.toString(),
      chainName: network.name,
    };
    
    // Find index of existing deployment for this network
    const existingIndex = deployments.findIndex(
      (d) => d.chainId === newDeployment.chainId
    );

    if (existingIndex !== -1) {
      // Update existing deployment
      deployments[existingIndex] = newDeployment;
      console.log(`\nUpdating existing deployment for ${network.name}...`);
    } else {
      // Add new deployment
      deployments.push(newDeployment);
      console.log(`\nAdding new deployment for ${network.name}...`);
    }

    // Write updated deployments to file
    fs.writeFileSync(
      CONTRACT_ADDRESSES_FILE,
      JSON.stringify(deployments, null, 2)
    );

    // Log deployment details
    console.log("\nDeployment successful! 🎉");
    console.log("----------------------------------------");
    console.log(`Network: ${network.name} (Chain ID: ${network.chainId})`);
    console.log(`Coin Address: ${coinAddress}`);
    console.log(`Lottery Address: ${lotteryAddress}`);
    console.log("----------------------------------------\n");

    // Log all deployments
    console.log("Contract Deployments:");
    deployments.forEach((d) => {
      const isCurrentDeployment = d.chainId === network.chainId.toString();
      console.log(
        `${d.chainName} (${d.chainId}): Coin: ${d.coinAddress}, Lottery: ${d.lotteryAddress}${isCurrentDeployment ? " (Just Updated)" : ""}`
      );
    });
    console.log("\nDeployment history saved to:", CONTRACT_ADDRESSES_FILE);
  } catch (error) {
    console.error("\nDeployment failed!");
    console.error(error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
