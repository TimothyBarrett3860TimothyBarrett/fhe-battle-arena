import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, Clock } from "lucide-react";

interface SafeZonePanelProps {
  radius: number;
  lastShrink: number;
  shrinkInterval: number;
  onShrink: () => void;
  gameStarted: boolean;
}

export const SafeZonePanel = ({
  radius,
  lastShrink,
  shrinkInterval,
  onShrink,
  gameStarted,
}: SafeZonePanelProps) => {
  const nextShrinkTime = lastShrink + shrinkInterval;
  const canShrink = Date.now() >= nextShrinkTime;
  const timeUntilShrink = Math.max(0, Math.floor((nextShrinkTime - Date.now()) / 1000));

  return (
    <Card className="p-6 bg-card border-game-warning/20">
      <div className="flex items-center gap-3 mb-6">
        <ShieldAlert className="w-6 h-6 text-game-warning" />
        <h2 className="text-2xl font-bold">Safe Zone</h2>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-muted/50 rounded-lg border border-border">
            <p className="text-sm text-muted-foreground mb-1">Radius</p>
            <p className="text-3xl font-bold text-game-safe">{radius}</p>
          </div>
          
          <div className="p-4 bg-muted/50 rounded-lg border border-border">
            <p className="text-sm text-muted-foreground mb-1">Next Shrink</p>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-game-warning" />
              <p className="text-2xl font-bold text-game-warning">{timeUntilShrink}s</p>
            </div>
          </div>
        </div>

        <Button
          onClick={onShrink}
          disabled={!gameStarted || !canShrink}
          className="w-full bg-game-warning hover:bg-game-warning/90 text-background"
          size="lg"
        >
          <ShieldAlert className="w-4 h-4 mr-2" />
          Shrink Zone
        </Button>

        {radius <= 2 && (
          <div className="p-4 bg-destructive/20 rounded-lg border border-destructive animate-pulse">
            <p className="text-sm font-semibold text-destructive text-center">
              ⚠️ Critical Zone Size!
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};
