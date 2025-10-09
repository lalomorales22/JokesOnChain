'use client';

import { type JokeCategory } from "@/ai/flows/categorize-joke-flow";

export interface IJokeData {
    authorId: string;
    joke: string; // This might become a transcription later
    category: JokeCategory;
    audioUrl?: string; // Stored as a data URI
    laughterVolume?: number; // e.g., in dB
    laughterDuration?: number; // e.g., in seconds
    laughterScore?: number; // An overall metric from 0 to 10
}

export interface IBlock {
    index: number;
    timestamp: string;
    jokeData: IJokeData;
    previousHash: string;
    hash: string;
    nonce: number;
    id?: string; // For Firestore document ID
}

// Helper to create a stable, stringified representation of joke data
function getCanonicalJokeData(jokeData: IJokeData): string {
    // Sort keys to ensure consistent JSON string output, crucial for hashing
    const sortedJokeData: Partial<IJokeData> = {};
    (Object.keys(jokeData) as Array<keyof IJokeData>).sort().forEach(key => {
        if (jokeData[key] !== undefined) {
            sortedJokeData[key] = jokeData[key];
        }
    });
    return JSON.stringify(sortedJokeData);
}


// Helper for SHA-256 hashing using the Web Crypto API
export async function calculateHashForBlock(blockData: {
    index: number,
    previousHash: string,
    timestamp: string,
    jokeData: IJokeData,
    nonce: number,
}): Promise<string> {
    const data = blockData.index + blockData.previousHash + blockData.timestamp + getCanonicalJokeData(blockData.jokeData) + blockData.nonce;
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// This function will be called to mine a new block
export async function mineBlock(
    index: number, 
    timestamp: string, 
    jokeData: IJokeData, 
    previousHash: string, 
    difficulty: number
): Promise<Omit<IBlock, 'id'>> {
    let nonce = 0;
    let hash = '';
    const difficultyPrefix = Array(difficulty + 1).join("0");

    // This loop can be intensive. In a real-world app, you might use a Web Worker.
    while (hash.substring(0, difficulty) !== difficultyPrefix) {
        nonce++;
        hash = await calculateHashForBlock({
            index,
            previousHash,
            timestamp,
            jokeData,
            nonce
        });
    }

    return {
        index,
        timestamp,
        jokeData,
        previousHash,
        hash,
        nonce,
    };
}