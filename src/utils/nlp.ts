export type Intent = 'ADD' | 'REMOVE' | 'SEARCH' | 'CLEAR' | 'UNDO' | 'REDO' | 'TOGGLE' | 'UNKNOWN';

export interface ParsedCommand {
  intent: Intent;
  quantity: number;
  item: string;
  priceLimit?: number;
  originalText: string;
}

const NUMBER_WORDS: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, couple: 2, few: 3, dozen: 12, half: 1,
};

// Intent keyword groups
const ADD_PATTERNS = [
  /\b(add|buy|get|grab|need|want|pick up|put|throw in|toss in)\b/,
  /\bi (need|want)\b/,
  /\b(i want to buy|i need to get|let'?s get|can you add)\b/,
  /\bto (my |the )?list\b/,
];

const REMOVE_PATTERNS = [
  /\b(remove|delete|drop|take off|take out|scratch|cross off|cancel)\b/,
  /\b(don'?t need|no more|never\s?mind)\b/,
];

const SEARCH_PATTERNS = [
  /\b(find|search|look for|show me|what do you have|any|browse)\b/,
];

const CLEAR_PATTERNS = [
  /\b(clear|empty|reset|start over|wipe|clean)\b.*(list|cart|all)/,
  /\b(remove|delete) (everything|all)\b/,
];

const UNDO_PATTERNS = [
  /\b(undo|revert|take back)\b/,
];

const REDO_PATTERNS = [
  /\b(redo|repeat|do again)\b/,
];

const TOGGLE_PATTERNS = [
  /\b(check|uncheck|mark|done|complete|finish)\b/,
];

function detectIntent(text: string): Intent {
  if (CLEAR_PATTERNS.some((p) => p.test(text))) return 'CLEAR';
  if (UNDO_PATTERNS.some((p) => p.test(text))) return 'UNDO';
  if (REDO_PATTERNS.some((p) => p.test(text))) return 'REDO';
  if (TOGGLE_PATTERNS.some((p) => p.test(text))) return 'TOGGLE';
  if (REMOVE_PATTERNS.some((p) => p.test(text))) return 'REMOVE';
  if (SEARCH_PATTERNS.some((p) => p.test(text))) return 'SEARCH';
  if (ADD_PATTERNS.some((p) => p.test(text))) return 'ADD';
  return 'UNKNOWN';
}

function extractPrice(text: string): number | undefined {
  const match = text.match(
    /(?:under|less than|below|cheaper than|max|up to|no more than)\s*\$?(\d+(?:\.\d+)?)/
  );
  if (match) return parseFloat(match[1]);

  const match2 = text.match(/\$(\d+(?:\.\d+)?)/);
  if (match2) return parseFloat(match2[1]);

  return undefined;
}

function extractQuantity(text: string): { quantity: number; remaining: string } {
  // Try numeric first: "2 bottles of milk"
  const numMatch = text.match(/^(\d+)\s+/);
  if (numMatch) {
    return {
      quantity: parseInt(numMatch[1], 10),
      remaining: text.slice(numMatch[0].length),
    };
  }

  // Try word numbers: "two bottles of milk"
  const words = text.split(/\s+/);
  if (words.length > 0 && NUMBER_WORDS[words[0]] !== undefined) {
    return {
      quantity: NUMBER_WORDS[words[0]],
      remaining: words.slice(1).join(' '),
    };
  }

  return { quantity: 1, remaining: text };
}

// Strip common filler words to isolate the item name
function cleanItemName(text: string): string {
  return text
    .replace(
      /^(of|bottles? of|packs? of|boxes? of|bags? of|cans? of|gallons? of|cartons? of|jars? of|loaves? of|bunches? of|some|more|the|please|also|maybe)\s+/,
      ''
    )
    .replace(/\s+(please|thanks|thank you)$/i, '')
    .trim();
}

export function parseCommand(transcript: string): ParsedCommand {
  // Normalize
  const normalized = transcript
    .toLowerCase()
    .replace(/[^\w\s$'.]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const intent = detectIntent(normalized);
  const priceLimit = extractPrice(normalized);

  // Strip intent keywords and price phrases to get the "item" part
  let remaining = normalized
    // Remove intent verbs at start
    .replace(
      /^(add|buy|get|grab|need|want|pick up|put|throw in|toss in|remove|delete|drop|take off|take out|scratch|cross off|cancel|find|search|look for|show me|browse|i need|i want|i want to buy|i need to get|let'?s get|can you add|undo|revert|take back|redo|repeat|do again|check|uncheck|mark|done|complete|finish)\s*/,
      ''
    )
    // Remove trailing list references
    .replace(/\s*(to|from|on|off|in)\s+(my |the )?(list|cart|shopping list)\s*/g, '')
    // Remove price phrases
    .replace(
      /(?:under|less than|below|cheaper than|max|up to|no more than)\s*\$?\d+(?:\.\d+)?(?:\s*(?:dollars?|bucks?))?/g,
      ''
    )
    .replace(/\$\d+(?:\.\d+)?/g, '')
    .replace(/\b(dollars?|bucks?)\b/g, '')
    .trim();

  // Extract quantity from remaining
  const { quantity, remaining: afterQty } = extractQuantity(remaining);
  const item = cleanItemName(afterQty);

  return {
    intent: intent === 'UNKNOWN' && item ? 'ADD' : intent,
    quantity,
    item,
    priceLimit,
    originalText: transcript,
  };
}
