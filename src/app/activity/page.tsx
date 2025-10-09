'use client';

import { type FC, useState } from 'react';
import { collection, query, orderBy } from 'firebase/firestore';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { type IBlock } from '@/lib/blockchain';
import { Loader2, ArrowRight, ZoomIn, ZoomOut, MoveHorizontal } from 'lucide-react';
import BlockCard from '@/components/jokechain/BlockCard';
import BlockInspector from '@/components/jokechain/BlockInspector';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';

const ActivityPage: FC = () => {
  const firestore = useFirestore();
  const [selectedBlock, setSelectedBlock] = useState<IBlock | null>(null);
  const [scale, setScale] = useState(1);

  const jokeBlocksQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const jokeBlocksCollection = collection(firestore, 'joke-blocks');
    return query(jokeBlocksCollection, orderBy('index', 'asc'));
  }, [firestore]);

  const { data: blockchain, isLoading: isBlockchainLoading } = useCollection<IBlock>(jokeBlocksQuery);

  if (isBlockchainLoading) {
    return (
      <main className="flex h-full flex-col items-center justify-center bg-background text-foreground p-4 sm:p-8">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading On-Chain Activity...</p>
      </main>
    );
  }

  return (
    <>
      <div className="container flex flex-col items-center py-10 space-y-8 h-full">
         <header className="text-center w-full">
          <h1 className="text-4xl sm:text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-neutral-50 to-neutral-400">
            On-Chain Activity
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">The immutable, decentralized ledger of jokes. Drag to explore the Jokechain.</p>
        </header>

        <div className="w-full flex-1 flex flex-col items-center justify-center">
          {blockchain && blockchain.length > 0 ? (
            <div className="w-full overflow-x-auto py-10 cursor-grab active:cursor-grabbing">
                <div 
                  className="flex flex-row items-center gap-8 px-10 transition-transform duration-300 ease-out"
                  style={{ transform: `scale(${scale})`, transformOrigin: 'center left' }}
                >
                    {blockchain.slice().reverse().map((block, index) => (
                        <div key={block.id || block.index} className="flex flex-row items-center">
                            <BlockCard 
                                block={block} 
                                onInspect={() => setSelectedBlock(block)}
                            />
                            {index < blockchain.length - 1 && (
                                <ArrowRight size={48 * scale} className="text-border mx-8 shrink-0 transition-all" />
                            )}
                        </div>
                    ))}
                </div>
            </div>
          ) : (
              <p className="text-muted-foreground">No blocks in the chain yet. Go mine the first joke!</p>
          )}
        </div>
         <div className="fixed bottom-6 right-6 z-10 p-2 bg-background/80 backdrop-blur-sm border rounded-lg shadow-lg flex items-center gap-2">
            <ZoomOut size={20} className="text-muted-foreground"/>
            <Slider
                min={0.25}
                max={1.5}
                step={0.05}
                value={[scale]}
                onValueChange={(value) => setScale(value[0])}
                className="w-32"
            />
            <ZoomIn size={20} className="text-muted-foreground"/>
        </div>
      </div>
      
      <BlockInspector 
        block={selectedBlock}
        isOpen={!!selectedBlock}
        onClose={() => setSelectedBlock(null)}
      />
    </>
  );
};

export default ActivityPage;
