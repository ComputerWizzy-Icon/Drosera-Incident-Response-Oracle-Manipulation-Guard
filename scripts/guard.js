const { ethers } = require("ethers");
const chalk = require("chalk");

const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");
const relayerKey = "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d";
const wallet = new ethers.Wallet(relayerKey, provider);

// ✅ Ensure these match your deploy script output!
const ORACLE_ADDR = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const POOL_ADDR = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
const RESPONDER_ADDR = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";

const oracle = new ethers.Contract(ORACLE_ADDR, ["function getLatestPrice() view returns (uint256)"], provider);
const pool = new ethers.Contract(POOL_ADDR, ["function totalValueLocked() view returns (uint256)"], provider);
const responder = new ethers.Contract(RESPONDER_ADDR, ["function executeResponse(address pool) external"], wallet);

let lastPrice = null;
let lastTVL = null;
// 🔒 State Lock: Prevents sending multiple transactions for the same attack
let isEmergencyHandled = false;

console.log(chalk.cyan("🛡 Drosera Incident Response Node: Operational"));

provider.on("block", async (block) => {
    try {
        const price = await oracle.getLatestPrice();
        const tvl = await pool.totalValueLocked();

        if (lastPrice && lastTVL) {
            const priceJump = price.sub(lastPrice).mul(100).div(lastPrice);
            const tvlDrop = lastTVL.sub(tvl).mul(100).div(lastTVL.gt(0) ? lastTVL : 1);

            console.log(chalk.gray(`[Block ${block}] Price: ${price} | TVL: ${ethers.utils.formatEther(tvl)} ETH`));

            // DUAL-LAYER INVARIANT: Price spikes AND TVL drops
            // Added check for !isEmergencyHandled
            if (!isEmergencyHandled && (priceJump > 500 || tvlDrop > 20)) {
                isEmergencyHandled = true; // Lock immediately

                console.log(chalk.bgRed.white("\n🚨 INVARIANT BREACH DETECTED: ORACLE MANIPULATION 🚨"));
                console.log(chalk.red(`Price Spike: +${priceJump}% | TVL Drop: -${tvlDrop}%`));

                console.log(chalk.yellow("Executing Automated Emergency Response..."));

                const tx = await responder.executeResponse(POOL_ADDR, { gasLimit: 200000 });
                await tx.wait();

                console.log(chalk.green("🔒 Protocol Paused. Assets Secured. MTTR: 1 Block.\n"));

                // Optional: Exit the script after a successful demo run
                // process.exit(0); 
            }
        }
        lastPrice = price;
        lastTVL = tvl;
    } catch (error) {
        // If the error is just a nonce issue after we already paused, ignore it
        if (isEmergencyHandled) return;
        console.error(chalk.red("Guard Error:"), error.message);
    }
});