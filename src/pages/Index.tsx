import { GameLobby } from "@/components/GameLobby";
import { GameMap } from "@/components/GameMap";
import { PlayerPanel } from "@/components/PlayerPanel";
import { BattlePanel } from "@/components/BattlePanel";
import { SafeZonePanel } from "@/components/SafeZonePanel";
import { EventLog, GameEvent } from "@/components/EventLog";
import { useWallet } from "@/hooks/use-wallet";
import { useGame } from "@/contexts/GameContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GameState } from "@/lib/contract";
import { useState } from "react";
import { toast } from "sonner";

const Index = () => {
  const wallet = useWallet();
  const game = useGame();
  const [events, setEvents] = useState<GameEvent[]>([]);

  const addEvent = (type: GameEvent["type"], message: string) => {
    const newEvent: GameEvent = {
      id: `${Date.now()}-${Math.random()}`,
      type,
      message,
      timestamp: Date.now(),
    };
    setEvents((prev) => [newEvent, ...prev]);
  };

  // 加入游戏处理
  const handleJoinGame = async () => {
    const randomX = Math.floor(Math.random() * 10);
    const randomY = Math.floor(Math.random() * 10);

    try {
      await game.joinGame(randomX, randomY);
      addEvent("join", `You joined the game at position (${randomX}, ${randomY})`);
    } catch (error) {
      console.error(error);
    }
  };

  // 开始游戏处理
  const handleStartGame = async () => {
    try {
      await game.startGame();
      addEvent("start", "Game started! Battle begins now!");
    } catch (error) {
      console.error(error);
    }
  };

  // 移动处理
  const handleMove = async (direction: number) => {
    if (!game.currentPlayer) return;

    const directionNames = ["Up", "Right", "Down", "Left"];
    let newX = game.currentPlayer.x;
    let newY = game.currentPlayer.y;

    switch (direction) {
      case 0: // Up
        newY = Math.max(0, game.currentPlayer.y - 1);
        break;
      case 1: // Right
        newX = Math.min(9, game.currentPlayer.x + 1);
        break;
      case 2: // Down
        newY = Math.min(9, game.currentPlayer.y + 1);
        break;
      case 3: // Left
        newX = Math.max(0, game.currentPlayer.x - 1);
        break;
    }

    try {
      await game.movePlayer(newX, newY);
      addEvent("move", `Moved ${directionNames[direction]} to (${newX}, ${newY})`);
    } catch (error) {
      console.error(error);
    }
  };

  // 攻击处理
  const handleAttack = async (targetAddress: string) => {
    try {
      await game.attackPlayer(targetAddress);
      addEvent("attack", `Attacked player ${targetAddress.slice(0, 10)}...`);
    } catch (error) {
      console.error(error);
    }
  };

  // 缩小安全区处理
  const handleShrinkZone = async () => {
    try {
      await game.shrinkSafeZone();
      addEvent("shrink", `Safe zone shrunk to radius ${game.safeZoneRadius - 1}`);
    } catch (error) {
      console.error(error);
    }
  };

  // 游戏状态文本
  const gameStateText = () => {
    switch (game.gameState) {
      case GameState.WAITING:
        return "Waiting for players";
      case GameState.ACTIVE:
        return "Battle in progress";
      case GameState.ENDED:
        return "Game ended";
      default:
        return "Unknown";
    }
  };

  // 检查玩家是否已加入
  const hasJoined = game.currentPlayer !== null;
  const isAlive = game.currentPlayer?.isAlive ?? false;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-cyan-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* 头部信息 */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2 glow">
              FHE Battle Arena
            </h1>
            <p className="text-cyan-300">Encrypted Battle Royale on Blockchain</p>
          </div>

          <div className="flex items-center gap-4">
            {/* 钱包连接状态 */}
            {!wallet.isConnected ? (
              <Button
                onClick={wallet.connect}
                disabled={wallet.isConnecting}
                className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
              >
                {wallet.isConnecting ? "Connecting..." : "Connect Wallet"}
              </Button>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-green-400 border-green-400">
                    Connected
                  </Badge>
                  <span className="text-white text-sm">
                    {wallet.address?.slice(0, 6)}...{wallet.address?.slice(-4)}
                  </span>
                </div>
                {!wallet.isCorrectNetwork && (
                  <Button
                    onClick={wallet.switchToSepolia}
                    variant="destructive"
                    size="sm"
                  >
                    Switch to Sepolia
                  </Button>
                )}
              </div>
            )}

            {/* FHE初始化状态 */}
            <Badge
              variant={game.isFHEInitialized ? "default" : "secondary"}
              className={game.isFHEInitialized ? "bg-green-600" : ""}
            >
              {game.isFHEInitialized ? "FHE Ready" : "FHE Initializing..."}
            </Badge>
          </div>
        </div>

        {/* 游戏状态卡片 */}
        <Card className="mb-6 p-4 bg-black/40 border-cyan-500/30 backdrop-blur">
          <div className="flex items-center justify-between">
            <div className="flex gap-6">
              <div>
                <p className="text-gray-400 text-sm">Game Status</p>
                <p className="text-white font-semibold">{gameStateText()}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Alive Players</p>
                <p className="text-white font-semibold">{game.alivePlayers}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Safe Zone Radius</p>
                <p className="text-white font-semibold">{game.safeZoneRadius}</p>
              </div>
            </div>

            {game.isLoading && (
              <Badge variant="outline" className="text-yellow-400 border-yellow-400">
                Processing Transaction...
              </Badge>
            )}
          </div>
        </Card>

        {/* 未连接钱包提示 */}
        {!wallet.isConnected && (
          <Card className="p-8 bg-black/40 border-cyan-500/30 backdrop-blur text-center">
            <h2 className="text-2xl font-bold text-white mb-4">
              Welcome to FHE Battle Arena
            </h2>
            <p className="text-gray-300 mb-6">
              Connect your wallet to join the encrypted battle royale game
            </p>
            <Button
              onClick={wallet.connect}
              disabled={wallet.isConnecting}
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
            >
              Connect Wallet to Start
            </Button>
          </Card>
        )}

        {/* 网络错误提示 */}
        {wallet.isConnected && !wallet.isCorrectNetwork && (
          <Card className="p-8 bg-black/40 border-red-500/30 backdrop-blur text-center">
            <h2 className="text-2xl font-bold text-red-400 mb-4">
              Wrong Network
            </h2>
            <p className="text-gray-300 mb-6">
              Please switch to Sepolia Test Network to play
            </p>
            <Button
              onClick={wallet.switchToSepolia}
              size="lg"
              variant="destructive"
            >
              Switch to Sepolia
            </Button>
          </Card>
        )}

        {/* 游戏主界面 */}
        {wallet.isConnected && wallet.isCorrectNetwork && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 左侧：游戏大厅和玩家列表 */}
            <div className="lg:col-span-1 space-y-6">
              <GameLobby
                players={game.players.map(p => ({
                  address: p.address,
                  isAlive: p.isAlive,
                  hasJoined: true,
                }))}
                onJoinGame={handleJoinGame}
                onStartGame={handleStartGame}
                onEndGame={() => toast.info("Game ended")}
                gameStarted={game.gameState === GameState.ACTIVE}
                hasJoined={hasJoined}
              />

              {hasJoined && game.currentPlayer && (
                <PlayerPanel
                  position={game.currentPlayer}
                  isAlive={isAlive}
                  foundPlayer={null}
                  onMove={handleMove}
                  gameStarted={game.gameState === GameState.ACTIVE}
                />
              )}
            </div>

            {/* 中间：游戏地图 */}
            <div className="lg:col-span-1">
              <GameMap
                playerPosition={game.currentPlayer || undefined}
                safeZoneRadius={game.safeZoneRadius}
              />
            </div>

            {/* 右侧：战斗和安全区 */}
            <div className="lg:col-span-1 space-y-6">
              {game.gameState === GameState.ACTIVE && (
                <>
                  <BattlePanel
                    onAttack={handleAttack}
                    disabled={!isAlive}
                  />

                  <SafeZonePanel
                    radius={game.safeZoneRadius}
                    lastShrink={Date.now()}
                    onShrinkZone={handleShrinkZone}
                  />
                </>
              )}

              <EventLog events={events} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
