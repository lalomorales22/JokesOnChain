# JokeChain Architecture

This document explains the technical architecture of JokeChain.

## System Overview

JokeChain is a full-stack blockchain application built with Next.js, Firebase, and WebSockets. It demonstrates blockchain concepts through a fun, interactive joke ledger.

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   Web Browser   │◄───────►│   Next.js App    │◄───────►│    Firebase     │
│   (Frontend)    │         │   (Port 9002)    │         │   (Firestore)   │
└────────┬────────┘         └──────────────────┘         └─────────────────┘
         │                           │
         │                           │
         │                  ┌────────▼────────┐
         └─────────────────►│  WebSocket      │
                            │  Server (8080)  │
                            └─────────────────┘
```

## Core Components

### 1. Frontend (Next.js + React)

#### Pages
- **`/` (Home)**: Joke submission and mining interface
- **`/explorer`**: Blockchain explorer (Solscan-inspired)
- **`/activity`**: Historical view of all blocks

#### Key Components
- **BlockCard**: Displays individual block preview
- **BlockInspector**: Detailed block view with full metadata
- **FirebaseErrorListener**: Handles Firebase connection errors

#### Hooks
- **useWebSocket**: Manages WebSocket connection lifecycle
- **useCollection**: Firebase Firestore real-time listener
- **useAuth**: Firebase authentication state
- **use-toast**: Toast notification system

### 2. Blockchain Logic (`src/lib/blockchain.ts`)

#### Data Structures

```typescript
interface IJokeData {
  authorId: string;
  joke: string;
  category: JokeCategory;
  audioUrl?: string;
  laughterVolume?: number;
  laughterDuration?: number;
  laughterScore?: number;
}

interface IBlock {
  index: number;
  timestamp: string;
  jokeData: IJokeData;
  previousHash: string;
  hash: string;
  nonce: number;
  id?: string; // Firestore document ID
}
```

#### Mining Process

1. **Input**: New joke data + previous block hash
2. **Hashing**: SHA-256 using Web Crypto API
3. **Proof-of-Work**: Find nonce where hash starts with N zeros
4. **Validation**: Verify hash meets difficulty requirement
5. **Storage**: Save to Firestore

```typescript
async function mineBlock(
  index: number,
  timestamp: string,
  jokeData: IJokeData,
  previousHash: string,
  difficulty: number
): Promise<IBlock>
```

### 3. WebSocket Server (`server/websocket-server.js`)

#### Features
- Real-time bidirectional communication
- Automatic reconnection
- Heartbeat monitoring (30s interval)
- Message broadcasting to all clients

#### Message Protocol

**Client → Server**
```json
{
  "type": "NEW_BLOCK",
  "block": { /* IBlock */ }
}
```

**Server → Client**
```json
{
  "type": "BLOCK_MINED",
  "block": { /* IBlock */ },
  "timestamp": 1234567890
}
```

### 4. Firebase Integration

#### Firestore Collections

**`joke-blocks`**
```
{
  id: string (auto-generated)
  index: number
  timestamp: string
  jokeData: {
    authorId: string
    joke: string
    category: string
    audioUrl?: string
    laughterVolume?: number
    laughterDuration?: number
    laughterScore?: number
  }
  previousHash: string
  hash: string
  nonce: number
}
```

#### Security Rules
```javascript
match /joke-blocks/{jokeBlockId} {
  allow read: if true;  // Public read
  allow write: if request.auth != null;  // Authenticated write
}
```

#### Real-time Listeners
- Uses Firestore's `onSnapshot()` for live updates
- Automatic synchronization across all clients
- Optimistic UI updates with rollback on error

### 5. AI Integration (Google Genkit)

#### Joke Categorization Flow

```typescript
const categorizeJoke = defineFlow(
  {
    name: 'categorizeJoke',
    inputSchema: z.string(),
    outputSchema: jokeCategorySchema,
  },
  async (jokeText: string): Promise<JokeCategory> => {
    // AI-powered joke categorization
  }
);
```

**Categories**
- Pun
- Dad Joke
- Dark Humor
- Observational
- Wordplay
- Knock-Knock
- One-Liner
- Story Joke
- Anti-Joke

## Data Flow

### Mining a New Joke

```
1. User submits joke
   ↓
2. AI categorizes joke
   ↓
3. Client mines block (Proof-of-Work)
   ↓
4. Block added to Firestore
   ↓
5. Firestore triggers real-time update
   ↓
6. All clients receive new block
   ↓
7. WebSocket broadcasts notification
   ↓
8. UI updates across all connected clients
```

### Chain Validation

```
1. User clicks "Validate Chain"
   ↓
2. Iterate through all blocks
   ↓
3. For each block:
   - Recalculate hash
   - Compare with stored hash
   - Verify previousHash matches
   ↓
4. Display validation result
```

## Security Considerations

### Blockchain Security
- **SHA-256 hashing**: Cryptographically secure
- **Proof-of-Work**: Prevents spam (configurable difficulty)
- **Chain validation**: Detect tampering
- **Immutability**: Firestore write-once pattern

### Application Security
- **Firebase Auth**: Anonymous authentication
- **Firestore Rules**: Role-based access control
- **Input Validation**: Joke text sanitization
- **XSS Prevention**: React auto-escaping
- **CORS**: Configured for WebSocket

## Performance Optimizations

### Client-Side
- **React.memo**: Prevent unnecessary re-renders
- **useMemo**: Cache expensive calculations
- **useCallback**: Stable function references
- **Code splitting**: Route-based lazy loading

### Server-Side
- **Firestore indexing**: Fast queries
- **WebSocket pooling**: Efficient connections
- **Heartbeat optimization**: 30s intervals

### Mining Optimization
- **Web Workers**: (Future) Offload mining to separate thread
- **Dynamic difficulty**: Adjust based on network hashrate
- **Batch operations**: Non-blocking Firestore writes

## Deployment Architecture

### Production Setup

```
┌──────────────┐
│   Vercel     │  ← Next.js App
│ (Frontend)   │
└──────────────┘
       │
       ├─────► Firebase Hosting (Static assets)
       ├─────► Firestore (Database)
       ├─────► Firebase Auth (Authentication)
       └─────► Cloud Run (WebSocket Server)
```

### Environment Variables
```bash
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID

# WebSocket
NEXT_PUBLIC_WS_URL=wss://your-ws-server.com
WS_PORT=8080

# Google AI
GOOGLE_API_KEY
```

## Scalability

### Horizontal Scaling
- **Firestore**: Auto-scales to millions of documents
- **WebSocket**: Load balance across multiple servers
- **Next.js**: Deploy to edge network (Vercel)

### Limitations
- **Mining**: Client-side (limited by browser)
- **Firestore**: 1 write/second per document limit
- **WebSocket**: Connection limits per server

### Future Enhancements
- Server-side mining pool
- Distributed consensus mechanism
- Sharding for large chains
- Merkle tree optimization

## Testing Strategy

### Unit Tests
- Blockchain hashing functions
- Block validation logic
- AI categorization

### Integration Tests
- Firebase operations
- WebSocket communication
- End-to-end mining flow

### Performance Tests
- Mining speed benchmarks
- Firestore query performance
- WebSocket latency

## Monitoring & Observability

### Metrics to Track
- Block production rate
- Average mining time
- WebSocket connection count
- Firestore read/write operations
- Error rates

### Logging
- Mining events
- Block additions
- WebSocket connections/disconnections
- Firebase errors
- AI categorization failures

---

For more information, see the [README.md](../README.md) and [QUICKSTART.md](../QUICKSTART.md).
