import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Play, Square } from "lucide-react";

interface Player {
  address: string;
  isAlive: boolean;
  hasJoined: boolean;
}

interface GameLobbyProps {
  players: Player[];
  totalPlayers: number;
  hasJoined: boolean;
  gameStarted: boolean;
  onJoinGame: () => void;
  onStartGame: () => void;
  onEndGame: () => void;
}

export const GameLobby = ({
  players,
  totalPlayers,
  hasJoined,
  gameStarted,
  onJoinGame,
  onStartGame,
  onEndGame,
}: GameLobbyProps) => {
  return (
    <Card className="p-6 bg-card border-primary/20 glow-primary">
      <div className="flex items-center gap-3 mb-6">
        <Users className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-bold">Game Lobby</h2>
        <Badge variant="secondary" className="ml-auto">
          {totalPlayers} Players
        </Badge>
      </div>

      <div className="space-y-4 mb-6">
        <div className="max-h-[200px] overflow-y-auto space-y-2">
          {players.map((player, index) => (
            <div
              key={player.address}
              className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border"
            >
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="font-mono text-sm flex-1 truncate">
                {player.address.slice(0, 6)}...{player.address.slice(-4)}
              </span>
              <Badge variant={player.isAlive ? "default" : "destructive"}>
                {player.isAlive ? "Alive" : "Eliminated"}
              </Badge>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        {!hasJoined && !gameStarted && (
          <Button
            onClick={onJoinGame}
            className="flex-1 gradient-cyber glow-primary border-0"
            size="lg"
          >
            <Play className="w-4 h-4 mr-2" />
            Join Game
          </Button>
        )}

        {hasJoined && !gameStarted && totalPlayers >= 2 && (
          <Button
            onClick={onStartGame}
            className="flex-1 bg-accent hover:bg-accent/90 glow-safe"
            size="lg"
          >
            <Play className="w-4 h-4 mr-2" />
            Start Game
          </Button>
        )}

        {gameStarted && (
          <Button
            onClick={onEndGame}
            variant="destructive"
            className="flex-1 glow-danger"
            size="lg"
          >
            <Square className="w-4 h-4 mr-2" />
            End Game
          </Button>
        )}
      </div>

      {hasJoined && !gameStarted && totalPlayers < 2 && (
        <p className="text-center text-muted-foreground text-sm mt-4">
          Waiting for more players to join...
        </p>
      )}
    </Card>
  );
};
