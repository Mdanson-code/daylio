import { db } from '../config/database';

// Use CORS proxy for ZenQuotes API
const ZENQUOTES_API = 'https://api.allorigins.win/raw?url=https://zenquotes.io/api/random';

// Fallback quotes array
const FALLBACK_QUOTES = [
  { quote: 'The only way to do great work is to love what you do.', author: 'Steve Jobs' },
  { quote: 'Innovation distinguishes between a leader and a follower.', author: 'Steve Jobs' },
  { quote: 'Your time is limited, don\'t waste it living someone else\'s life.', author: 'Steve Jobs' },
  { quote: 'The future belongs to those who believe in the beauty of their dreams.', author: 'Eleanor Roosevelt' },
  { quote: 'Success is not final, failure is not fatal: it is the courage to continue that counts.', author: 'Winston Churchill' },
  { quote: 'Believe you can and you\'re halfway there.', author: 'Theodore Roosevelt' },
  { quote: 'The only impossible journey is the one you never begin.', author: 'Tony Robbins' },
  { quote: 'Focus on being productive instead of busy.', author: 'Tim Ferriss' },
  { quote: 'Don\'t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { quote: 'The way to get started is to quit talking and begin doing.', author: 'Walt Disney' },
];

export const getDailyQuote = async () => {
  try {
    // Try to fetch from ZenQuotes API with CORS proxy
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
    
    const response = await fetch(ZENQUOTES_API, { 
      signal: controller.signal,
      cache: 'no-store' // Force no caching
    });
    clearTimeout(timeoutId);
    
    const data = await response.json();
    
    if (data && data.length > 0) {
      const newQuote = {
        quote: data[0].q,
        author: data[0].a,
        cached_at: new Date().toISOString(),
      };

      // Cache the quote for offline fallback
      await db.dailyQuote.clear();
      await db.dailyQuote.add(newQuote);
      
      return newQuote;
    }
  } catch (error) {
    console.log('ZenQuotes API not available, using fallback quotes');
  }

  // Use random fallback quote
  const randomIndex = Math.floor(Math.random() * FALLBACK_QUOTES.length);
  const randomQuote = FALLBACK_QUOTES[randomIndex];
  
  const newQuote = {
    ...randomQuote,
    cached_at: new Date().toISOString(),
  };

  // Cache the fallback quote
  await db.dailyQuote.clear();
  await db.dailyQuote.add(newQuote);

  return newQuote;
};
