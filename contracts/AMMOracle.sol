// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract AMMOracle {
    uint256 public spotPrice = 1000; // Initial price: $10.00

    // Simulates a massive swap on a DEX that moves the price curve
    function executeFlashSwap(uint256 priceImpact) external {
        spotPrice += priceImpact;
    }

    function getLatestPrice() external view returns (uint256) {
        return spotPrice;
    }
}
