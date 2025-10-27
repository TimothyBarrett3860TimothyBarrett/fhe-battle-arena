/**
 * 合约交互工具
 * 处理与BattleArena合约的所有交互
 */

import { Contract, BrowserProvider, JsonRpcSigner } from 'ethers';

// BattleArenaSimple合约ABI
const BATTLE_ARENA_ABI = [
  // 事件
  "event PlayerJoined(address indexed player)",
  "event GameStarted(uint256 playerCount)",
  "event PlayerMoved(address indexed player)",
  "event AttackExecuted(address indexed attacker, address indexed target)",
  "event PlayerEliminated(address indexed player)",
  "event SafeZoneShrunk(uint8 newRadius)",
  "event GameEnded(address indexed winner)",

  // 只读函数
  "function gameState() view returns (uint8)",
  "function safeZoneRadius() view returns (uint8)",
  "function alivePlayers() view returns (uint256)",
  "function winner() view returns (address)",
  "function playerList(uint256) view returns (address)",
  "function getPlayerList() view returns (address[])",

  // 写入函数 (简化版 - 不需要加密)
  "function joinGame(uint8 x, uint8 y)",
  "function startGame()",
];

// 游戏状态枚举
export enum GameState {
  WAITING = 0,
  ACTIVE = 1,
  ENDED = 2,
}

// 获取合约地址
export function getContractAddress(): string {
  const address = import.meta.env.VITE_CONTRACT_ADDRESS;
  if (!address) {
    throw new Error('Contract address not configured. Set VITE_CONTRACT_ADDRESS in .env');
  }
  return address;
}

// 获取合约实例
export function getContract(signerOrProvider: JsonRpcSigner | BrowserProvider): Contract {
  const address = getContractAddress();
  return new Contract(address, BATTLE_ARENA_ABI, signerOrProvider);
}

/**
 * 玩家加入游戏（简化版 - 不加密）
 */
export async function joinGame(
  signer: JsonRpcSigner,
  x: number,
  y: number
): Promise<void> {
  const contract = getContract(signer);

  console.log('Joining game with position:', { x, y });

  // 直接调用合约（不加密）
  const tx = await contract.joinGame(x, y);
  console.log('Transaction sent:', tx.hash);

  await tx.wait();
  console.log('Player joined successfully');
}

/**
 * 开始游戏
 */
export async function startGame(signer: JsonRpcSigner): Promise<void> {
  const contract = getContract(signer);

  const tx = await contract.startGame();
  await tx.wait();
  console.log('Game started');
}

/**
 * 移动玩家（简化版 - 暂不支持）
 */
export async function movePlayer(
  signer: JsonRpcSigner,
  newX: number,
  newY: number
): Promise<void> {
  console.log('Move not implemented in simple version');
  throw new Error('Move function not available in BattleArenaSimple');
}

/**
 * 攻击玩家（简化版 - 暂不支持）
 */
export async function attackPlayer(
  signer: JsonRpcSigner,
  targetAddress: string
): Promise<void> {
  console.log('Attack not implemented in simple version');
  throw new Error('Attack function not available in BattleArenaSimple');
}

/**
 * 缩小安全区（简化版 - 暂不支持）
 */
export async function shrinkSafeZone(signer: JsonRpcSigner): Promise<void> {
  console.log('Shrink zone not implemented in simple version');
  throw new Error('Shrink zone function not available in BattleArenaSimple');
}

/**
 * 声明死亡（简化版 - 暂不支持）
 */
export async function declareDeath(signer: JsonRpcSigner): Promise<void> {
  console.log('Declare death not implemented in simple version');
  throw new Error('Declare death function not available in BattleArenaSimple');
}

/**
 * 获取游戏状态
 */
export async function getGameState(provider: BrowserProvider): Promise<GameState> {
  const contract = getContract(provider);
  const state = await contract.gameState();
  return Number(state) as GameState;
}

/**
 * 获取存活玩家数量
 */
export async function getAlivePlayersCount(provider: BrowserProvider): Promise<number> {
  const contract = getContract(provider);
  const count = await contract.alivePlayers();
  return Number(count);
}

/**
 * 获取安全区半径
 */
export async function getSafeZoneRadius(provider: BrowserProvider): Promise<number> {
  const contract = getContract(provider);
  const radius = await contract.safeZoneRadius();
  return Number(radius);
}

/**
 * 获取玩家列表
 */
export async function getPlayerList(provider: BrowserProvider): Promise<string[]> {
  const contract = getContract(provider);
  return await contract.getPlayerList();
}

/**
 * 获取赢家
 */
export async function getWinner(provider: BrowserProvider): Promise<string> {
  const contract = getContract(provider);
  return await contract.winner();
}

/**
 * 重置游戏（简化版 - 暂不支持）
 */
export async function resetGame(signer: JsonRpcSigner): Promise<void> {
  console.log('Reset game not implemented in simple version');
  throw new Error('Reset game function not available in BattleArenaSimple');
}
