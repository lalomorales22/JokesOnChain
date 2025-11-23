# JokeChain Quick Start Guide 🚀

Get JokeChain up and running in minutes!

## Prerequisites
- Node.js 18+ installed
- Firebase account (free tier works!)
- Terminal/Command Prompt

## 5-Minute Setup

### 1. Clone & Install
```bash
git clone https://github.com/lalomorales22/jokechain.git
cd jokechain
npm install
```

### 2. Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Anonymous Authentication**:
   - Go to Authentication → Sign-in method
   - Enable Anonymous
4. Create **Firestore Database**:
   - Go to Firestore Database
   - Create database (start in production mode)
5. Copy your Firebase config:
   - Go to Project Settings → General
   - Under "Your apps", add a web app
   - Copy the config object

### 3. Configure Firebase
Edit `src/firebase/config.ts` and replace with your Firebase config:
```typescript
export const firebaseConfig = {
  apiKey: "YOUR-API-KEY",
  authDomain: "YOUR-PROJECT.firebaseapp.com",
  projectId: "YOUR-PROJECT-ID",
  storageBucket: "YOUR-PROJECT.appspot.com",
  messagingSenderId: "YOUR-SENDER-ID",
  appId: "YOUR-APP-ID"
};
```

### 4. Set Firestore Rules
In Firebase Console → Firestore Database → Rules:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /joke-blocks/{jokeBlockId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

### 5. (Optional) Configure Google AI
For AI joke categorization, add your Google AI API key:
```bash
cp .env.local.example .env.local
# Edit .env.local and add your GOOGLE_API_KEY
```

### 6. Run the App
```bash
# Option A: Run everything (Next.js + WebSocket)
npm run dev:all

# Option B: Run separately (2 terminals)
# Terminal 1:
npm run dev
# Terminal 2:
npm run ws:server
```

## Access the App

- **Main App**: http://localhost:9002
- **Explorer**: http://localhost:9002/explorer
- **Activity**: http://localhost:9002/activity
- **WebSocket**: ws://localhost:8080

## First Steps

1. **Mine Your First Joke**
   - Go to http://localhost:9002
   - Type a joke in the text area
   - Click "Mine Joke"
   - Wait for the block to be mined (takes a few seconds)

2. **Explore the Blockchain**
   - Navigate to http://localhost:9002/explorer
   - See your joke in the blockchain!
   - Check the live statistics
   - Click on any block to inspect details

3. **Validate the Chain**
   - On the home page, click "Validate Chain"
   - Ensure all hashes are correct

## Features to Try

### 🎤 Record Audio Jokes
1. Click "Record Audio Joke"
2. Allow microphone access
3. Record your joke
4. Mine the block with audio attached

### 🤖 AI Categorization
- Each joke is automatically categorized by AI
- Categories: Pun, Dad Joke, Dark Humor, Observational, etc.

### 🔍 Search the Explorer
- Search by joke text, hash, category, or block number
- Real-time filtering

### 📊 Live Statistics
- Total blocks on the chain
- Average block time
- Number of joke categories
- Latest block preview

## Troubleshooting

### "No blocks in the chain"
- Wait a few seconds for the Genesis block to be created
- Check browser console for errors
- Verify Firebase connection

### WebSocket not connecting
- Make sure the WebSocket server is running (`npm run ws:server`)
- Check that port 8080 is not in use
- Set `NEXT_PUBLIC_WS_URL` in `.env.local` if needed

### AI categorization failing
- AI categorization requires a Google AI API key
- It will fall back to "Pun" if unavailable
- The app works fine without AI

### Mining takes too long
- Default difficulty is 4 (4 leading zeros)
- Adjust `MINING_DIFFICULTY` in `src/app/page.tsx`
- Lower values = faster mining

## Project Structure

```
jokechain/
├── src/
│   ├── app/                # Next.js pages
│   │   ├── page.tsx       # Home (submit jokes)
│   │   ├── explorer/      # Blockchain explorer
│   │   └── activity/      # Activity feed
│   ├── components/
│   │   ├── jokechain/     # Blockchain components
│   │   └── ui/            # UI components
│   ├── hooks/
│   │   └── use-websocket.ts  # WebSocket hook
│   ├── lib/
│   │   └── blockchain.ts  # Blockchain logic
│   └── firebase/          # Firebase config
├── server/
│   └── websocket-server.js  # WebSocket server
└── public/
    └── index.html         # Static landing page
```

## Next Steps

- Customize the UI in `src/app/`
- Adjust mining difficulty
- Add more joke categories
- Implement laughter metrics
- Deploy to production!

## Need Help?

- Check the full [README.md](README.md)
- Review Firebase setup
- Check browser console for errors
- Ensure all dependencies are installed

---

**Happy Mining! 🃏⛓️**
