'use client';

import { useState, useEffect, useCallback, type FC, useRef } from 'react';
import { type User } from 'firebase/auth';
import { collection, query, orderBy } from 'firebase/firestore';
import { useAuth, useFirestore, useUser, useCollection, initiateAnonymousSignIn, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { type IBlock, type IJokeData, mineBlock, calculateHashForBlock } from '@/lib/blockchain';
import { categorizeJoke, type JokeCategory } from '@/ai/flows/categorize-joke-flow';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ShieldCheck, ShieldAlert, Zap, Key, Mic, StopCircle } from 'lucide-react';
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';

const MINING_DIFFICULTY = 4;

const JokechainApp: FC = () => {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [jokeText, setJokeText] = useState('');
  const [isMining, setIsMining] = useState(false);
  const [isCategorizing, setIsCategorizing] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [chainIsValid, setChainIsValid] = useState<boolean | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const { toast } = useToast();

  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [hasMicPermission, setHasMicPermission] = useState<boolean | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const jokeBlocksQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const jokeBlocksCollection = collection(firestore, 'joke-blocks');
    return query(jokeBlocksCollection, orderBy('index'));
  }, [firestore]);

  const { data: blockchain, isLoading: isBlockchainLoading, error: blockchainError } = useCollection<IBlock>(jokeBlocksQuery);

  useEffect(() => {
    if (!isUserLoading && auth && !user) {
      initiateAnonymousSignIn(auth);
    }
    if(!isUserLoading && user) {
        setIsAuthReady(true);
    }
  }, [isUserLoading, user, auth]);

  useEffect(() => {
    if (blockchainError) {
      console.error("Firestore snapshot error:", blockchainError);
      toast({
        variant: "destructive",
        title: "Connection Error",
        description: "Could not sync with the blockchain.",
      });
    }
  }, [blockchainError, toast]);
  
  useEffect(() => {
    const initializeBlockchain = async () => {
        if (!isBlockchainLoading && isAuthReady && user && blockchain && blockchain.length === 0 && firestore) {
            console.log("No blocks found, creating Genesis block...");
            setIsMining(true);
            const genesisJokeText = 'What do you call a fake noodle? An Impasta!';
            let category: JokeCategory = 'Pun'; // Default
            try {
                category = await categorizeJoke(genesisJokeText);
            } catch (e) {
                console.warn("Could not categorize Genesis joke, using default.");
            }

            const genesisJokeData: IJokeData = { 
                authorId: 'genesis', 
                joke: genesisJokeText, 
                category,
                laughterVolume: 0,
                laughterDuration: 0,
                laughterScore: 0
            };

            const genesisTimestamp = new Date().toISOString();
            const genesisBlockData = { index: 0, timestamp: genesisTimestamp, jokeData: genesisJokeData, previousHash: '0', nonce: 0 };
            const genesisHash = await calculateHashForBlock(genesisBlockData);

            const genesisBlock: Omit<IBlock, 'id'> = { ...genesisBlockData, hash: genesisHash };
            const jokeBlocksCollection = collection(firestore, 'joke-blocks');
            addDocumentNonBlocking(jokeBlocksCollection, genesisBlock);
            setIsMining(false);
        }
    };
    initializeBlockchain();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBlockchainLoading, blockchain, firestore, isAuthReady, user]);

  const requestMicPermission = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setHasMicPermission(true);
    } catch (error) {
      console.error("Microphone permission denied:", error);
      setHasMicPermission(false);
      toast({
        variant: "destructive",
        title: "Microphone Access Denied",
        description: "Please enable microphone permissions in your browser settings.",
      });
    }
  };

  const startRecording = async () => {
    if (hasMicPermission === null) {
      await requestMicPermission();
    }
    if(hasMicPermission === false) return;

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorderRef.current = new MediaRecorder(stream);
    mediaRecorderRef.current.ondataavailable = (event) => {
      audioChunksRef.current.push(event.data);
    };
    mediaRecorderRef.current.onstop = () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
      setAudioBlob(audioBlob);
      audioChunksRef.current = [];
    };
    mediaRecorderRef.current.start();
    setIsRecording(true);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const getLatestBlock = (): IBlock | undefined => blockchain?.[blockchain.length - 1];

  const handleMineJoke = async () => {
    if (!jokeText.trim() && !audioBlob) {
        toast({
            variant: "destructive",
            title: "No Joke Provided",
            description: "Please write or record a joke to add to the chain.",
        });
        return;
    }
    if (!user || !blockchain || !blockchain.length || !firestore) return;

    const textToCategorize = jokeText || "Recorded joke - transcription pending";

    setIsCategorizing(true);
    let category: JokeCategory;
    try {
      category = await categorizeJoke(textToCategorize);
      toast({
        title: "AI Analysis Complete",
        description: `Joke classified as: ${category}`,
      });
    } catch (error) {
      console.error("AI categorization error:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Could not categorize the joke.",
      });
      setIsCategorizing(false);
      return;
    }
    setIsCategorizing(false);
    
    setIsMining(true);

    const jokeData: IJokeData = { 
        authorId: user.uid, 
        joke: jokeText || "Recorded joke - transcription pending", 
        category,
        laughterVolume: 0,
        laughterDuration: 0,
        laughterScore: 0,
    };

    if (audioBlob) {
        const audioDataUri = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(audioBlob);
        });
        jokeData.audioUrl = audioDataUri;
    }

    const latestBlock = getLatestBlock();
    if (!latestBlock) {
      setIsMining(false);
      return;
    }

    const newBlockIndex = latestBlock.index + 1;
    const newTimestamp = new Date().toISOString();
    
    try {
      console.log("Mining new block...");
      const newMinedBlock = await mineBlock(
          newBlockIndex,
          newTimestamp,
          jokeData,
          latestBlock.hash,
          MINING_DIFFICULTY
      );
      const jokeBlocksCollection = collection(firestore, 'joke-blocks');
      addDocumentNonBlocking(jokeBlocksCollection, newMinedBlock);
      
      setJokeText('');
      setAudioBlob(null);
      toast({
        title: "Block Mined!",
        description: "Your joke has been added to the chain.",
      });
    } catch (error) {
      console.error("Error mining block:", error);
      toast({
        variant: "destructive",
        title: "Mining Error",
        description: "Could not add your joke to the chain.",
      });
    } finally {
      setIsMining(false);
    }
  };

  const validateChain = useCallback(async () => {
    if(!blockchain || blockchain.length < 2) {
      setChainIsValid(true);
      toast({ title: "Validation", description: "Chain is valid (only Genesis block exists)." });
      return;
    }

    setIsValidating(true);
    let isValid = true;
    for (let i = 1; i < blockchain.length; i++) {
        const currentBlock = blockchain[i];
        const previousBlock = blockchain[i - 1];

        const recalculatedHash = await calculateHashForBlock(currentBlock);
        if (currentBlock.hash !== recalculatedHash) {
            console.error(`Block ${currentBlock.index} is invalid!`);
            isValid = false;
            break;
        }

        if (currentBlock.previousHash !== previousBlock.hash) {
            console.error(`Chain is broken at Block ${currentBlock.index}!`);
            isValid = false;
            break;
        }
    }
    setChainIsValid(isValid);
    setIsValidating(false);
    toast({
      title: "Validation Complete",
      description: isValid ? "The entire Jokechain is valid and secure." : "Chain is compromised! Check console for details.",
      variant: isValid ? "default" : "destructive",
    });
  }, [blockchain, toast]);

  if (isUserLoading || (!isAuthReady && !isUserLoading)) {
    return (
        <div className="flex h-full flex-col items-center justify-center bg-background text-foreground p-4 sm:p-8">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
            <p className="mt-4 text-muted-foreground">Authenticating...</p>
        </div>
    );
  }

  const isProcessing = isMining || isCategorizing;

  return (
    <div className="container flex flex-col items-center justify-center min-h-full py-10 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl sm:text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-neutral-50 to-neutral-400">
          Submit to the Jokechain
        </h1>
        <p className="text-muted-foreground mt-2 max-w-lg">Mine your timeless humor onto a decentralized, immutable ledger. Write a joke or record audio to be stored on the blockchain.</p>
      </header>
      
      {user && (
        <Card className="w-full max-w-2xl bg-transparent border-dashed">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-muted-foreground"><Key size={16} /> Your Anonymous Author ID</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-code text-accent-foreground break-all">{user.uid}</p>
          </CardContent>
        </Card>
      )}

      <Card className="w-full max-w-2xl border-border/80 shadow-2xl shadow-primary/5">
        <CardHeader>
          <CardTitle>Submit a New Joke</CardTitle>
          <CardDescription>Write your joke in the text area below. You can also optionally record audio.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="What do you call a fake noodle? An Impasta!"
            value={jokeText}
            onChange={(e) => setJokeText(e.target.value)}
            rows={4}
            disabled={isProcessing}
          />
          {hasMicPermission === false && (
            <Alert variant="destructive">
              <AlertTitle>Microphone Access Required</AlertTitle>
              <AlertDescription>
                You must allow microphone access to record a joke. Please update your browser settings.
              </AlertDescription>
            </Alert>
          )}
          <div className="flex flex-col items-center justify-center gap-4 p-4 bg-background/50 rounded-lg border-dashed border-2">
            {!isRecording && !audioBlob && (
                <Button onClick={() => void startRecording()} variant="outline">
                    <Mic className="mr-2 h-5 w-5"/>
                    Record Audio Joke (Optional)
                </Button>
            )}
             {isRecording && (
              <Button onClick={stopRecording} variant="destructive">
                  <StopCircle className="mr-2 h-5 w-5"/>
                  Stop Recording
              </Button>
            )}

            {audioBlob && !isRecording && (
                <div className='flex flex-col items-center gap-2 w-full'>
                    <audio controls src={URL.createObjectURL(audioBlob)} className="w-full" />
                    <Button onClick={() => setAudioBlob(null)} variant="ghost" size="sm" className="w-full">Remove Audio</Button>
                </div>
            )}
          </div>
          <Button onClick={() => void handleMineJoke()} className='w-full' size="lg" disabled={isProcessing || !user || isBlockchainLoading}>
            {isProcessing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Mining Block...</> : <><Zap className="mr-2 h-4 w-4" />Mine Joke</>}
          </Button>
        </CardContent>
      </Card>
      
      <div className="w-full max-w-2xl p-4 rounded-lg bg-transparent border border-dashed flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <h3 className="font-semibold text-accent-foreground">Chain Integrity</h3>
          <p className="text-sm text-muted-foreground">Verify the entire blockchain's hashes to ensure its integrity.</p>
        </div>
        <div className="flex items-center gap-3">
            <Button onClick={() => void validateChain()} variant="secondary" disabled={isValidating || isBlockchainLoading}>
              {isValidating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Validating...</> : 'Validate Chain'}
            </Button>
            {chainIsValid === true && <ShieldCheck size={24} className="text-chart-2" />}
            {chainIsValid === false && <ShieldAlert size={24} className="text-destructive" />}
        </div>
      </div>
    </div>
  );
}

export default JokechainApp;
