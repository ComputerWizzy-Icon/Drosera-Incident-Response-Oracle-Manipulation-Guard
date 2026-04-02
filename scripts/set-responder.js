const hre = require("hardhat");

async function main() {
    // ✅ Addresses
    const poolAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";      // LendingPool
    const responderAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"; // DroseraResponder

    const [deployer] = await hre.ethers.getSigners();

    // Connect to deployed LendingPool
    const pool = await hre.ethers.getContractAt("LendingPool", poolAddress, deployer);

    // Set the responder
    const tx = await pool.setResponder(responderAddress);
    await tx.wait();

    console.log(`✅ Responder set successfully: ${responderAddress}`);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});