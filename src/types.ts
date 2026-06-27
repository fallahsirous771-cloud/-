export type PetType = 'unicorn' | 'kitten';
export type PetAccessory = 'none' | 'glasses' | 'tiara' | 'bow_tie' | 'magic_hat';

export type SkinColor = 'peach' | 'rose' | 'sun' | 'vanilla';
export type HairStyle = 'pony_tails' | 'curly' | 'short_bob' | 'long_braids';
export type HairColor = 'pink' | 'purple' | 'yellow' | 'brown';
export type Outfit = 'princess_gown' | 'rainbow_frock' | 'magician_robe' | 'sporty_hoodie';
export type AvatarAccessory = 'none' | 'princess_crown' | 'bunny_ears' | 'heart_spectacles' | 'angel_wings';

export interface CharacterAvatar {
  skinColor: SkinColor;
  hairStyle: HairStyle;
  hairColor: HairColor;
  outfit: Outfit;
  accessory: AvatarAccessory;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  unlocked: boolean;
  requirementType: 'coins' | 'completedCount' | 'level' | 'petLevel';
  requirementValue: number;
  rewardCoins: number;
}

export interface PetState {
  name: string;
  type: PetType;
  level: number;
  xp: number;
  xpNeeded: number;
  hunger: number; // 0 to 100, where 100 is full
  happiness: number; // 0 to 100
  accessory: PetAccessory;
}

export interface UserProgress {
  coins: number;
  cupcakes: number;
  level: number;
  completedCount: number;
  unlockedAccessories: PetAccessory[];
  unlockedOutfits: Outfit[];
  unlockedHairColors: HairColor[];
  unlockedCharacterAccessories: AvatarAccessory[];
  dailyStreak: number;
  lastPlayedDate: string; // YYYY-MM-DD
  avatar: CharacterAvatar;
  achievements: string[]; // unlocked achievement IDs
}

export interface MathQuestion {
  id: string;
  problem: string;
  options: number[];
  answer: number;
  visualCount?: number; // Show icons to help 8-year-olds count
  helperText?: string;
}

export interface SpellingWord {
  word: string; // e.g. "ستاره"
  hint: string; // e.g. "شب‌ها در آسمان می‌درخشد"
  scrambled: string[]; // e.g. ["ر", "ه", "ت", "س", "ا"]
  imagePrompt?: string; // used for visual decoration
}

export interface TriviaItem {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  category: 'فضا' | 'حیوانات' | 'زمین دانا' | 'بدن انسان';
}
