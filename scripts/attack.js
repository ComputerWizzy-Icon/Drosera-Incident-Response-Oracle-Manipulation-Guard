const hre = require("hardhat");

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
    const poolAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

    const [attacker] = await hre.ethers.getSigners();
    const pool = await hre.ethers.getContractAt("LendingPool", poolAddress, attacker);

    console.log("🚨 Preparing attack...");

    // ⛔ Give Drosera Guard time to initialize baseline
    await sleep(5000);

    console.log("🚨 Starting attack...");

    try {
        // Step 1: Manipulate oracle (huge spike)
        const tx1 = await pool.manipulateOracle(10000);
        await tx1.wait();
        console.log("📈 Oracle manipulated");

        // Step 2: Attempt to borrow
        const tx2 = await pool.borrow(
            hre.ethers.utils.parseEther("5")
        );
        await tx2.wait();
        console.log("💥 Attack executed — borrow succeeded (should not happen if guard is active!)");

    } catch (err) {
        // Handle revert from Drosera guard
        if (err.message.includes("EnforcedPause")) {
            console.log("❌ Borrow blocked by Drosera guard!");
        } else {
            console.error("⚠️ Unexpected error during attack:", err);
        }
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});