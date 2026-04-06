# 🛡️ Drosera Incident Response: Oracle Manipulation Guard

### **Executive Summary**
This project demonstrates a high-fidelity **Automated Incident Response (AIR)** system using the Drosera Network to protect a DeFi Lending Pool against **Spot-Price Oracle Manipulation**. 

By monitoring cross-contract invariants (Oracle Price vs. Pool TVL), the Drosera Guard detects anomalies and triggers an on-chain emergency pause within **1-2 blocks**, effectively front-running the attacker's final "drain" transaction.

---

### **The Architecture**
The system consists of three core components designed to mimic a production DeFi environment:

1.  **Vulnerable Asset (`LendingPool.sol`):** A Compound-fork style pool that allows borrowing against collateral based on a spot-price oracle.
2.  **The Attack Surface (`AMMOracle.sol`):** A simulated low-liquidity AMM oracle vulnerable to price manipulation (Flash Loan simulation).
3.  **The Responder (`DroseraResponder.sol`):** An authorized "First Responder" contract that holds the power to pause the pool, triggered only by verified Drosera consensus.

---

### **Real-World Case Study: Spot Price Manipulation**
This demo simulates the root cause of over **$200M in DeFi exploits** (e.g., Mango Markets, Euler Finance). 
* **The Invariant:** `Price_Deviation < 500%` AND `TVL_Drop < 20%`.
* **The Breach:** An attacker pumps the oracle price to 800% of its baseline, artificially inflating their borrowing power to drain the pool’s total liquidity.

---

### **Quick Start (Reproducible Demo)**

#### **1. Prerequisites**
* Node.js v18+
* Hardhat
* `npm install`

#### **2. Initialize the Blockchain**
In Terminal 1, start the local node:
```bash
npx hardhat node
```

#### **3. Deploy the Security Circuit**
In Terminal 2, deploy and link the contracts:
```bash
npx hardhat run scripts/deploy.js --network localhost
```
*Note: Copy the addresses outputted here into `guard.js` and `attack.js`.*

#### **4. Activate the Drosera Guard**
In Terminal 2, start the monitoring node:
```bash
node scripts/guard.js
```

#### **5. Execute the Exploit**
In Terminal 3, run the attack sequence:
```bash
npx hardhat run scripts/attack.js --network localhost
```

---

### **Demo Results (Actual Logs)**

#### **Attacker Terminal:**
```text
--- 😈 INITIATING EXPLOIT: ORACLE MANIPULATION ---
1. Depositing 0.1 ETH collateral...
2. Executing Flash Swap to inflate AMM price curve...
3. Attempting to borrow 5 ETH (Pool Drain)...

🛡️ PROTECTION SUCCESSFUL: OPERATION BLOCKED BY DROSERA 🛡️
Incident Response: Protocol was paused before exploit could finalize.
```

#### **Drosera Guard Terminal:**
```text
🛡 Drosera Incident Response Node: Operational
[Block 5] Price: 9000 | TVL: 10.0 ETH
🚨 INVARIANT BREACH DETECTED: ORACLE MANIPULATION 🚨
Price Spike: +800% | TVL Drop: -0%
Executing Automated Emergency Response...
🔒 Protocol Paused. Assets Secured. MTTR: 1 Block.
```

---

### **Performance Metrics**
| Metric | Result |
| :--- | :--- |
| **Detection Engine** | Off-chain Indexer / Event Listener |
| **MTTD (Mean Time to Detect)** | < 1 Block |
| **MTTR (Mean Time to Respond)** | 1-2 Blocks |
| **Attack Outcome** | **Failed (0 ETH Lost)** |

---