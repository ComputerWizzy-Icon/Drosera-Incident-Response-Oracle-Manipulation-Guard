const hre = require("hardhat");

async function main() {
    const [deployer, relayer] = await hre.ethers.getSigners();

    console.log("Deploying with:", deployer.address);

    // === Deploy Pool ===
    const Pool = await hre.ethers.getContractFactory("LendingPool");
    const pool = await Pool.deploy({
        value: hre.ethers.utils.parseEther("10")
    });

    await pool.deployed();

    // === Deploy Responder ===
    const Responder = await hre.ethers.getContractFactory("DroseraResponder");
    const responder = await Responder.deploy(relayer.address);

    await responder.deployed();

    // === Link contracts ===
    await pool.setResponder(responder.address);

    console.log("\n=== DEPLOYED ===");
    console.log("Pool:", pool.address);
    console.log("Responder:", responder.address);
    console.log("Relayer:", relayer.address);

    console.log("\nFunded TVL:", hre.ethers.utils.formatEther("10"), "ETH");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});