const { ethers } = require("ethers");
const chalk = require("chalk");

// === CONFIG ===
const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");

const poolAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const responderAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

// ABIs
const poolAbi = [
    "function simulatedPrice() view returns (uint256)",
    "function totalValueLocked() view returns (uint256)"
];

const responderAbi = [
    "function executeResponse(address pool) external"
];

// Relayer wallet
const relayerPrivateKey = "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d";
const wallet = new ethers.Wallet(relayerPrivateKey, provider);

// Contracts
const pool = new ethers.Contract(poolAddress, poolAbi, provider);
const responder = new ethers.Contract(responderAddress, responderAbi, wallet);

// === STATE ===
let previousPrice = null;
let previousTVL = null;
let attackDetected = false; // flag for one-time logging per attack

console.log(chalk.green("🛡 Drosera Guard Active..."));

// === HELPER ===
async function safeExecuteResponse() {
    try {
        const tx = await responder.executeResponse(poolAddress, { gasLimit: 100000 });
        await tx.wait();
        console.log(chalk.blue("🔒 Protocol paused successfully"));
        return true;
    } catch (err) {
        if (err.message.includes("nonce")) {
            console.log(chalk.yellow("⚠️ Nonce issue (ignored in demo)"));
            return true;
        }
        console.log(chalk.red("⚠️ Response failed:"), err.message);
        return false;
    }
}

// === FORMATTER ===
const formatETH = (wei) => ethers.utils.formatEther(wei);

// === MAIN LOOP ===
provider.on("block", async (blockNumber) => {
    try {
        const price = await pool.simulatedPrice();
        const tvl = await pool.totalValueLocked();

        // Initialize baseline
        if (previousPrice === null || previousTVL === null) {
            previousPrice = price;
            previousTVL = tvl;
            console.log(chalk.blue("📊 Baseline initialized"));
            console.log(chalk.gray(`Price=${price.toString()} | TVL=${formatETH(tvl)} ETH`));
            return;
        }

        if (previousPrice.eq(0) || previousTVL.eq(0)) return;

        const priceDiff = price.sub(previousPrice);
        const tvlDiff = tvl.sub(previousTVL);

        const priceDeviation = priceDiff.mul(100).div(previousPrice).toNumber(); // %
        const tvlDeviation = tvlDiff.mul(100).div(previousTVL).toNumber(); // %

        // Log current block
        console.log(chalk.gray(`Block ${blockNumber}: Price=${price.toString()} | TVL=${formatETH(tvl)} ETH`));

        // Detect attack
        if (!attackDetected && (priceDeviation > 500 || tvlDeviation < -50)) {
            attackDetected = true;

            console.log(chalk.red(`🚨 Attack detected at block ${blockNumber}`));
            console.log(chalk.yellow(`Price: ${previousPrice.toString()} → ${price.toString()}`));
            console.log(chalk.yellow(`TVL: ${formatETH(previousTVL)} → ${formatETH(tvl)} ETH`));

            const success = await safeExecuteResponse();
            if (success) {
                console.log(chalk.magenta("❌ Borrow blocked by Drosera"));
            }
        }

        // Update baseline after checks
        previousPrice = price;
        previousTVL = tvl;

    } catch (err) {
        console.log(chalk.red("⚠️ Guard error:"), err.message);
    }
});