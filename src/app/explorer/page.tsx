'use client';

import { useState, useEffect, useMemo, type FC } from 'react';
import { collection, query, orderBy, limit as firestoreLimit } from 'firebase/firestore';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { type IBlock } from '@/lib/blockchain';
import { useWebSocket } from '@/hooks/use-websocket';
import BlockCard from '@/components/jokechain/BlockCard';
import BlockInspector from '@/components/jokechain/BlockInspector';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Search,
  Database,
  TrendingUp,
  Clock,
  Zap,
  Activity,
  Laugh,
  Hash,
  Radio
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const BLOCKS_PER_PAGE = 12;
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080';

const ExplorerPage: FC = () => {
  const firestore = useFirestore();
  const [selectedBlock, setSelectedBlock] = useState<IBlock | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);

  const jokeBlocksQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const jokeBlocksCollection = collection(firestore, 'joke-blocks');
    return query(jokeBlocksCollection, orderBy('index', 'desc'), firestoreLimit(BLOCKS_PER_PAGE));
  }, [firestore]);

  const { data: blockchain, isLoading: isBlockchainLoading } = useCollection<IBlock>(jokeBlocksQuery);

  const { isConnected, lastMessage } = useWebSocket({
    url: WS_URL,
    onMessage: (message) => {
      console.log('WebSocket message:', message);
      if (message.type === 'BLOCK_MINED') {
        console.log('New block mined:', message.block);
      }
    },
  });

  const stats = useMemo(() => {
    if (!blockchain || blockchain.length === 0) {
      return {
        totalBlocks: 0,
        totalJokes: 0,
        latestBlock: null,
        avgBlockTime: 0,
        totalCategories: 0,
      };
    }

    const totalBlocks = blockchain.length;
    const latestBlock = blockchain[0];

    const categories = new Set(blockchain.map(b => b.jokeData.category));

    let avgBlockTime = 0;
    if (blockchain.length > 1) {
      const timeDiffs = [];
      for (let i = 0; i < blockchain.length - 1; i++) {
        const current = new Date(blockchain[i].timestamp).getTime();
        const previous = new Date(blockchain[i + 1].timestamp).getTime();
        timeDiffs.push(current - previous);
      }
      avgBlockTime = timeDiffs.reduce((a, b) => a + b, 0) / timeDiffs.length;
    }

    return {
      totalBlocks,
      totalJokes: totalBlocks,
      latestBlock,
      avgBlockTime: Math.round(avgBlockTime / 1000),
      totalCategories: categories.size,
    };
  }, [blockchain]);

  const filteredBlocks = useMemo(() => {
    if (!blockchain) return [];
    if (!searchQuery.trim()) return blockchain;

    const query = searchQuery.toLowerCase();
    return blockchain.filter(block =>
      block.jokeData.joke.toLowerCase().includes(query) ||
      block.hash.toLowerCase().includes(query) ||
      block.jokeData.category.toLowerCase().includes(query) ||
      block.index.toString().includes(query)
    );
  }, [blockchain, searchQuery]);

  const handleInspectBlock = (block: IBlock) => {
    setSelectedBlock(block);
    setIsInspectorOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <header className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-neutral-50 via-neutral-200 to-neutral-400">
                JokeChain Explorer
              </h1>
              <p className="text-muted-foreground mt-2 text-lg">
                Explore the immutable ledger of humor
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge
                variant={isConnected ? "default" : "destructive"}
                className="h-8 px-4 gap-2"
              >
                <Radio className={`h-3 w-3 ${isConnected ? 'animate-pulse' : ''}`} />
                {isConnected ? 'Live' : 'Disconnected'}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <Card className="bg-secondary/30 border-border/80">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2 text-xs">
                  <Database className="h-4 w-4" />
                  Total Blocks
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">
                  {stats.totalBlocks.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/30 border-border/80">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2 text-xs">
                  <Laugh className="h-4 w-4" />
                  Total Jokes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">
                  {stats.totalJokes.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/30 border-border/80">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2 text-xs">
                  <Clock className="h-4 w-4" />
                  Avg Block Time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">
                  {stats.avgBlockTime}s
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/30 border-border/80">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2 text-xs">
                  <TrendingUp className="h-4 w-4" />
                  Categories
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">
                  {stats.totalCategories}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/30 border-border/80">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2 text-xs">
                  <Zap className="h-4 w-4" />
                  Latest Block
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">
                  #{stats.latestBlock?.index ?? 0}
                </div>
              </CardContent>
            </Card>
          </div>

          {stats.latestBlock && (
            <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="h-5 w-5 text-primary animate-pulse" />
                      Latest Block
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Mined {formatDistanceToNow(new Date(stats.latestBlock.timestamp))} ago
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="border-primary text-primary">
                    Block #{stats.latestBlock.index}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-4 bg-background/50 rounded-lg">
                  <p className="text-base italic text-foreground">
                    "{stats.latestBlock.jokeData.joke}"
                  </p>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Hash className="h-4 w-4" />
                    <code className="font-mono text-xs">
                      {stats.latestBlock.hash.substring(0, 16)}...
                    </code>
                  </div>
                  <Badge variant="secondary">{stats.latestBlock.jokeData.category}</Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleInspectBlock(stats.latestBlock)}
                  >
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </header>

        <Separator className="bg-border/40" />

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold">Recent Blocks</h2>
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search blocks, jokes, hashes, categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {isBlockchainLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="space-y-4 text-center">
                <Activity className="h-12 w-12 animate-spin mx-auto text-primary" />
                <p className="text-muted-foreground">Loading blockchain...</p>
              </div>
            </div>
          ) : filteredBlocks.length === 0 ? (
            <Card className="bg-secondary/30 border-dashed">
              <CardContent className="py-16 text-center">
                <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {searchQuery ? 'No blocks found matching your search' : 'No blocks in the chain yet'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBlocks.map((block) => (
                <BlockCard
                  key={block.id || block.index}
                  block={block}
                  onInspect={() => handleInspectBlock(block)}
                />
              ))}
            </div>
          )}
        </div>

        {filteredBlocks.length > 0 && (
          <div className="text-center text-sm text-muted-foreground">
            Showing {filteredBlocks.length} of {stats.totalBlocks} total blocks
          </div>
        )}
      </div>

      <BlockInspector
        block={selectedBlock}
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
      />
    </div>
  );
};

export default ExplorerPage;
