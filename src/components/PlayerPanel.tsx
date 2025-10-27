import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, User, Crosshair } from "lucide-react";

interface PlayerPanelProps {
  isAlive: boolean;
  position: { x: number; y: number } | null;
  foundPlayer: string | null;
  onMove: (direction: number) => void;
  gameStarted: boolean;
}

export const PlayerPanel = ({
  isAlive,
  position,
  foundPlayer,
  onMove,
  gameStarted,
}: PlayerPanelProps) => {
  return (
    <Card className="p-6 bg-card border-secondary/20 glow-primary">
      <div className="flex items-center gap-3 mb-6">
        <User className="w-6 h-6 text-secondary" />
        <h2 className="text-2xl font-bold">My Status</h2>
        <Badge
          variant={isAlive ? "default" : "destructive"}
          className="ml-auto"
        >
          {isAlive ? "Alive" : "Eliminated"}
        </Badge>
      </div>

      {position && (
        <div className="mb-6 p-4 bg-muted/50 rounded-lg border border-border">
          <p className="text-sm text-muted-foreground mb-2">Current Position</p>
          <p className="text-2xl font-mono font-bold text-primary">
            X: {position.x}, Y: {position.y}
          </p>
        </div>
      )}

      {foundPlayer && (
        <div className="mb-6 p-4 bg-accent/20 rounded-lg border border-accent animate-pulse glow-safe">
          <div className="flex items-center gap-2 mb-2">
            <Crosshair className="w-4 h-4 text-accent" />
            <p className="text-sm font-semibold text-accent">Enemy Detected!</p>
          </div>
          <p className="text-xs font-mono text-muted-foreground break-all">
            {foundPlayer}
          </p>
        </div>
      )}

      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">Movement Controls</p>
        <div className="grid grid-cols-3 gap-2">
          <div />
          <Button
            onClick={() => onMove(0)}
            disabled={!gameStarted || !isAlive}
            variant="outline"
            size="lg"
            className="hover:bg-primary/20 hover:border-primary"
          >
            <ArrowUp className="w-5 h-5" />
          </Button>
          <div />
          
          <Button
            onClick={() => onMove(3)}
            disabled={!gameStarted || !isAlive}
            variant="outline"
            size="lg"
            className="hover:bg-primary/20 hover:border-primary"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div />
          <Button
            onClick={() => onMove(1)}
            disabled={!gameStarted || !isAlive}
            variant="outline"
            size="lg"
            className="hover:bg-primary/20 hover:border-primary"
          >
            <ArrowRight className="w-5 h-5" />
          </Button>
          
          <div />
          <Button
            onClick={() => onMove(2)}
            disabled={!gameStarted || !isAlive}
            variant="outline"
            size="lg"
            className="hover:bg-primary/20 hover:border-primary"
          >
            <ArrowDown className="w-5 h-5" />
          </Button>
          <div />
        </div>
      </div>
    </Card>
  );
};
