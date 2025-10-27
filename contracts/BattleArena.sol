// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, euint8, euint32, ebool, externalEuint8 } from "@fhevm/solidity/lib/FHE.sol";
import { SepoliaConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title BattleArena
 * @notice 基于FHE的大逃杀游戏合约，玩家位置完全加密
 * @dev 使用Zama FHE实现隐私保护的战斗游戏
 */
contract BattleArena is SepoliaConfig {
    // 常量定义
    uint8 constant GRID_SIZE = 10;
    uint8 constant INITIAL_HEALTH = 100;
    uint8 constant ATTACK_DAMAGE = 25;
    uint8 constant SAFE_ZONE_DAMAGE = 10;

    // 玩家状态结构
    struct Player {
        euint8 x;                // 加密的X坐标
        euint8 y;                // 加密的Y坐标
        euint8 health;           // 加密的生命值
        bool isAlive;            // 是否存活（明文）
        bool hasJoined;          // 是否已加入
        uint256 joinedAt;        // 加入时间
    }

    // 游戏状态
    enum GameState {
        WAITING,      // 等待玩家
        ACTIVE,       // 游戏进行中
        ENDED         // 游戏结束
    }

    // 状态变量
    mapping(address => Player) public players;
    address[] public playerList;
    GameState public gameState;
    uint256 public gameStartTime;
    uint8 public safeZoneRadius;
    euint8 public safeZoneCenterX;
    euint8 public safeZoneCenterY;
    address public winner;
    uint256 public alivePlayers;

    // 事件定义
    event PlayerJoined(address indexed player, uint256 timestamp);
    event GameStarted(uint256 timestamp, uint256 playerCount);
    event PlayerMoved(address indexed player);
    event AttackExecuted(address indexed attacker, address indexed target);
    event PlayerEliminated(address indexed player, address indexed killer);
    event SafeZoneShrunk(uint8 newRadius);
    event GameEnded(address indexed winner, uint256 timestamp);

    // 修饰符
    modifier onlyInState(GameState _state) {
        require(gameState == _state, "Invalid game state");
        _;
    }

    modifier onlyPlayer() {
        require(players[msg.sender].hasJoined, "Not a player");
        _;
    }

    modifier onlyAlive() {
        require(players[msg.sender].isAlive, "Player is dead");
        _;
    }

    constructor() {
        gameState = GameState.WAITING;
        safeZoneRadius = GRID_SIZE;

        // 初始化安全区中心 (5, 5)
        safeZoneCenterX = FHE.asEuint8(5);
        safeZoneCenterY = FHE.asEuint8(5);
        FHE.allowThis(safeZoneCenterX);
        FHE.allowThis(safeZoneCenterY);
    }

    /**
     * @notice 玩家加入游戏
     * @param encryptedX 加密的初始X坐标
     * @param encryptedY 加密的初始Y坐标
     * @param inputProof 零知识证明
     */
    function joinGame(
        externalEuint8 encryptedX,
        externalEuint8 encryptedY,
        bytes calldata inputProof
    ) external onlyInState(GameState.WAITING) {
        require(!players[msg.sender].hasJoined, "Already joined");

        // 导入加密坐标
        euint8 x = FHE.fromExternal(encryptedX, inputProof);
        euint8 y = FHE.fromExternal(encryptedY, inputProof);

        // 授权合约访问
        FHE.allowThis(x);
        FHE.allowThis(y);

        // 初始化玩家
        euint8 initialHealth = FHE.asEuint8(INITIAL_HEALTH);
        FHE.allowThis(initialHealth);

        players[msg.sender] = Player({
            x: x,
            y: y,
            health: initialHealth,
            isAlive: true,
            hasJoined: true,
            joinedAt: block.timestamp
        });

        playerList.push(msg.sender);
        alivePlayers++;

        // 授权玩家查看自己的数据
        FHE.allow(x, msg.sender);
        FHE.allow(y, msg.sender);
        FHE.allow(initialHealth, msg.sender);

        emit PlayerJoined(msg.sender, block.timestamp);
    }

    /**
     * @notice 开始游戏
     */
    function startGame() external onlyInState(GameState.WAITING) {
        require(playerList.length >= 2, "Need at least 2 players");

        gameState = GameState.ACTIVE;
        gameStartTime = block.timestamp;

        emit GameStarted(block.timestamp, playerList.length);
    }

    /**
     * @notice 移动玩家位置
     * @param encryptedNewX 新的加密X坐标
     * @param encryptedNewY 新的加密Y坐标
     * @param inputProof 零知识证明
     */
    function move(
        externalEuint8 encryptedNewX,
        externalEuint8 encryptedNewY,
        bytes calldata inputProof
    ) external onlyInState(GameState.ACTIVE) onlyPlayer onlyAlive {
        // 导入新坐标
        euint8 newX = FHE.fromExternal(encryptedNewX, inputProof);
        euint8 newY = FHE.fromExternal(encryptedNewY, inputProof);

        FHE.allowThis(newX);
        FHE.allowThis(newY);

        // 更新位置
        players[msg.sender].x = newX;
        players[msg.sender].y = newY;

        // 授权玩家查看新位置
        FHE.allow(newX, msg.sender);
        FHE.allow(newY, msg.sender);

        emit PlayerMoved(msg.sender);
    }

    /**
     * @notice 攻击另一个玩家（需要在相邻位置）
     * @param target 目标玩家地址
     */
    function attack(address target) external onlyInState(GameState.ACTIVE) onlyPlayer onlyAlive {
        require(target != msg.sender, "Cannot attack self");
        require(players[target].hasJoined, "Target not in game");
        require(players[target].isAlive, "Target already dead");

        Player storage attacker = players[msg.sender];
        Player storage defender = players[target];

        // 检查是否在攻击范围内（距离 <= 1）
        // |x1 - x2| <= 1 && |y1 - y2| <= 1
        euint8 xDiff = FHE.max(attacker.x, defender.x);
        xDiff = FHE.sub(xDiff, FHE.min(attacker.x, defender.x));

        euint8 yDiff = FHE.max(attacker.y, defender.y);
        yDiff = FHE.sub(yDiff, FHE.min(attacker.y, defender.y));

        // 检查是否在范围内
        ebool inRangeX = FHE.lte(xDiff, FHE.asEuint8(1));
        ebool inRangeY = FHE.lte(yDiff, FHE.asEuint8(1));
        ebool inRange = FHE.and(inRangeX, inRangeY);

        // 计算伤害：如果在范围内则造成伤害，否则为0
        euint8 damage = FHE.select(inRange, FHE.asEuint8(ATTACK_DAMAGE), FHE.asEuint8(0));
        FHE.allowThis(damage);

        // 扣除生命值（使用安全减法，不会低于0）
        euint8 oldHealth = defender.health;
        ebool willDie = FHE.lte(oldHealth, damage);
        euint8 newHealth = FHE.select(willDie, FHE.asEuint8(0), FHE.sub(oldHealth, damage));

        FHE.allowThis(newHealth);
        defender.health = newHealth;
        FHE.allow(newHealth, target);

        emit AttackExecuted(msg.sender, target);

        // 注意：实际死亡判定需要通过Gateway解密health来确定
        // 这里简化处理，可以添加requestDecryption机制
    }

    /**
     * @notice 缩小安全区
     */
    function shrinkSafeZone() external onlyInState(GameState.ACTIVE) {
        require(safeZoneRadius > 1, "Safe zone at minimum");

        safeZoneRadius--;

        // 对所有玩家应用安全区外伤害
        for (uint256 i = 0; i < playerList.length; i++) {
            address playerAddr = playerList[i];
            if (!players[playerAddr].isAlive) continue;

            Player storage player = players[playerAddr];

            // 计算到安全区中心的距离
            euint8 xDiff = FHE.max(player.x, safeZoneCenterX);
            xDiff = FHE.sub(xDiff, FHE.min(player.x, safeZoneCenterX));

            euint8 yDiff = FHE.max(player.y, safeZoneCenterY);
            yDiff = FHE.sub(yDiff, FHE.min(player.y, safeZoneCenterY));

            // 检查是否在安全区外
            ebool outsideX = FHE.gt(xDiff, FHE.asEuint8(safeZoneRadius));
            ebool outsideY = FHE.gt(yDiff, FHE.asEuint8(safeZoneRadius));
            ebool outside = FHE.or(outsideX, outsideY);

            // 如果在安全区外，扣除生命值
            euint8 damage = FHE.select(outside, FHE.asEuint8(SAFE_ZONE_DAMAGE), FHE.asEuint8(0));
            FHE.allowThis(damage);

            euint8 oldHealth = player.health;
            ebool willDie = FHE.lte(oldHealth, damage);
            euint8 newHealth = FHE.select(willDie, FHE.asEuint8(0), FHE.sub(oldHealth, damage));

            FHE.allowThis(newHealth);
            player.health = newHealth;
            FHE.allow(newHealth, playerAddr);
        }

        emit SafeZoneShrunk(safeZoneRadius);
    }

    /**
     * @notice 玩家主动标记自己为死亡（当health为0时）
     * @dev 简化版本，实际应该通过Gateway解密验证
     */
    function declareDeath() external onlyPlayer {
        require(players[msg.sender].isAlive, "Already dead");

        players[msg.sender].isAlive = false;
        alivePlayers--;

        emit PlayerEliminated(msg.sender, address(0));

        // 检查是否只剩一个玩家
        if (alivePlayers == 1) {
            _endGame();
        }
    }

    /**
     * @notice 结束游戏
     */
    function _endGame() private {
        gameState = GameState.ENDED;

        // 找到最后存活的玩家
        for (uint256 i = 0; i < playerList.length; i++) {
            if (players[playerList[i]].isAlive) {
                winner = playerList[i];
                break;
            }
        }

        emit GameEnded(winner, block.timestamp);
    }

    /**
     * @notice 获取玩家加密位置
     * @param playerAddr 玩家地址
     */
    function getPlayerPosition(address playerAddr) external view returns (euint8, euint8) {
        require(players[playerAddr].hasJoined, "Player not joined");
        return (players[playerAddr].x, players[playerAddr].y);
    }

    /**
     * @notice 获取玩家加密生命值
     * @param playerAddr 玩家地址
     */
    function getPlayerHealth(address playerAddr) external view returns (euint8) {
        require(players[playerAddr].hasJoined, "Player not joined");
        return players[playerAddr].health;
    }

    /**
     * @notice 获取玩家列表
     */
    function getPlayerList() external view returns (address[] memory) {
        return playerList;
    }

    /**
     * @notice 获取存活玩家数量
     */
    function getAlivePlayersCount() external view returns (uint256) {
        return alivePlayers;
    }

    /**
     * @notice 重置游戏（仅用于测试）
     */
    function resetGame() external onlyInState(GameState.ENDED) {
        // 清理所有玩家
        for (uint256 i = 0; i < playerList.length; i++) {
            delete players[playerList[i]];
        }
        delete playerList;

        gameState = GameState.WAITING;
        safeZoneRadius = GRID_SIZE;
        winner = address(0);
        alivePlayers = 0;
    }
}
