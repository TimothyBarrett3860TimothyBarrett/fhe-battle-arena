const hre = require("hardhat");

async function main() {
  console.log("Deploying BattleArenaSimple contract to Sepolia...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  
  // 检查余额
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  // 获取合约工厂
  const BattleArenaSimple = await hre.ethers.getContractFactory("BattleArenaSimple");

  // 部署合约
  console.log("\nDeploying contract...");
  const battleArena = await BattleArenaSimple.deploy();
  
  console.log("Waiting for deployment transaction...");
  await battleArena.waitForDeployment();

  const contractAddress = await battleArena.getAddress();
  console.log("\n✅ BattleArenaSimple deployed successfully!");
  console.log("Contract Address:", contractAddress);

  // 等待区块确认
  console.log("\nWaiting for 5 block confirmations...");
  const receipt = await battleArena.deploymentTransaction().wait(5);
  console.log("Confirmed in block:", receipt.blockNumber);

  console.log("\n" + "=".repeat(60));
  console.log("DEPLOYMENT COMPLETE!");
  console.log("=".repeat(60));
  console.log("\nContract Address:", contractAddress);
  console.log("\n📝 Add this to your .env file:");
  console.log(`VITE_CONTRACT_ADDRESS=${contractAddress}`);
  console.log("\n🔍 View on Etherscan:");
  console.log(`https://sepolia.etherscan.io/address/${contractAddress}`);
  console.log("=".repeat(60));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });
