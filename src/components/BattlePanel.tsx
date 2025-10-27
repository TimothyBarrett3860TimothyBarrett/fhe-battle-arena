import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Swords } from "lucide-react";

interface BattlePanelProps {
  onAttack: (targetAddress: string) => void;
  gameStarted: boolean;
  isAlive: boolean;
}

export const BattlePanel = ({ onAttack, gameStarted, isAlive }: BattlePanelProps) => {
  const [targetAddress, setTargetAddress] = useState("");

  const handleAttack = () => {
    if (targetAddress) {
      onAttack(targetAddress);
      setTargetAddress("");
    }
  };

  return (
    <Card className="p-6 bg-card border-destructive/20 glow-danger">
      <div className="flex items-center gap-3 mb-6">
        <Swords className="w-6 h-6 text-destructive" />
        <h2 className="text-2xl font-bold">Battle</h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">
            Target Address
          </label>
          <Input
            placeholder="0x..."
            value={targetAddress}
            onChange={(e) => setTargetAddress(e.target.value)}
            disabled={!gameStarted || !isAlive}
            className="font-mono"
          />
        </div>

        <Button
          onClick={handleAttack}
          disabled={!gameStarted || !isAlive || !targetAddress}
          className="w-full gradient-danger glow-danger border-0"
          size="lg"
        >
          <Swords className="w-4 h-4 mr-2" />
          Attack Player
        </Button>
      </div>
    </Card>
  );
};
