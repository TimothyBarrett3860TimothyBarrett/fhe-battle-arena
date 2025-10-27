import { ethers } from "hardhat";

async function main() {
  console.log("Deploying BattleArena contract...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // 获取合约工厂
  const BattleArena = await ethers.getContractFactory("BattleArena");

  // 部署合约
  console.log("Deploying contract...");
  const battleArena = await BattleArena.deploy();
  await battleArena.waitForDeployment();

  const contractAddress = await battleArena.getAddress();
  console.log("BattleArena deployed to:", contractAddress);

  // 等待几个区块确认
  console.log("Waiting for block confirmations...");
  await battleArena.deploymentTransaction()?.wait(5);

  console.log("Deployment complete!");
  console.log("\nContract Address:", contractAddress);
  console.log("\nAdd this to your .env file:");
  console.log(`VITE_CONTRACT_ADDRESS=${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
