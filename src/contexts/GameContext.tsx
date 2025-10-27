/**
 * 游戏状态Context - 简化版（不使用FHE）
 * 管理游戏的全局状态和区块链交互
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useWallet } from '@/hooks/use-wallet';
import {
  joinGame as contractJoinGame,
  startGame as contractStartGame,
  getGameState,
  getAlivePlayersCount,
  getSafeZoneRadius,
  getPlayerList,
  GameState,
} from '@/lib/contract';
import { toast } from 'sonner';

interface Player {
  address: string;
  x: number;
  y: number;
  isAlive: boolean;
}

interface GameContextType {
  // 游戏状态
  gameState: GameState;
  players: Player[];
  currentPlayer: Player | null;
  safeZoneRadius: number;
  alivePlayers: number;

  // FHE状态（简化版不使用）
  isFHEInitialized: boolean;

  // 加载状态
  isLoading: boolean;

  // 操作方法
  joinGame: (x: number, y: number) => Promise<void>;
  startGame: () => Promise<void>;
  movePlayer: (newX: number, newY: number) => Promise<void>;
  attackPlayer: (targetAddress: string) => Promise<void>;
  shrinkSafeZone: () => Promise<void>;
  refreshGameState: () => Promise<void>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const wallet = useWallet();

  // 游戏状态
  const [gameState, setGameState] = useState<GameState>(GameState.WAITING);
  const [players, setPlayers] = useState<Player[]>([]);
  const [safeZoneRadius, setSafeZoneRadius] = useState(10);
  const [alivePlayers, setAlivePlayers] = useState(0);
  const [isFHEInitialized] = useState(true); // 简化版直接设为true
  const [isLoading, setIsLoading] = useState(false);

  // 当前玩家
  const currentPlayer = players.find(p => p.address === wallet.address) || null;

  // 刷新游戏状态
  const refreshGameState = useCallback(async () => {
    if (!wallet.provider || !wallet.isCorrectNetwork) return;

    // 检查合约地址是否配置
    const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS;
    if (!contractAddress) {
      return;
    }

    try {
      const [state, aliveCount, radius, playerAddresses] = await Promise.all([
        getGameState(wallet.provider),
        getAlivePlayersCount(wallet.provider),
        getSafeZoneRadius(wallet.provider),
        getPlayerList(wallet.provider),
      ]);

      setGameState(state);
      setAlivePlayers(aliveCount);
      setSafeZoneRadius(radius);

      // 更新玩家列表
      const updatedPlayers: Player[] = playerAddresses.map((addr, index) => ({
        address: addr,
        x: 5 + (index % 3) - 1,
        y: 5 + Math.floor(index / 3) - 1,
        isAlive: true,
      }));

      setPlayers(updatedPlayers);
    } catch (error) {
      console.debug('Contract call failed:', error);
    }
  }, [wallet.provider, wallet.isCorrectNetwork]);

  // 定期刷新游戏状态
  useEffect(() => {
    if (wallet.isConnected && wallet.isCorrectNetwork) {
      refreshGameState();

      const interval = setInterval(refreshGameState, 5000);
      return () => clearInterval(interval);
    }
  }, [wallet.isConnected, wallet.isCorrectNetwork, refreshGameState]);

  // 加入游戏
  const joinGame = async (x: number, y: number) => {
    if (!wallet.signer) {
      toast.error('Please connect wallet first');
      return;
    }

    if (gameState !== GameState.WAITING) {
      toast.error('Game already started');
      return;
    }

    setIsLoading(true);

    try {
      toast.info('Joining game...');
      await contractJoinGame(wallet.signer, x, y);
      toast.success('Joined game successfully!');
      await refreshGameState();
    } catch (error: any) {
      console.error('Failed to join game:', error);
      toast.error(error.message || 'Failed to join game');
    } finally {
      setIsLoading(false);
    }
  };

  // 开始游戏
  const startGame = async () => {
    if (!wallet.signer) {
      toast.error('Please connect wallet first');
      return;
    }

    if (gameState !== GameState.WAITING) {
      toast.error('Game already started');
      return;
    }

    setIsLoading(true);

    try {
      toast.info('Starting game...');
      await contractStartGame(wallet.signer);
      toast.success('Game started!');
      await refreshGameState();
    } catch (error: any) {
      console.error('Failed to start game:', error);
      toast.error(error.message || 'Failed to start game');
    } finally {
      setIsLoading(false);
    }
  };

  // 移动玩家（简化版不支持）
  const movePlayer = async (newX: number, newY: number) => {
    toast.warning('Move function not available in simple version');
  };

  // 攻击玩家（简化版不支持）
  const attackPlayer = async (targetAddress: string) => {
    toast.warning('Attack function not available in simple version');
  };

  // 缩小安全区（简化版不支持）
  const shrinkSafeZone = async () => {
    toast.warning('Shrink zone function not available in simple version');
  };

  const value: GameContextType = {
    gameState,
    players,
    currentPlayer,
    safeZoneRadius,
    alivePlayers,
    isFHEInitialized,
    isLoading,
    joinGame,
    startGame,
    movePlayer,
    attackPlayer,
    shrinkSafeZone,
    refreshGameState,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
}
