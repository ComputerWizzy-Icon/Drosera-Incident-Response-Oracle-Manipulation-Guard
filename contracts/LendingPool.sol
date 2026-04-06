// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/utils/Pausable.sol";

interface IOracle {
    function getLatestPrice() external view returns (uint256);
}

contract LendingPool is Pausable {
    IOracle public oracle;
    address public responder;
    uint256 public totalValueLocked;
    mapping(address => uint256) public collateral;

    constructor(address _oracle) payable {
        oracle = IOracle(_oracle);
        totalValueLocked = msg.value;
    }

    modifier onlyResponder() {
        require(msg.sender == responder, "Not Drosera Responder");
        _;
    }

    function setResponder(address _responder) external {
        responder = _responder;
    }

    function depositCollateral() external payable whenNotPaused {
        collateral[msg.sender] += msg.value;
    }

    function borrow(uint256 amount) external whenNotPaused {
        uint256 price = oracle.getLatestPrice();
        // Borrow power = Collateral * Price / 1000
        uint256 borrowPower = (collateral[msg.sender] * price) / 1000;

        require(borrowPower >= amount, "Inadequate collateral for borrow");
        require(amount <= totalValueLocked, "Insufficient pool liquidity");

        totalValueLocked -= amount;
        payable(msg.sender).transfer(amount);
    }

    function emergencyPause() external onlyResponder {
        _pause();
    }
}
