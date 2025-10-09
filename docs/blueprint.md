# **App Name**: Jokechain

## Core Features:

- Anonymous Authentication: Automatically sign in users anonymously using Firebase Authentication to generate a unique authorId.
- Joke Submission: Allow users to submit jokes with their authorId, which are then added to the blockchain.
- Blockchain Mining: Mine new blocks on the client-side using a proof-of-work algorithm (SHA-256 hash) with a difficulty of 4, and add them to the joke-blocks collection.
- Real-time Blockchain Sync: Use Firestore's onSnapshot to listen for updates to the joke-blocks collection and update the local state in real-time.
- Genesis Block Creation: Create a Genesis block if the joke-blocks collection is empty to bootstrap the blockchain.
- Chain Validation: Implement a function to validate the integrity of the blockchain by recalculating hashes and ensuring the chain is unbroken.
- User ID Display: Display the user's full authorId on the screen so they know their identity on the chain.

## Style Guidelines:

- Primary color: Off-white (#F5F5F5) for a clean background that provides high contrast with dark elements, focusing on readability.
- Background color: Dark slate gray (#1E293B) to establish a monochrome theme.
- Accent color: Light slate gray (#94A3B8) for interactive elements like buttons.
- Body and headline font: 'Inter', a grotesque-style sans-serif, known for its legibility and clean design, for both headers and body text.
- Use simple, outline-style icons from lucide-react to maintain the minimalist aesthetic.
- Cards with subtle borders to visually separate blocks and content sections.
- Loading/spinner animation during the mining process to provide feedback to the user.