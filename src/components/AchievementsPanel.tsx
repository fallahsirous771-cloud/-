import React from 'react';
import { UserProgress, PetState } from '../types';
import { playLevelUp, playPop } from './SoundManager';
import { Award, Trophy, Star, Sparkles, Gift, CheckCircle2, Lock } from 'lucide-react';

interface AchievementsPanelProps {
  progress: UserProgress;
  pet: PetState;
  onUpdateProgress: (updatedProgress: Partial<UserProgress>) => void;
}

export interface ClientAchievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  colorClass: string;
  glowColor: string;
  reward: number;
  conditionMet: (progress: UserProgress, pet: PetState) => boolean;
}

export const AchievementsList: ClientAchievement[] = [
  {
    id: 'star-collector',
    title: 'ستاره‌جمع‌کن دانا ⭐️',
    description: 'جمع‌آوری ۱۰۰ سکه ستاره طلایی در طول بازی',
    emoji: '⭐',
    colorClass: 'from-amber-400 via-yellow-300 to-orange-400',
    glowColor: 'shadow-[0_0_20px_rgba(251,191,36,0.6)]',
    reward: 50,
    conditionMet: (p) => p.coins >= 100,
  },
  {
    id: 'puzzle-beginner',
    title: 'پروانه ریاضیدان 🦋',
    description: 'کامل کردن ۵ چالش هوش و حل مسائل آموزشی',
    emoji: '🦋',
    colorClass: 'from-teal-400 via-cyan-300 to-blue-400',
    glowColor: 'shadow-[0_0_20px_rgba(45,212,191,0.6)]',
    reward: 80,
    conditionMet: (p) => p.completedCount >= 5,
  },
  {
    id: 'super-girl',
    title: 'ملکه باهوش 👑',
    description: 'رسیدن به سطح ۵ جادویی دختر دانا',
    emoji: '👸',
    colorClass: 'from-pink-500 via-rose-400 to-amber-300',
    glowColor: 'shadow-[0_0_20px_rgba(244,63,94,0.6)]',
    reward: 100,
    conditionMet: (p) => p.level >= 5,
  },
  {
    id: 'pet-caretaker',
    title: 'مربی مهربان حیوانات 💖',
    description: 'غذا دادن و ارتقای پت به سطح ۲ یا بالاتر',
    emoji: '🦄',
    colorClass: 'from-fuchsia-500 via-purple-400 to-pink-400',
    glowColor: 'shadow-[0_0_20px_rgba(217,70,239,0.6)]',
    reward: 70,
    conditionMet: (_, pet) => pet.level >= 2,
  },
  {
    id: 'cupcake-hoarder',
    title: 'کاپ‌کیک‌پز نمونه 🧁',
    description: 'جمع‌آوری و نگهداری حداقل ۵ کاپ‌کیک خامه صورتی',
    emoji: '🧁',
    colorClass: 'from-pink-400 via-rose-300 to-amber-200',
    glowColor: 'shadow-[0_0_20px_rgba(244,114,182,0.6)]',
    reward: 60,
    conditionMet: (p) => p.cupcakes >= 5,
  },
  {
    id: 'island-conqueror',
    title: 'قهرمان کل کهکشان 🏆',
    description: 'کامل کردن ۱۵ چالش یا پازل کلمه‌سازی جادویی',
    emoji: '🏆',
    colorClass: 'from-yellow-400 via-amber-500 to-red-500',
    glowColor: 'shadow-[0_0_20px_rgba(245,158,11,0.6)]',
    reward: 150,
    conditionMet: (p) => p.completedCount >= 15,
  }
];

export const AchievementsPanel: React.FC<AchievementsPanelProps> = ({
  progress,
  pet,
  onUpdateProgress,
}) => {
  const claimedList = progress.achievements || [];

  const handleClaim = (achId: string, reward: number) => {
    playLevelUp(); // play beautiful melodic sound!
    
    const updatedClaimedList = [...claimedList, achId];
    onUpdateProgress({
      coins: progress.coins + reward,
      achievements: updatedClaimedList
    });
  };

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-3xl p-5 border border-white/20 shadow-2xl relative overflow-hidden text-right">
      {/* Visual top Ribbon accent */}
      <div className="absolute top-0 left-0 w-2.5 h-full bg-amber-400" />

      {/* Panel Header */}
      <div className="mb-5">
        <h3 className="text-xl font-black text-amber-300 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)] flex items-center gap-1.5 font-sans justify-end">
          <span>🏆 تالار افتخارات و مدال‌های رنگی</span>
        </h3>
        <p className="text-xs text-purple-200 mt-1 leading-relaxed">
          مدال‌های جذاب دختر دانا رو جمع‌آوری کن و به پاس پشتکارت، ستاره‌های ارزشمند هدیه بگیر!
        </p>
      </div>

      {/* Grid of Medal achievements */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {AchievementsList.map((ach) => {
          const met = ach.conditionMet(progress, pet);
          const claimed = claimedList.includes(ach.id);

          return (
            <div
              key={ach.id}
              className={`p-3.5 rounded-2xl border transition-all duration-300 relative flex gap-3 items-center ${
                claimed
                  ? 'bg-emerald-950/20 border-emerald-500/40'
                  : met
                    ? 'bg-amber-950/20 border-amber-500/50 animate-pulse-gentle ' + ach.glowColor
                    : 'bg-white/5 border-white/5 opacity-75'
              }`}
            >
              {/* Left Column: Medal Badge */}
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-md ${
                  met 
                    ? `bg-gradient-to-tr ${ach.colorClass} border-2 border-white/20 scale-105` 
                    : 'bg-purple-950/50 border border-white/10 filter grayscale opacity-60'
                }`}
              >
                {ach.emoji}
                
                {/* Locked lock overlay if condition not met */}
                {!met && (
                  <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center">
                    <Lock className="w-4 h-4 text-purple-300/80" />
                  </div>
                )}
              </div>

              {/* Middle Column: Achievement description */}
              <div className="flex-1 min-w-0">
                <h4 className={`text-xs font-black truncate ${met ? 'text-white' : 'text-purple-300'}`}>
                  {ach.title}
                </h4>
                <p className="text-[10px] text-purple-200 mt-1 leading-normal line-clamp-2">
                  {ach.description}
                </p>
                
                {/* Progress Mini Bar/Tag */}
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-[9px] bg-white/10 px-2 py-0.5 rounded-full text-amber-200 font-bold">
                    جایزه: {ach.reward} سکه ⭐
                  </span>
                  {claimed && (
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                      دریافت شد
                    </span>
                  )}
                </div>
              </div>

              {/* Right Column: Claim gift action button */}
              {met && !claimed && (
                <button
                  onClick={() => handleClaim(ach.id, ach.reward)}
                  className="px-3 py-2 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 border border-pink-400 text-white font-black text-[11px] rounded-xl shadow-lg active:scale-95 transition-all flex flex-col items-center justify-center gap-1 shrink-0 animate-bounce"
                >
                  <Gift className="w-5 h-5 text-yellow-200" />
                  <span>کادو 🎁</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
