'use client';

import type { FC } from 'react';
import { type IBlock } from '@/lib/blockchain';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Separator } from '../ui/separator';
import { format } from 'date-fns';
import { Badge } from '../ui/badge';
import { Key, Puzzle, Hash, ChevronsRight, Clock, User, Tags, Mic, Ear, TrendingUp, Gauge } from 'lucide-react';
import { Button } from '../ui/button';

interface BlockInspectorProps {
  block: IBlock | null;
  isOpen: boolean;
  onClose: () => void;
}

const DetailRow: FC<{ label: string; value: string | number; icon: React.ReactNode; isHash?: boolean, valueClass?: string, isBadge?: boolean }> = ({ label, value, icon, isHash, valueClass, isBadge }) => (
  <div className="flex flex-col gap-1">
    <div className="text-sm text-muted-foreground flex items-center gap-2">{icon} {label}</div>
    {isBadge ? (
        <Badge variant="secondary" className={`font-code text-sm break-all w-fit ${valueClass}`}>{value}</Badge>
    ) : (
        <div className={`font-code text-sm break-all ${valueClass}`}>
            {isHash && <span className="text-muted-foreground opacity-60">0x</span>}{value}
        </div>
    )}
  </div>
);

const BlockInspector: FC<BlockInspectorProps> = ({ block, isOpen, onClose }) => {
  if (!block) return null;

  const hasAudio = !!block.jokeData.audioUrl;
  const hasMetrics = block.jokeData.laughterScore !== undefined;


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl bg-secondary border-border/60">
        <DialogHeader>
          <DialogTitle className="flex items-end gap-3">
            <span className="text-3xl font-black">Block #{block.index}</span>
            {block.index === 0 && <Badge variant="outline" className="mb-1 border-chart-3 text-chart-3">Genesis Block</Badge>}
          </DialogTitle>
          <DialogDescription>
            Detailed metadata for this block on the Jokechain.
          </DialogDescription>
        </DialogHeader>

        <Separator className="my-4 bg-border/40" />
        
        {hasAudio ? (
             <div className="p-4 my-2 rounded-lg bg-background/70 border border-input shadow-inner flex flex-col items-center gap-4">
                <p className="text-base italic text-muted-foreground self-start">"{block.jokeData.joke}"</p>
                <audio controls src={block.jokeData.audioUrl} className="w-full" />
            </div>
        ) : (
             <div className="p-6 my-4 rounded-lg bg-background/70 border border-input shadow-inner">
                <p className="text-lg italic text-foreground leading-relaxed">"{block.jokeData.joke}"</p>
            </div>
        )}


        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-foreground">
            <DetailRow label="AI-Generated Category" value={block.jokeData.category} icon={<Tags size={16} />} isBadge />
            <DetailRow label="Timestamp" value={format(new Date(block.timestamp), "MMM d, yyyy 'at' hh:mm:ss a 'UTC'")} icon={<Clock size={16}/>} />
            <DetailRow label="Nonce" value={block.nonce} icon={<Key size={16} />} />
            <DetailRow label="Author ID" value={block.jokeData.authorId} icon={<User size={16} />} />
            <DetailRow label="Hash" value={block.hash} icon={<Hash size={16} />} isHash valueClass="text-chart-1" />
            <DetailRow label="Previous Hash" value={block.previousHash} icon={<ChevronsRight size={16}/>} isHash valueClass="text-chart-2" />
        </div>

        {hasMetrics && (
            <>
                <Separator className="my-4 bg-border/40" />
                <div className='space-y-4'>
                    <h4 className='text-lg font-semibold flex items-center gap-2'><Ear size={18}/> Audience Reaction Metrics</h4>
                    <div className="grid grid-cols-3 gap-4 text-center">
                        <div className='p-4 bg-background/50 rounded-lg'>
                            <Gauge size={24} className='mx-auto text-muted-foreground'/>
                            <p className='text-2xl font-bold mt-1'>{block.jokeData.laughterVolume}dB</p>
                            <p className='text-xs text-muted-foreground'>Laughter Volume</p>
                        </div>
                        <div className='p-4 bg-background/50 rounded-lg'>
                            <Clock size={24} className='mx-auto text-muted-foreground'/>
                            <p className='text-2xl font-bold mt-1'>{block.jokeData.laughterDuration}s</p>
                            <p className='text-xs text-muted-foreground'>Laughter Duration</p>
                        </div>
                        <div className='p-4 bg-background/50 rounded-lg'>
                            <TrendingUp size={24} className='mx-auto text-muted-foreground'/>
                            <p className='text-2xl font-bold mt-1'>{block.jokeData.laughterScore}/10</p>
                            <p className='text-xs text-muted-foreground'>Overall Score</p>
                        </div>
                    </div>
                </div>
            </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default BlockInspector;

    