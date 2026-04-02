// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/utils/Pausable.sol";

contract LendingPool is Pausable {
    uint256 public simulatedPrice = 1000;
    uint256 public totalValueLocked;
    address public responder;

    constructor() payable {
        // Initialize TVL if contract deployed with ETH
        totalValueLocked = msg.value;
    }

    modifier onlyResponder() {
        require(msg.sender == responder, "Not responder");
        _;
    }

    // ===== Admin Functions =====
    function setResponder(address _responder) external {
        responder = _responder;
    }

    function manipulateOracle(uint256 newPrice) external {
        simulatedPrice = newPrice;
    }

    function emergencyPause() external onlyResponder {
        _pause();
    }

    // ===== User Functions =====
    function deposit() external payable whenNotPaused {
        require(msg.value > 0, "Cannot deposit 0");
        totalValueLocked += msg.value;
    }

    function borrow(uint256 amount) external whenNotPaused {
        require(simulatedPrice > 5000, "price too low");
        require(amount <= totalValueLocked, "not enough TVL");

        totalValueLocked -= amount;
        payable(msg.sender).transfer(amount);
    }

    // ===== Receive ETH =====
    receive() external payable {
        totalValueLocked += msg.value;
    }
}
