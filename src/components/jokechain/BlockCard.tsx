'use client';

import type { FC } from 'react';
import type { IBlock } from '@/lib/blockchain';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Puzzle, Search } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '../ui/button';

interface BlockCardProps {
  block: IBlock;
  onInspect: () => void;
}

const InfoRow: FC<{ icon: React.ReactNode, label: string, value: string | number, valueClass?: string, isHash?: boolean }> = ({ icon, label, value, valueClass, isHash = false }) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-muted-foreground flex items-center gap-2 text-xs">{icon} {label}</span>
    <p className={`font-code break-all text-xs ${valueClass}`}>
      {isHash && <span className="text-muted-foreground opacity-50">0x</span>}
      {value.toString()}
    </p>
  </div>
);

const BlockCard: FC<BlockCardProps> = ({ block, onInspect }) => {
  return (
    <Card className="w-80 min-w-80 bg-secondary/30 border-border/80 shadow-lg shadow-black/20 hover:border-primary/50 transition-all duration-300 transform hover:-translate-y-1 group">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="flex items-center gap-3">
            <span className="flex items-center justify-center h-12 w-12 rounded-lg bg-primary text-primary-foreground">
              <Puzzle className="h-6 w-6" />
            </span>
            <div>
              <span className="text-2xl font-bold text-foreground">Block #{block.index}</span>
              {block.index === 0 && (
                <span className="text-xs font-medium text-chart-3 block"> (Genesis)</span>
              )}
            </div>
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 rounded-lg bg-background/50 border border-input h-28 overflow-hidden">
          <p className="text-base italic text-foreground/90">"{block.jokeData.joke}"</p>
        </div>
        <div className="flex justify-between items-center">
            <CardDescription className="flex items-center gap-2 text-muted-foreground pt-1 text-xs">
              <Clock size={14} />
              <span>{format(new Date(block.timestamp), "PPp")}</span>
            </CardDescription>
            <Button variant="ghost" size="sm" onClick={onInspect} className="opacity-0 group-hover:opacity-100 transition-opacity">
                <Search size={14} className="mr-2"/>
                Inspect
            </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default BlockCard;
