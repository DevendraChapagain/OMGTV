import type { GameKind } from "@omgtv/shared/types";

export const GAME_META: Record<
  GameKind,
  { title: string; description: string; emoji: string }
> = {
  "tic-tac-toe": {
    title: "Tic-Tac-Toe",
    description: "Take turns marking the grid. Three in a row wins.",
    emoji: "⭕",
  },
  "rock-paper-scissors": {
    title: "Rock Paper Scissors",
    description: "Pick at the same time. First to three wins.",
    emoji: "✂️",
  },
  "draw-and-guess": {
    title: "Draw & Guess",
    description: "One draws, the other guesses the word.",
    emoji: "🎨",
  },
  "would-you-rather": {
    title: "Would You Rather",
    description: "Pick between two options and see if you agree.",
    emoji: "🤔",
  },
};

export const WOULD_YOU_RATHER_QUESTIONS: { a: string; b: string }[] = [
  { a: "Always have free pizza", b: "Always have free coffee" },
  { a: "Travel to the past", b: "Travel to the future" },
  { a: "Have a pet dragon", b: "Have a pet unicorn" },
  { a: "Never use social media again", b: "Never watch movies again" },
  { a: "Be able to fly", b: "Be able to turn invisible" },
  { a: "Live by the beach", b: "Live in the mountains" },
  { a: "Always be 10 minutes early", b: "Always be 10 minutes late" },
  { a: "Only listen to music for a year", b: "Only watch series for a year" },
  { a: "Win the lottery", b: "Never need sleep" },
  { a: "Speak every language", b: "Play every instrument" },
  { a: "Have unlimited battery", b: "Have unlimited internet" },
  { a: "Eat only sweet food", b: "Eat only spicy food" },
  { a: "Live in a treehouse", b: "Live on a houseboat" },
  { a: "Have a personal chef", b: "Have a personal trainer" },
  { a: "Read every book ever written", b: "Watch every movie ever made" },
  { a: "Be famous", b: "Be the richest person alive" },
  { a: "Have no phone for a week", b: "Have no music for a month" },
  { a: "Always know what others think", b: "Always get what you want" },
  { a: "Fight one horse-sized duck", b: "Fight a hundred duck-sized horses" },
  { a: "Skip winter forever", b: "Skip summer forever" },
];

export const DRAW_WORDS: string[] = [
  "apple",
  "banana",
  "sun",
  "moon",
  "star",
  "house",
  "tree",
  "car",
  "bike",
  "boat",
  "rocket",
  "robot",
  "pizza",
  "burger",
  "ice cream",
  "cake",
  "coffee",
  "guitar",
  "camera",
  "phone",
  "clock",
  "key",
  "ladder",
  "umbrella",
  "snowman",
  "flower",
  "mountain",
  "beach",
  "cloud",
  "rainbow",
  "dragon",
  "cat",
  "dog",
  "elephant",
  "penguin",
  "fish",
  "butterfly",
  "spider",
  "ghost",
  "crown",
  "heart",
  "smile",
  "sunglasses",
  "hat",
  "shoe",
  "backpack",
  "telescope",
  "microscope",
  "hammer",
  "scissors",
  "pencil",
  "book",
  "map",
  "flag",
  "castle",
  "bridge",
  "train",
  "airplane",
  "helicopter",
  "submarine",
];

/** Deterministic word for a round so the drawer can always recover it. */
export function drawWordForRound(round: number, drawer: "host" | "guest"): string {
  const seed = round * 7 + (drawer === "host" ? 3 : 11);
  return DRAW_WORDS[seed % DRAW_WORDS.length] ?? "apple";
}

export function nextDrawWord(current: string | null): string {
  const index = current ? DRAW_WORDS.indexOf(current) : -1;
  return DRAW_WORDS[(index + 1) % DRAW_WORDS.length] ?? "apple";
}
