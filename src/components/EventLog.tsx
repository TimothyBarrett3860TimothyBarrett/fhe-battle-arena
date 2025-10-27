import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity } from "lucide-react";

export interface GameEvent {
  id: string;
  type: "join" | "move" | "attack" | "kill" | "shrink" | "start" | "end" | "win";
  message: string;
  timestamp: number;
}

interface EventLogProps {
  events: GameEvent[];
}

const eventColors = {
  join: "bg-secondary/20 border-secondary text-secondary",
  move: "bg-primary/20 border-primary text-primary",
  attack: "bg-destructive/20 border-destructive text-destructive",
  kill: "bg-destructive/40 border-destructive text-destructive",
  shrink: "bg-game-warning/20 border-game-warning text-game-warning",
  start: "bg-accent/20 border-accent text-accent",
  end: "bg-muted border-border text-foreground",
  win: "bg-primary border-primary text-primary-foreground",
};

export const EventLog = ({ events }: EventLogProps) => {
  return (
    <Card className="p-6 bg-card border-primary/20 h-full">
      <div className="flex items-center gap-3 mb-4">
        <Activity className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-bold">Event Log</h2>
        <Badge variant="secondary" className="ml-auto">
          {events.length}
        </Badge>
      </div>

      <ScrollArea className="h-[400px] pr-4">
        <div className="space-y-2">
          {events.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No events yet. Join the game to start!
            </p>
          ) : (
            events.map((event) => (
              <div
                key={event.id}
                className={`p-3 rounded-lg border ${eventColors[event.type]} transition-all duration-300 animate-in slide-in-from-top-2`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm flex-1">{event.message}</p>
                  <span className="text-xs opacity-70 whitespace-nowrap">
                    {new Date(event.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </Card>
  );
};
