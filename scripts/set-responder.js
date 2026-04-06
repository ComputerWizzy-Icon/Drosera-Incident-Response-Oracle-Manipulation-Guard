const hre = require("hardhat");

async function main() {
    // ✅ Addresses
    const poolAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";      // LendingPool
    const responderAddress = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"; // DroseraResponder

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