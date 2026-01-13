import { TweetData } from "../types";

export const parseCSV = (csvText: string): TweetData[] => {
  const lines = csvText.split('\n');
  const data: TweetData[] = [];
  
  // Basic CSV parser handling quoted fields specifically for tweet content
  // Skipping header row if it exists (assuming tweet_id, text, etc)
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Regex to match CSV fields, handling quoted strings
    const matches = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
    // Fallback simple split if complex regex fails or for simple lines
    // Ideally we use a library like PapaParse, but purely vanilla for this exercise:
    
    // Custom logic to extract the text content which might contain commas
    // Assuming format: 'tweet_id',text,language,type,created_at
    // The text field is usually the second one and might be quoted.
    
    try {
        const firstComma = line.indexOf(',');
        const lastCommaIndex = line.lastIndexOf(',');
        const secondToLastComma = line.lastIndexOf(',', lastCommaIndex - 1);
        const thirdToLastComma = line.lastIndexOf(',', secondToLastComma - 1);
        
        // This is a heuristic parser based on the known structure: id, text, language, type, created_at
        // It's brittle but works for standard CSV dumps without external libs
        if (firstComma > -1 && thirdToLastComma > -1) {
            const id = line.substring(0, firstComma).replace(/'/g, ''); // Remove single quotes if present
            let text = line.substring(firstComma + 1, thirdToLastComma);
            
            // Remove wrapping quotes if they exist
            if (text.startsWith('"') && text.endsWith('"')) {
                text = text.slice(1, -1).replace(/""/g, '"');
            }
            
            const remainder = line.substring(thirdToLastComma + 1).split(',');
            const type = remainder[1] || 'Tweet';
            const date = remainder[2] || '';

            data.push({
                id,
                text,
                type,
                date
            });
        }
    } catch (e) {
        // Skip malformed lines
        console.warn('Skipping malformed line', i);
    }
  }
  return data;
};

// Simple vector-less retrieval based on keyword overlap
export const retrieveContext = (query: string, knowledgeBase: TweetData[], limit: number = 20): string => {
  if (knowledgeBase.length === 0) return "";

  const queryTerms = query.toLowerCase().split(/\s+/).filter(w => w.length > 3);
  
  const scoredTweets = knowledgeBase.map(tweet => {
    let score = 0;
    const tweetLower = tweet.text.toLowerCase();
    
    // Exact phrase bonus (if query is long enough)
    if (query.length > 10 && tweetLower.includes(query.toLowerCase())) {
        score += 50;
    }

    queryTerms.forEach(term => {
      if (tweetLower.includes(term)) score += 1;
    });
    
    // Recency bias (simple heuristic: later in the file/array often means newer if sorted)
    // We assume the CSV is roughly chronological or we don't care too much about strict recency for 'relevance'
    
    return { tweet, score };
  });

  // Sort by score descending
  scoredTweets.sort((a, b) => b.score - a.score);

  // Filter out zero scores if we have enough data, otherwise keep some for style reference
  const relevant = scoredTweets.filter(item => item.score > 0).slice(0, limit);
  
  // If no relevance found, grab a few random ones for style context
  const finalTweets = relevant.length > 0 ? relevant : scoredTweets.slice(0, 5);

  return finalTweets.map(item => 
    `[${item.tweet.date}] (${item.tweet.type}): ${item.tweet.text}`
  ).join("\n---\n");
};