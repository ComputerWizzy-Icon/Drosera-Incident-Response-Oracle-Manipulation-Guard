# 🛡 Drosera Guard Demo

### Real-Time DeFi Attack Detection & Automated Response

This project demonstrates a simplified version of **Drosera’s architecture**:

> Detect abnormal on-chain behavior → trigger off-chain guard → execute on-chain protection

---

## 🚀 What This Demo Shows

* 📊 Real-time monitoring of a DeFi lending pool
* 🚨 Detection of abnormal behavior (price manipulation + liquidity drain)
* ⚡ Instant automated response (protocol pause)
* 🔒 Prevention of malicious borrowing

---

## 🧠 Architecture Overview

```
Attacker → LendingPool (manipulate + borrow)
                ↓
        Drosera Guard (off-chain)
                ↓
        Drosera Responder (on-chain)
                ↓
        emergencyPause() → Attack blocked
```

---

## 📁 Project Structure

```
drosera-demo/
├── contracts/
│   ├── LendingPool.sol
│   └── DroseraResponder.sol
│
├── drosera-offchain/
│   └── final-drosera-guard.js
│
├── scripts/
│   ├── deploy.js
│   ├── set-responder.js
│   └── attack.js
│
└── README.md
```

---

## ⚙️ Setup

### 1. Install dependencies

```bash
npm install
```

---

## ▶️ Running the Demo

### Step 1 — Start local blockchain

```bash
npx hardhat node
```

---

### Step 2 — Deploy contracts

```bash
npx hardhat run scripts/deploy.js --network localhost
```

Copy the deployed addresses for:

* `LendingPool`
* `DroseraResponder`

---

### Step 3 — Link Drosera to the Pool (CRITICAL)

```bash
npx hardhat run scripts/set-responder.js --network localhost
```

✅ Expected output:

```
✅ Responder set successfully: <address>
```

> ⚠️ If you skip this step, the guard **cannot pause the protocol**

---

### Step 4 — Start Drosera Guard

```bash
node drosera-offchain/final-drosera-guard.js
```

You should see:

```
🛡 Drosera Guard Active...
📊 Baseline initialized
```

---

### Step 5 — Run Attack

```bash
npx hardhat run scripts/attack.js --network localhost
```

---

## 🔥 Expected Output

### Guard detects and stops the attack:

```
Block 5: Price=10000 | TVL=5.0 ETH
🚨 Attack detected at block 5
Price: 1000 → 10000
TVL: 10.0 → 5.0 ETH

🔒 Protocol paused successfully
❌ Borrow blocked by Drosera
```

---

## ⚠️ Important Notes

### 1. "Borrow blocked" error is expected

If you see:

```
reverted with custom error 'EnforcedPause()'
```

That means:

✅ Drosera successfully paused the protocol
✅ The attack was stopped

---

### 2. Nonce warnings (safe to ignore)

```
⚠️ Nonce issue (ignored in demo)
```

This happens because Hardhat uses **automining**. It does NOT affect functionality.

---

### 3. Why the attack fails

The attack works like this:

1. Manipulate price → `1000 → 10000`
2. Attempt to borrow large funds
3. Drosera detects abnormal change
4. Calls `emergencyPause()`
5. Borrow fails due to paused contract

---

## 🧪 Detection Logic

Inside the guard:

```javascript
if (priceDeviation > 500 || tvlDeviation < -50)
```

This means:

* 🚨 Price increased by >500%
* 🚨 OR TVL dropped by >50%

---

## 🎯 Outcome

After running the demo:

* Attack is detected in real-time
* Protocol is paused automatically
* Funds are protected
* Malicious borrow fails

---

## 🧩 What This Represents

This is a simplified version of:

* Autonomous security agents
* Off-chain monitoring + on-chain execution
* Real-time DeFi defense systems

---

## 🚀 Possible Extensions

* Multi-attack simulation
* Governance attack detection
* Flash loan detection
* Machine learning anomaly scoring
* Cross-chain monitoring

---

## 🏁 Summary

This demo proves that:

> **Protocols don’t need to be passive.
> They can detect and defend themselves in real time.**

---
