import { useState } from "react";
import { GameLobby } from "@/components/GameLobby";
import { GameMap } from "@/components/GameMap";
import { PlayerPanel } from "@/components/PlayerPanel";
import { BattlePanel } from "@/components/BattlePanel";
import { SafeZonePanel } from "@/components/SafeZonePanel";
import { EventLog, GameEvent } from "@/components/EventLog";
import { toast } from "sonner";

const Index = () => {
  // Game state
  const [gameStarted, setGameStarted] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);
  const [isAlive, setIsAlive] = useState(true);
  const [myPosition, setMyPosition] = useState<{ x: number; y: number } | null>(null);
  const [safeZoneRadius, setSafeZoneRadius] = useState(7);
  const [lastShrink, setLastShrink] = useState(Date.now());
  const [foundPlayer, setFoundPlayer] = useState<string | null>(null);
  const [events, setEvents] = useState<GameEvent[]>([]);
  
  // Mock player data
  const [players] = useState([
    { address: "0x1234...5678", isAlive: true, hasJoined: true },
    { address: "0xabcd...ef12", isAlive: true, hasJoined: true },
  ]);

  const addEvent = (type: GameEvent["type"], message: string) => {
    const newEvent: GameEvent = {
      id: `${Date.now()}-${Math.random()}`,
      type,
      message,
      timestamp: Date.now(),
    };
    setEvents((prev) => [newEvent, ...prev]);
  };

  const handleJoinGame = () => {
    setHasJoined(true);
    setIsAlive(true);
    const randomX = Math.floor(Math.random() * 10);
    const randomY = Math.floor(Math.random() * 10);
    setMyPosition({ x: randomX, y: randomY });
    addEvent("join", "You joined the game!");
    toast.success("Successfully joined the game!");
  };

  const handleStartGame = () => {
    setGameStarted(true);
    addEvent("start", "Game started! Battle begins now!");
    toast.success("Game started!");
  };

  const handleEndGame = () => {
    setGameStarted(false);
    addEvent("end", "Game ended!");
    toast.info("Game ended!");
  };

  const handleMove = (direction: number) => {
    if (!myPosition) return;

    const directionNames = ["Up", "Right", "Down", "Left"];
    let newX = myPosition.x;
    let newY = myPosition.y;

    switch (direction) {
      case 0: // Up
        newY = Math.max(0, myPosition.y - 1);
        break;
      case 1: // Right
        newX = Math.min(9, myPosition.x + 1);
        break;
      case 2: // Down
        newY = Math.min(9, myPosition.y + 1);
        break;
      case 3: // Left
        newX = Math.max(0, myPosition.x - 1);
        break;
    }

    setMyPosition({ x: newX, y: newY });
    addEvent("move", `Moved ${directionNames[direction]} to (${newX}, ${newY})`);

    // Simulate finding a player nearby
    if (Math.random() > 0.8) {
      const mockAddress = "0x" + Math.random().toString(16).slice(2, 10);
      setFoundPlayer(mockAddress);
      addEvent("move", `Enemy detected nearby: ${mockAddress}`);
      toast.warning("Enemy detected nearby!");
    } else {
      setFoundPlayer(null);
    }
  };

  const handleAttack = (targetAddress: string) => {
    addEvent("attack", `Attacked player ${targetAddress.slice(0, 10)}...`);
    
    // Simulate attack result
    if (Math.random() > 0.5) {
      addEvent("kill", `Successfully eliminated ${targetAddress.slice(0, 10)}...!`);
      toast.success("Enemy eliminated!");
    } else {
      toast.error("Attack missed!");
    }
  };

  const handleShrinkZone = () => {
    const newRadius = Math.max(1, safeZoneRadius - 1);
    setSafeZoneRadius(newRadius);
    setLastShrink(Date.now());
    addEvent("shrink", `Safe zone shrunk to radius ${newRadius}`);
    toast.warning(`Safe zone shrinking to ${newRadius}!`);
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-5xl md:text-6xl font-bold gradient-cyber bg-clip-text text-transparent">
            gamePlan
          </h1>
          <p className="text-muted-foreground text-lg">
            Web3 Battle Royale with Encrypted Positions
          </p>
        </div>

        {/* Main Game Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            <GameLobby
              players={players}
              totalPlayers={players.length}
              hasJoined={hasJoined}
              gameStarted={gameStarted}
              onJoinGame={handleJoinGame}
              onStartGame={handleStartGame}
              onEndGame={handleEndGame}
            />
            <PlayerPanel
              isAlive={isAlive}
              position={myPosition}
              foundPlayer={foundPlayer}
              onMove={handleMove}
              gameStarted={gameStarted}
            />
          </div>

          {/* Center Column - Map */}
          <div className="space-y-6">
            <GameMap myPosition={myPosition} safeZoneRadius={safeZoneRadius} />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <BattlePanel
              onAttack={handleAttack}
              gameStarted={gameStarted}
              isAlive={isAlive}
            />
            <SafeZonePanel
              radius={safeZoneRadius}
              lastShrink={lastShrink}
              shrinkInterval={30000}
              onShrink={handleShrinkZone}
              gameStarted={gameStarted}
            />
          </div>
        </div>

        {/* Event Log */}
        <EventLog events={events} />
      </div>
    </div>
  );
};

export default Index;
