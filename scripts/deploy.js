const hre = require("hardhat");
const chalk = require("chalk");

async function main() {
    const [deployer, relayer] = await hre.ethers.getSigners();

    console.log(chalk.blue("\n🚀 Starting Production-Grade Deployment..."));

    // 1. Deploy the Oracle (The source of truth)
    const Oracle = await hre.ethers.getContractFactory("AMMOracle");
    const oracle = await Oracle.deploy();
    await oracle.deployed();
    console.log(chalk.green(`✅ Oracle Deployed:    ${oracle.address}`));

    // 2. Deploy the Lending Pool (The asset vault)
    // Funded with 10 ETH to make the exploit look "expensive"
    const Pool = await hre.ethers.getContractFactory("LendingPool");
    const pool = await Pool.deploy(oracle.address, {
        value: hre.ethers.utils.parseEther("10")
    });
    await pool.deployed();
    console.log(chalk.green(`✅ LendingPool Deployed: ${pool.address}`));

    // 3. Deploy the Drosera Responder (The emergency switch)
    // We pass the 'relayer' address so only your Guard node can trigger it
    const Responder = await hre.ethers.getContractFactory("DroseraResponder");
    const responder = await Responder.deploy(relayer.address);
    await responder.deployed();
    console.log(chalk.green(`✅ Responder Deployed:   ${responder.address}`));

    // 4. THE LINKING STEP (What your specific script does)
    console.log(chalk.yellow("\n🔗 Linking Security Circuit..."));
    const linkTx = await pool.setResponder(responder.address);
    await linkTx.wait();
    console.log(chalk.bgCyan.black(" LOCKED & LOADED: Pool is now guarded by Drosera. "));

    console.log("\n--- COPY THESE TO YOUR guard.js AND attack.js ---");
    console.log(`ORACLE_ADDR="${oracle.address}"`);
    console.log(`POOL_ADDR="${pool.address}"`);
    console.log(`RESPONDER_ADDR="${responder.address}"`);
    console.log("------------------------------------------------\n");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});