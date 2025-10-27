// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title BattleArenaSimple
 * @notice 简化版本的Battle Arena合约（用于测试编译）
 * @dev 完整的FHE版本在BattleArena.sol中
 */
contract BattleArenaSimple {
    // 游戏状态
    enum GameState {
        WAITING,
        ACTIVE,
        ENDED
    }

    // 玩家结构
    struct Player {
        uint8 x;
        uint8 y;
        uint8 health;
        bool isAlive;
        bool hasJoined;
        uint256 joinedAt;
    }

    // 状态变量
    mapping(address => Player) public players;
    address[] public playerList;
    GameState public gameState;
    uint8 public safeZoneRadius;
    address public winner;
    uint256 public alivePlayers;

    // 事件
    event PlayerJoined(address indexed player);
    event GameStarted(uint256 playerCount);
    event PlayerMoved(address indexed player);
    event AttackExecuted(address indexed attacker, address indexed target);
    event PlayerEliminated(address indexed player);
    event SafeZoneShrunk(uint8 newRadius);
    event GameEnded(address indexed winner);

    constructor() {
        gameState = GameState.WAITING;
        safeZoneRadius = 10;
    }

    function joinGame(uint8 x, uint8 y) external {
        require(gameState == GameState.WAITING, "Game already started");
        require(!players[msg.sender].hasJoined, "Already joined");

        players[msg.sender] = Player({
            x: x,
            y: y,
            health: 100,
            isAlive: true,
            hasJoined: true,
            joinedAt: block.timestamp
        });

        playerList.push(msg.sender);
        alivePlayers++;

        emit PlayerJoined(msg.sender);
    }

    function startGame() external {
        require(gameState == GameState.WAITING, "Invalid state");
        require(playerList.length >= 2, "Need at least 2 players");

        gameState = GameState.ACTIVE;
        emit GameStarted(playerList.length);
    }

    function getPlayerList() external view returns (address[] memory) {
        return playerList;
    }
}
