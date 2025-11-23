# Jokechain 🃏⛓️

Welcome to **Jokechain**, a decentralized, immutable ledger for timeless humor! This project demonstrates blockchain concepts by creating a chain of jokes, mined on the client-side and stored securely in Firebase Firestore. Each joke submitted by a user is added to a new block, which is then mined and linked to the chain.

![Jokechain Screenshot](https://i.imgur.com/your-screenshot.png) <!-- You can replace this with a real screenshot -->

## What is Jokechain?

Jokechain is a fun, educational application that showcases the fundamental principles of a blockchain:

-   **Decentralization**: While using Firestore as a central ledger, the mining and validation logic happens on each client's browser.
-   **Immutability**: Once a joke is mined and added to the chain, it's there forever (or as long as the Firestore database exists!). The integrity of the chain can be validated at any time.
-   **Proof-of-Work**: New blocks are added to the chain only after "mining" — a process of finding a hash that meets a certain difficulty requirement. This is all done using the Web Crypto API in the browser.
-   **Transparency**: All jokes on the blockchain are visible to everyone on the "Activity" page, showing the full history of the chain.

## Core Features

-   **Anonymous Authentication**: Users are automatically and anonymously signed in with Firebase Authentication to get a unique author ID.
-   **Joke Submission**: Authenticated users can submit new jokes to be added to the blockchain.
-   **Client-Side Mining**: New blocks are mined in the browser using a Proof-of-Work algorithm (SHA-256) with a dynamic difficulty.
-   **Real-time Blockchain Sync**: The app uses Firestore's real-time listeners to keep the local blockchain state synchronized across all clients.
-   **WebSocket Server**: Real-time WebSocket connection for instant updates when new blocks are mined on the chain.
-   **Blockchain Explorer**: A Solscan-inspired explorer interface to browse, search, and inspect all jokes on the blockchain.
-   **AI Joke Categorization**: Automatic joke categorization using Google AI to classify jokes by type (Pun, Dark Humor, Dad Joke, etc.).
-   **Audio Recording**: Record jokes with audio and store them on the blockchain with the text.
-   **Genesis Block**: The first block in the chain (the "Genesis Block") is automatically created if the blockchain is empty.
-   **Chain Validation**: A built-in function allows any user to validate the entire blockchain, ensuring its hashes and links are intact and untampered with.
-   **Dedicated Activity Page**: A visually appealing page to browse all the blocks currently on the Jokechain.
-   **Live Statistics Dashboard**: Real-time stats showing total blocks, average block time, categories, and more.

## Tech Stack

This project is built with a modern, robust tech stack:

-   **Framework**: [Next.js](https://nextjs.org/) (App Router)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **UI Library**: [React](https://reactjs.org/)
-   **Backend-as-a-Service**: [Firebase](https://firebase.google.com/)
    -   **Authentication**: Anonymous Sign-In
    -   **Database**: Firestore
-   **Real-time Communication**: WebSocket (ws library)
-   **AI Integration**: Google Generative AI (Genkit)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
-   **Icons**: [Lucide React](https://lucide.dev/)

## Getting Started

Follow these instructions to get a local copy of Jokechain up and running.

### Prerequisites

You will need to have the following software installed on your machine:

-   [Node.js](https://nodejs.org/en/) (v18 or newer recommended)
-   [npm](https://www.npmjs.com/get-npm) or [yarn](https://classic.yarnpkg.com/en/docs/install/)

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/lalomorales22/jokechain.git
    ```

2.  **Navigate to the project directory:**
    ```bash
    cd jokechain
    ```

3.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```

4.  **Set up Firebase:**
    -   Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project.
    -   In your new project, go to **Project Settings** > **General**.
    -   Under "Your apps", click the web icon (`</>`) to register a new web app.
    -   After registering, you will be given a `firebaseConfig` object. Copy this object.
    -   In the project's source code, navigate to `src/firebase/config.ts`.
    -   Replace the existing `firebaseConfig` object with the one you copied from your Firebase project.

5.  **Configure Firestore:**
    -   In the Firebase Console, go to the **Firestore Database** section in the left-hand menu.
    -   Click **Create database**.
    -   Start in **production mode**. You can change the security rules later.
    -   Choose a location for your database.

6.  **Configure Firebase Authentication:**
    -   In the Firebase Console, go to the **Authentication** section.
    -   Click **Get started**.
    -   On the **Sign-in method** tab, enable the **Anonymous** sign-in provider.

7.  **Set up Firestore Security Rules:**
    -   Go to the **Firestore Database** section and click on the **Rules** tab.
    -   Paste the following rules to allow public read access and authenticated write access. This is crucial for the app to function.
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
    -   Click **Publish**.

### Running the Application

Once you've completed the setup, you have multiple options to run the application:

**Option 1: Run Next.js only (without WebSocket server)**
```bash
npm run dev
# or
yarn dev
```

**Option 2: Run WebSocket server only**
```bash
npm run ws:server
# or
yarn ws:server
```

**Option 3: Run both Next.js and WebSocket server (recommended)**
```bash
npm run dev:all
# or
yarn dev:all
```

Open [http://localhost:9002](http://localhost:9002) in your browser to see the application live!

The WebSocket server runs on port 8080 by default (configurable via `WS_PORT` environment variable).

## Pages

### 🏠 Home (`/`)
Submit new jokes to the blockchain. Features include:
- Text input for jokes
- Audio recording capability
- AI-powered joke categorization
- Real-time mining with proof-of-work
- Chain validation

### 🔍 Explorer (`/explorer`)
A Solscan-inspired blockchain explorer featuring:
- Real-time statistics dashboard
- Search functionality across jokes, hashes, and categories
- Grid view of recent blocks
- Live WebSocket connection status
- Detailed block inspector with full metadata

### 📊 Activity (`/activity`)
View the complete history of the blockchain with all mined blocks.

## WebSocket API

The WebSocket server provides real-time updates for the blockchain:

### Connection
Connect to `ws://localhost:8080` (or the configured WS_URL)

### Message Types

**Client → Server:**
- `PING`: Heartbeat check
- `NEW_BLOCK`: Notify of a newly mined block
- `REQUEST_STATS`: Request current statistics

**Server → Client:**
- `CONNECTED`: Initial connection confirmation
- `PONG`: Response to PING
- `BLOCK_MINED`: Broadcast when new block is added
- `HEARTBEAT`: Periodic status update (every 30s)
- `STATS_UPDATE`: Statistics response

---

Enjoy your journey into the hilarious world of Jokechain! Feel free to contribute or fork the repository.
