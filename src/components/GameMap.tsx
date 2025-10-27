import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";

interface GameMapProps {
  myPosition: { x: number; y: number } | null;
  safeZoneRadius: number;
}

export const GameMap = ({ myPosition, safeZoneRadius }: GameMapProps) => {
  const gridSize = 10;

  const renderGrid = () => {
    const cells = [];
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        const isMyPosition = myPosition && myPosition.x === x && myPosition.y === y;
        const distanceFromCenter = Math.sqrt(
          Math.pow(x - 5, 2) + Math.pow(y - 5, 2)
        );
        const isInSafeZone = distanceFromCenter <= safeZoneRadius;

        cells.push(
          <div
            key={`${x}-${y}`}
            className={`
              aspect-square border transition-all duration-300
              ${isMyPosition ? "bg-primary glow-primary scale-110 z-10" : "bg-card"}
              ${!isInSafeZone && safeZoneRadius < 7 ? "bg-destructive/20 border-destructive/50" : "border-border"}
              ${isMyPosition ? "border-primary" : ""}
              hover:bg-muted/50 relative group
            `}
          >
            {isMyPosition && (
              <div className="absolute inset-0 flex items-center justify-center">
                <MapPin className="w-4 h-4 text-primary-foreground animate-bounce" />
              </div>
            )}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs text-muted-foreground transition-opacity">
              {x},{y}
            </div>
          </div>
        );
      }
    }
    return cells;
  };

  return (
    <Card className="p-6 bg-card border-primary/20">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">Battle Map</h2>
        <Badge variant="outline" className="border-game-safe text-game-safe">
          Safe Radius: {safeZoneRadius}
        </Badge>
      </div>
      <div className="grid grid-cols-10 gap-1 bg-game-grid p-2 rounded-lg">
        {renderGrid()}
      </div>
      <div className="mt-4 flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-primary rounded-full glow-primary" />
          <span className="text-muted-foreground">Your Position</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-destructive/50 rounded" />
          <span className="text-muted-foreground">Danger Zone</span>
        </div>
      </div>
    </Card>
  );
};
