const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

function upsertEnvValue(filePath, key, value) {
  let content = "";
  if (fs.existsSync(filePath)) content = fs.readFileSync(filePath, "utf8");
  const line = `${key}=${value}`;
  const pattern = new RegExp(`^${key}=.*$`, "m");
  content = pattern.test(content)
    ? content.replace(pattern, line)
    : `${content.trimEnd()}\n${line}\n`;
  fs.writeFileSync(filePath, content);
}

async function main() {
  console.log("Deploying AIMarketplace...");
  const AIMarketplace = await ethers.getContractFactory("AIMarketplace");
  const marketplace = await AIMarketplace.deploy();
  await marketplace.waitForDeployment();
  const address = await marketplace.getAddress();
  const network = await ethers.provider.getNetwork();
  const rootDir = path.join(__dirname, "..", "..");
  const deploymentsDir = path.join(rootDir, "deployments");
  const deployment = {
    contract: "AIMarketplace",
    address,
    chainId: Number(network.chainId),
    network: network.name,
    deployedAt: new Date().toISOString()
  };

  fs.mkdirSync(deploymentsDir, { recursive: true });
  fs.writeFileSync(
    path.join(deploymentsDir, `aimarketplace-${deployment.chainId}.json`),
    JSON.stringify(deployment, null, 2)
  );

  upsertEnvValue(path.join(rootDir, ".env"), "CONTRACT_ADDRESS", address);
  upsertEnvValue(path.join(rootDir, ".env"), "VITE_CONTRACT_ADDRESS", address);
  upsertEnvValue(path.join(rootDir, "frontend", ".env.local"), "VITE_CONTRACT_ADDRESS", address);

  console.log(`AIMarketplace deployed to: ${address}`);
  console.log(`Network chain id: ${deployment.chainId}`);
  console.log("Updated .env and frontend/.env.local with the deployed address.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
