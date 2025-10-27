import { ethers } from "hardhat";

async function main() {
  console.log("Deploying BattleArenaSimple contract...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // 获取合约工厂
  const BattleArenaSimple = await ethers.getContractFactory("BattleArenaSimple");

  // 部署合约
  console.log("Deploying contract...");
  const battleArena = await BattleArenaSimple.deploy();
  await battleArena.waitForDeployment();

  const contractAddress = await battleArena.getAddress();
  console.log("BattleArenaSimple deployed to:", contractAddress);

  // 等待几个区块确认
  console.log("Waiting for block confirmations...");
  await battleArena.deploymentTransaction()?.wait(5);

  console.log("Deployment complete!");
  console.log("\n=== IMPORTANT ===");
  console.log("Contract Address:", contractAddress);
  console.log("\nAdd this to your .env file:");
  console.log(`VITE_CONTRACT_ADDRESS=${contractAddress}`);
  console.log("\nVerify on Etherscan:");
  console.log(`https://sepolia.etherscan.io/address/${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
