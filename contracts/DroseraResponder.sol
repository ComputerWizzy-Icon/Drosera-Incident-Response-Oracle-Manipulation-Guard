// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface IPool {
    function emergencyPause() external;
}

contract DroseraResponder {
    address public relayer;

    constructor(address _relayer) {
        relayer = _relayer;
    }

    function executeResponse(address pool) external {
        require(msg.sender == relayer, "Not relayer");

        IPool(pool).emergencyPause();
    }
}
