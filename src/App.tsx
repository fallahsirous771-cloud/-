import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Heart, 
  ShoppingBag, 
  Volume2, 
  VolumeX, 
  User, 
  Trophy, 
  Home, 
  BookOpen, 
  Palette as PaintIcon, 
  Milestone, 
  Flame, 
  HelpCircle,
  Clock
} from 'lucide-react';

import { PetState, UserProgress, PetAccessory, PetType, CharacterAvatar } from './types';
import { 
  playPop, 
  playCoin, 
  playCorrect, 
  playLevelUp, 
  playPurr, 
  playBubbleSound, 
  playWrong,
  toggleMute, 
  getMuteStatus 
} from './components/SoundManager';

import { MathForest } from './components/MathForest';
import { WordSpell } from './components/WordSpell';
import { MemoryGarden } from './components/MemoryGarden';
import { MagicPaint } from './components/MagicPaint';
import { EnglishAdventure } from './components/EnglishAdventure';
import { RewardModal } from './components/RewardModal';
import { GirlAvatarRenderer } from './components/GirlAvatarRenderer';
import { AvatarCustomizer } from './components/AvatarCustomizer';
import { AchievementsPanel } from './components/AchievementsPanel';

export default function App() {
  // --- Persistent Storage State ---
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const saved = localStorage.getItem('dana_girl_progress');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Migrations
        if (!parsed.avatar) {
          parsed.avatar = {
            skinColor: 'peach',
            hairStyle: 'pony_tails',
            hairColor: 'pink',
            outfit: 'princess_gown',
            accessory: 'none',
          };
        }
        if (!parsed.unlockedOutfits) {
          parsed.unlockedOutfits = ['princess_gown', 'rainbow_frock'];
        }
        if (!parsed.unlockedHairColors) {
          parsed.unlockedHairColors = ['pink', 'yellow', 'brown'];
        }
        if (!parsed.unlockedCharacterAccessories) {
          parsed.unlockedCharacterAccessories = ['none', 'heart_spectacles'];
        }
        if (!parsed.achievements) {
          parsed.achievements = [];
        }
        return parsed;
      }
    } catch (e) {
      console.log('Error reading progress', e);
    }
    return {
      coins: 120, // generous start coins so she can shop immediately!
      cupcakes: 3,
      level: 1,
      completedCount: 0,
      unlockedAccessories: ['none'],
      unlockedOutfits: ['princess_gown', 'rainbow_frock'],
      unlockedHairColors: ['pink', 'yellow', 'brown'],
      unlockedCharacterAccessories: ['none', 'heart_spectacles'],
      dailyStreak: 1,
      lastPlayedDate: new Date().toISOString().split('T')[0],
      avatar: {
        skinColor: 'peach',
        hairStyle: 'pony_tails',
        hairColor: 'pink',
        outfit: 'princess_gown',
        accessory: 'none',
      },
      achievements: [],
    };
  });

  const [pet, setPet] = useState<PetState>(() => {
    try {
      const saved = localStorage.getItem('dana_girl_pet');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.log('Error reading pet state', e);
    }
    return {
      name: 'پونی یارو',
      type: 'unicorn',
      level: 1,
      xp: 0,
      xpNeeded: 100,
      hunger: 70,
      happiness: 80,
      accessory: 'none',
    };
  });

  const [isMuted, setIsMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'math' | 'spell' | 'memory' | 'paint' | 'english'>('home');
  const [showShop, setShowShop] = useState(false);
  const [homeSubTab, setHomeSubTab] = useState<'pet' | 'avatar' | 'medals'>('pet');

  // Rewards overlay control state
  const [rewardModal, setRewardModal] = useState<{
    isOpen: boolean;
    coinsEarned: number;
    cupcakesEarned: number;
    xpEarned: number;
    message: string;
    isLevelUp: boolean;
  }>({
    isOpen: false,
    coinsEarned: 0,
    cupcakesEarned: 0,
    xpEarned: 0,
    message: '',
    isLevelUp: false,
  });

  // Shop item accessories list
  const shopItems = [
    { id: 'glasses' as PetAccessory, label: 'عینک قلبی دانا👓', cost: 40, icon: '👓', desc: 'یک عینک بسیار باکلاس قلبی صورتی' },
    { id: 'tiara' as PetAccessory, label: 'تاج ملکه مهربان👑', cost: 100, icon: '👑', desc: 'تاج طلایی براق جادویی پرنسس‌ها' },
    { id: 'bow_tie' as PetAccessory, label: 'پاپیون خال‌خالی🎀', cost: 30, icon: '🎀', desc: 'یک پاپیون زیبای صورتی خوشگل' },
    { id: 'magic_hat' as PetAccessory, label: 'کلاه جادوگر کهکشانی🧙‍♀️', cost: 75, icon: '🧙‍♀️', desc: 'کلاه بنفش پر از ستاره‌های نورانی' },
  ];

  // Save changes to LocalStorage
  useEffect(() => {
    localStorage.setItem('dana_girl_progress', JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem('dana_girl_pet', JSON.stringify(pet));
  }, [pet]);

  // Handle Level Upgrade for Pet on gaining xp
  const addXpToPet = (amount: number, currentProgress: UserProgress) => {
    setPet((prevPet) => {
      let newXp = prevPet.xp + amount;
      let newLevel = prevPet.level;
      let needed = prevPet.xpNeeded;
      let leveledUp = false;

      while (newXp >= needed) {
        newXp -= needed;
        newLevel += 1;
        needed = Math.floor(needed * 1.25);
        leveledUp = true;
      }

      if (leveledUp) {
        // level up feedback sound gets played in Modal but let's notify user
        setTimeout(() => {
          triggerReward(30, 2, 0, `آفرین دختر نازنینم! پت خانگی تو «${prevPet.name}» بزرگتر شد و به سطح ${newLevel} رسید! 🎉`, true);
        }, 800);
      }

      return {
        ...prevPet,
        xp: newXp,
        level: newLevel,
        xpNeeded: needed,
        happiness: Math.min(100, prevPet.happiness + 15),
      };
    });
  };

  // Sound triggering toggles
  const handleToggleMute = () => {
    const nextStatus = toggleMute();
    setIsMuted(nextStatus);
  };

  // Pet interactive actions
  const feedPet = () => {
    if (progress.cupcakes <= 0) {
      playWrong();
      alert('کاپ‌کیک نداری دختر گلم! بازی‌های مختلف رو حل کن تا کاپ‌کیک بدست بیاری! 🧁');
      return;
    }
    playBubbleSound();
    playPurr();

    setProgress((prev) => ({ ...prev, cupcakes: prev.cupcakes - 1 }));
    setPet((prev) => ({
      ...prev,
      hunger: Math.min(100, prev.hunger + 30),
      happiness: Math.min(100, prev.happiness + 15),
      xp: prev.xp + 10,
    }));
  };

  const playWithPet = () => {
    playPurr();
    setPet((prev) => ({
      ...prev,
      happiness: Math.min(100, prev.happiness + 20),
      hunger: Math.max(0, prev.hunger - 10),
    }));
  };

  // Buy accessories
  const buyAccessory = (item: typeof shopItems[0]) => {
    if (progress.unlockedAccessories.includes(item.id)) {
      // Choose it / Dress-up
      playPop();
      setPet((prev) => ({ ...prev, accessory: item.id }));
      return;
    }

    if (progress.coins < item.cost) {
      playWrong();
      alert('سکه‌ی کافی نداری دختر نازنینم! بازی‌های ریاضی، حافظه یا کلمه‌سازی رو بازی کن تا کلی سکه بگیری! 🪙');
      return;
    }

    // Buy item
    playCoin();
    setProgress((prev) => ({
      ...prev,
      coins: prev.coins - item.cost,
      unlockedAccessories: [...prev.unlockedAccessories, item.id],
    }));
    setPet((prev) => ({
      ...prev,
      accessory: item.id,
    }));
  };

  const changePetType = (newType: PetType) => {
    playPop();
    playPurr();
    setPet((prev) => ({
      ...prev,
      type: newType,
      name: newType === 'unicorn' ? 'پونی یارو' : 'پیشی ملوس',
    }));
  };

  // Game Victory Handlers
  const handleGameWin = (coins: number, cupcakes: number, xp: number, gameName: string) => {
    setProgress((prev) => {
      const nextLvlXpNeeded = prev.level * 250;
      let nextCompleted = prev.completedCount + 1;
      let nextLvl = prev.level;
      if (nextCompleted % 5 === 0) {
        nextLvl += 1;
      }
      return {
        ...prev,
        coins: prev.coins + coins,
        cupcakes: prev.cupcakes + cupcakes,
        completedCount: nextCompleted,
        level: nextLvl,
      };
    });

    addXpToPet(xp, progress);

    // Call dynamic reward presentation modal
    triggerReward(
      coins, 
      cupcakes, 
      xp, 
      `محشر بود دختر نابغه! تو با موفقیت چالش بخش «${gameName}» را به پایان رساندی و همه‌ی امتیازها را گرفتی! ✨`,
      false
    );
  };

  const triggerReward = (coins: number, cupcakes: number, xp: number, message: string, isLevelUp: boolean) => {
    setRewardModal({
      isOpen: true,
      coinsEarned: coins,
      cupcakesEarned: cupcakes,
      xpEarned: xp,
      message,
      isLevelUp,
    });
  };

  const renderPetAvatar = () => {
    const isCat = pet.type === 'kitten';
    const hasGlasses = pet.accessory === 'glasses';
    const hasTiara = pet.accessory === 'tiara';
    const hasBow = pet.accessory === 'bow_tie';
    const hasHat = pet.accessory === 'magic_hat';

    return (
      <div className="relative w-40 h-40 mx-auto flex items-center justify-center bg-gradient-to-tr from-purple-900/60 via-pink-500/20 to-purple-500/35 rounded-full border-4 border-dashed border-pink-500/50 animate-float shadow-[0_0_25px_rgba(236,72,153,0.35)]">
        {/* Underlay glow shadow */}
        <div className="absolute inset-4 bg-pink-500/20 blur-2xl rounded-full" />

        {/* Core Animal Body */}
        {isCat ? (
          <span className="text-8xl select-none filter drop-shadow-md z-10 transition-transform hover:scale-110 duration-200">
            🐱
          </span>
         ) : (
          <span className="text-8xl select-none filter drop-shadow-md z-10 transition-transform hover:scale-110 duration-200">
            🦄
          </span>
        )}

        {/* Accessory layer: Tiara */}
        {hasTiara && (
          <motion.span 
            initial={{ y: -10 }} 
            animate={{ y: 0 }} 
            className="absolute top-1 text-4xl select-none z-20 filter drop-shadow"
          >
            👑
          </motion.span>
        )}

        {/* Accessory layer: Glasses */}
        {hasGlasses && (
          <motion.span 
            initial={{ scale: 0.8 }} 
            className="absolute top-[52px] text-4xl select-none z-25 filter drop-shadow"
          >
            👓
          </motion.span>
        )}

        {/* Accessory layer: Bow tie */}
        {hasBow && (
          <motion.span 
            initial={{ scale: 0.5 }} 
            className="absolute bottom-5 text-4xl select-none z-20 filter drop-shadow"
          >
            🎀
          </motion.span>
        )}

        {/* Accessory layer: Magic Hat */}
        {hasHat && (
          <motion.span 
            initial={{ y: -15 }} 
            animate={{ y: 0 }} 
            className="absolute -top-3 text-5xl select-none z-20 filter drop-shadow"
          >
            🧙‍♀️
          </motion.span>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen py-4 px-2 md:p-6 flex flex-col justify-between max-w-lg mx-auto shadow-2xl relative border-x border-purple-900/40 bg-[#1a0b32] text-white">
      {/* Decorative starry circles overlay */}
      <div className="absolute top-10 right-10 w-44 h-44 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-10 w-44 h-44 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Main App Header (Hidden when inside full interactive game panel for maximal display space) */}
      {activeTab === 'home' && (
        <header className="bg-white/10 backdrop-blur-md rounded-3xl p-4 border border-white/20 shadow-xl flex items-center justify-between mb-4 relative overflow-hidden">
          {/* Subtle gold ribbon layout decorations */}
          <div className="absolute top-0 right-0 w-2.5 h-full bg-amber-400" />
          <div className="absolute top-0 left-0 w-2.5 h-full bg-pink-500" />

          {/* User levels */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-tr from-purple-900/60 to-pink-500/30 rounded-full border border-pink-500/40 relative flex items-center justify-center overflow-hidden shadow-md">
              <div className="scale-[0.55] translate-y-[2.5px] shrink-0">
                <GirlAvatarRenderer avatar={progress.avatar} size={60} animate={false} />
              </div>
            </div>
            <span className="w-8 h-8 bg-gradient-to-tr from-pink-400 via-pink-500 to-purple-500 text-white rounded-full flex items-center justify-center font-black text-xs border border-white/30 shadow-md font-playful shrink-0">
              {progress.level}
            </span>
            <div className="flex flex-col">
              <span className="text-[10px] text-purple-200 font-bold leading-none">مرحله شما:</span>
              <span className="text-[11px] font-black text-amber-300 font-playful">{progress.completedCount} حل چالش</span>
            </div>
          </div>

          <div className="text-center">
            <h1 className="text-xl font-black text-white font-sans tracking-wide drop-shadow-md">دخـتـر دانــا 👧</h1>
            <span className="text-[9px] bg-pink-500/20 text-pink-300 border border-pink-500/30 px-2.5 py-0.5 rounded-full font-black">نسخه رویایی ۸ ساله‌ها</span>
          </div>

          {/* Sfx sound control button */}
          <button
            onClick={handleToggleMute}
            className={`p-2.5 rounded-full border transition-all active:scale-95 ${
              isMuted ? 'bg-white/5 border-white/10 text-slate-400' : 'bg-pink-500/20 border-pink-500/40 text-pink-300 hover:bg-pink-500/30'
            }`}
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </header>
      )}

      {/* Main Core Router View content container */}
      <main className="flex-1 flex flex-col justify-center">
        {activeTab === 'home' && (
          <div className="space-y-4">
            
            {/* Home Sub-Tabs for Girls' Avatar Dress Up, Pet Care, and Medals/Achievements */}
            <div className="grid grid-cols-3 gap-2 bg-purple-950/45 p-1.5 rounded-2xl border border-white/10 text-[11px] font-black text-center shadow-lg">
              <button
                onClick={() => { playBubbleSound(); setHomeSubTab('pet'); }}
                className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  homeSubTab === 'pet' 
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white font-extrabold shadow-[0_0_15px_rgba(236,72,153,0.4)] border border-pink-400/30' 
                    : 'text-purple-200 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>🦄</span>
                <span>پت جادویی</span>
              </button>
              
              <button
                onClick={() => { playBubbleSound(); setHomeSubTab('avatar'); }}
                className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  homeSubTab === 'avatar' 
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white font-extrabold shadow-[0_0_15px_rgba(236,72,153,0.4)] border border-pink-400/30' 
                    : 'text-purple-200 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>👸</span>
                <span>اتاق پرو دانا</span>
              </button>

              <button
                onClick={() => { playBubbleSound(); setHomeSubTab('medals'); }}
                className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  homeSubTab === 'medals' 
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white font-extrabold shadow-[0_0_15px_rgba(236,72,153,0.4)] border border-pink-400/30' 
                    : 'text-purple-200 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>🏆</span>
                <span>مدال‌ها</span>
              </button>
            </div>

            {/* Sub-Tab Conditional Content Rendering */}
            <AnimatePresence mode="wait">
              {homeSubTab === 'pet' && (
                <motion.div
                  key="pet"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-4"
                >
                  {/* Companion Virtual Pet Container Card */}
                  <section className="bg-white/10 backdrop-blur-md rounded-3xl p-5 border border-white/20 shadow-xl relative overflow-hidden">
                    <div className="absolute -top-3.5 -left-3.5 w-10 h-10 bg-gradient-to-tr from-amber-400 to-yellow-300 rounded-full flex items-center justify-center text-xs shadow-md select-none animate-bounce">
                      🌈
                    </div>
                    <h3 className="text-center text-sm font-black text-purple-200 mb-2 leading-none flex items-center justify-center gap-1">
                      <span>همدم جادویی تو:</span>
                      <span className="text-pink-300 drop-shadow-[0_0_8px_rgba(236,72,153,0.5)]">{pet.name}</span>
                      <span className="text-xs font-semibold bg-pink-500/20 text-pink-300 border border-pink-500/30 px-2 py-0.5 rounded-full">سطح {pet.level}</span>
                    </h3>

                    {/* Display Pet Character */}
                    {renderPetAvatar()}

                    {/* Feed and Pet Interactions */}
                    <div className="flex gap-2 justify-center mt-4">
                      <button
                        id="pet-feed-btn"
                        onClick={feedPet}
                        title="غذا دادن با کاپ‌کیک طلایی"
                        className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-full text-xs font-black shadow-lg border-b-2 border-rose-700 active:scale-95 transition-all flex items-center gap-1.5"
                      >
                        🧁 غذا دادن ({progress.cupcakes})
                      </button>
                      <button
                        id="pet-caress-btn"
                        onClick={playWithPet}
                        title="نوازش و بازی کردن"
                        className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-full text-xs font-black shadow-lg border-b-2 border-indigo-800 active:scale-95 transition-all flex items-center gap-1.5"
                      >
                        ✨ نوازش کردنش
                      </button>
                      <button
                        id="tab-toggle-shop"
                        onClick={() => {
                          playPop();
                          setShowShop(!showShop);
                        }}
                        className={`px-4 py-2 rounded-full text-xs font-black shadow-lg border-b-2 transition-all flex items-center gap-1.5 ${
                          showShop 
                            ? 'bg-purple-900 border-purple-950 text-purple-200' 
                            : 'bg-gradient-to-r from-amber-400 to-yellow-400 text-amber-950 border-amber-600 hover:brightness-105'
                        }`}
                      >
                        🛍️ کمد لباس پت
                      </button>
                    </div>

                    {/* Status parameters */}
                    <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/10">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[11px] font-bold text-purple-200">
                          <span>سیری پت:</span>
                          <span className="text-pink-300">{pet.hunger}%</span>
                        </div>
                        <div className="w-full bg-purple-950/50 h-2 rounded-full overflow-hidden border border-white/5">
                          <div className="bg-gradient-to-r from-pink-500 to-rose-400 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(244,63,94,0.6)]" style={{ width: `${pet.hunger}%` }} />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[11px] font-bold text-purple-200">
                          <span>خوشحالی پت:</span>
                          <span className="text-purple-300">{pet.happiness}%</span>
                        </div>
                        <div className="w-full bg-purple-950/50 h-2 rounded-full overflow-hidden border border-white/5">
                          <div className="bg-gradient-to-r from-purple-500 to-indigo-400 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(168,85,247,0.6)]" style={{ width: `${pet.happiness}%` }} />
                        </div>
                      </div>
                    </div>

                    {/* Choose Pet Animal Category buttons */}
                    <div className="flex justify-center gap-3 mt-3 pt-3 border-t border-white/10 text-[10px] text-purple-300">
                      <span>تغییر حیوان جادویی: </span>
                      <button 
                        onClick={() => changePetType('unicorn')} 
                        className={`px-2 py-0.5 rounded transition-all ${pet.type === 'unicorn' ? 'bg-pink-500/30 text-pink-300 font-bold border border-pink-500/40' : 'hover:text-pink-300'}`}
                      >
                        🦄 اسب تک‌شاخ
                      </button>
                      <button 
                        onClick={() => changePetType('kitten')} 
                        className={`px-2 py-0.5 rounded transition-all ${pet.type === 'kitten' ? 'bg-purple-500/30 text-purple-300 font-bold border border-purple-500/40' : 'hover:text-pink-300'}`}
                      >
                        🐱 گربه کوچولو
                      </button>
                    </div>
                  </section>

                  {/* shop overlay view list */}
                  <AnimatePresence>
                    {showShop && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-purple-950/60 border border-white/20 rounded-3xl p-4 overflow-hidden relative shadow-lg text-white"
                      >
                        <h4 className="text-sm font-black text-pink-300 drop-shadow-[0_0_8px_rgba(236,72,153,0.5)] mb-3 flex items-center justify-between">
                          <span>🛍️ بوتیک کلاه‌های جادویی پت</span>
                          <span className="text-xs bg-pink-500/20 text-yellow-300 border border-pink-500/30 px-3 py-1 rounded-full font-black">🪙 سکه‌های تو: {progress.coins}</span>
                        </h4>
                        
                        <div className="grid grid-cols-2 gap-3">
                          {shopItems.map((item) => {
                            const isUnlocked = progress.unlockedAccessories.includes(item.id);
                            const isEquipped = pet.accessory === item.id;
                            
                            return (
                              <div 
                                key={item.id} 
                                className={`border rounded-2xl p-2.5 flex flex-col justify-between shadow-md transition-all ${
                                  isEquipped ? 'border-pink-500 bg-pink-500/20' : 'border-white/10 hover:border-white/20'
                                }`}
                              >
                                <div className="flex items-center gap-1.5 mb-1 text-right">
                                  <span className="text-2xl shrink-0">{item.icon}</span>
                                  <div className="flex flex-col text-right">
                                    <span className="text-xs font-black text-white leading-tight">{item.label}</span>
                                    <span className="text-[9px] text-purple-300">{item.desc}</span>
                                  </div>
                                </div>

                                <button
                                  onClick={() => buyAccessory(item)}
                                  className={`w-full py-1.5 mt-2 rounded-xl text-[11px] font-black transition-all ${
                                    isEquipped
                                      ? 'bg-pink-500/30 text-pink-300 border border-pink-500/40 cursor-default'
                                      : isUnlocked
                                      ? 'bg-purple-600 text-white hover:bg-purple-700'
                                      : 'bg-gradient-to-r from-amber-400 to-yellow-400 text-amber-950 hover:brightness-105 flex items-center justify-center gap-1 shadow-sm'
                                  }`}
                                >
                                  {isEquipped ? 'پوشیده شده 👑' : isUnlocked ? 'پوشیدن لباس ✨' : `خرید بـا ${item.cost} سکه 🪙`}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* Character Doll Avatar Dress-Up Customizer Tab */}
              {homeSubTab === 'avatar' && (
                <motion.div
                  key="avatar"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                >
                  <AvatarCustomizer 
                    progress={progress} 
                    onUpdateAvatar={(newAv) => {
                      setProgress(prev => ({
                        ...prev,
                        avatar: newAv
                      }));
                    }} 
                    onUpdateProgress={(updatedProperties) => {
                      setProgress(prev => ({
                        ...prev,
                        ...updatedProperties
                      }));
                    }}
                  />
                </motion.div>
              )}

              {/* Achievements Trophies & Medals Tab */}
              {homeSubTab === 'medals' && (
                <motion.div
                  key="medals"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                >
                  <AchievementsPanel 
                    progress={progress} 
                    pet={pet} 
                    onUpdateProgress={(updatedProperties) => {
                      setProgress(prev => ({
                        ...prev,
                        ...updatedProperties
                      }));
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* 2. List of Interactive Challenges / Buttons */}
            <section className="space-y-3">
              <h3 className="text-xs font-black text-pink-700 mr-2 uppercase tracking-wide">🕹️ بازی‌ها و سرزمین‌های تفریحی خلاقانه:</h3>

              <div className="grid grid-cols-2 gap-3">
                {/* Math Forest */}
                <button
                  id="tab-math"
                  onClick={() => {
                    playPop();
                    setActiveTab('math');
                  }}
                  className="bg-white hover:bg-gradient-to-tr hover:from-emerald-50 hover:to-white p-4 rounded-3xl border-2 border-emerald-200 text-right shadow-sm active:scale-95 transition-all flex flex-col justify-between h-28 relative group"
                >
                  <span className="absolute top-2 left-2 text-2xl group-hover:scale-110 transition-all">🌿</span>
                  <div className="font-extrabold text-emerald-700 text-sm">جنگل جادویی اعداد</div>
                  <p className="text-[9.5px] text-slate-400 mt-1">آموزش ریاضی شیرین به همراه راهنماهای تصویری میوه‌ای!</p>
                  <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold w-fit mt-1 self-end">بازی کن 🎮</span>
                </button>

                {/* Spell words Persian */}
                <button
                  id="tab-spell"
                  onClick={() => {
                    playPop();
                    setActiveTab('spell');
                  }}
                  className="bg-white hover:bg-gradient-to-tr hover:from-purple-50 hover:to-white p-4 rounded-3xl border-2 border-purple-200 text-right shadow-sm active:scale-95 transition-all flex flex-col justify-between h-28 relative group"
                >
                  <span className="absolute top-2 left-2 text-2xl group-hover:scale-110 transition-all">🔮</span>
                  <div className="font-extrabold text-purple-700 text-sm">جادوی واژه‌ها</div>
                  <p className="text-[9.5px] text-slate-400 mt-1">ساخت بازی کلمه‌سازی فارسی با حروف حبابی شکل رنگی!</p>
                  <span className="text-[9px] bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full font-bold w-fit mt-1 self-end">بازی کن 🎮</span>
                </button>

                {/* English adventure */}
                <button
                  id="tab-english"
                  onClick={() => {
                    playPop();
                    setActiveTab('english');
                  }}
                  className="bg-white hover:bg-gradient-to-tr hover:from-sky-50 hover:to-white p-4 rounded-3xl border-2 border-sky-200 text-right shadow-sm active:scale-95 transition-all flex flex-col justify-between h-28 relative group"
                >
                  <span className="absolute top-2 left-2 text-2xl group-hover:scale-110 transition-all">🇬🇧</span>
                  <div className="font-extrabold text-sky-700 text-sm">کلبه انگلیسی دانا</div>
                  <p className="text-[9.5px] text-slate-400 mt-1">یادگیری کلمات انگلیسی با پخش صدای تلفظ صوتی واقعی!</p>
                  <span className="text-[9px] bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full font-bold w-fit mt-1 self-end font-playful">ENGLISH 🇬🇧</span>
                </button>

                {/* Memory Game Garden */}
                <button
                  id="tab-memory"
                  onClick={() => {
                    playPop();
                    setActiveTab('memory');
                  }}
                  className="bg-white hover:bg-gradient-to-tr hover:from-pink-50 hover:to-white p-4 rounded-3xl border-2 border-pink-200 text-right shadow-sm active:scale-95 transition-all flex flex-col justify-between h-28 relative group"
                >
                  <span className="absolute top-2 left-2 text-2xl group-hover:scale-110 transition-all">🌸</span>
                  <div className="font-extrabold text-pink-700 text-sm">باغچه حافظه خندان</div>
                  <p className="text-[9.5px] text-slate-400 mt-1">تطبیق کارت‌های زیبا برای قوی‌تر کردن مغز متفکرت!</p>
                  <span className="text-[9px] bg-pink-100 text-pink-800 px-2 py-0.5 rounded-full font-bold w-fit mt-1 self-end">بازی کن 🎮</span>
                </button>
              </div>

              {/* Big Creative Drawing Banner button */}
              <button
                id="tab-paint"
                onClick={() => {
                  playPop();
                  setActiveTab('paint');
                }}
                className="w-full bg-gradient-to-r from-amber-400 via-rose-400 to-indigo-400 text-white p-4 rounded-3xl border-2 border-amber-300 text-right shadow-md active:scale-95 transition-all flex justify-between items-center group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10 flex flex-col">
                  <div className="font-black text-lg text-amber-950 flex items-center gap-1.5">
                    <span>🎨 کارگاه نقاشی مگنتی و اکلیلی جادویی</span>
                    <Sparkles className="w-5 h-5 text-amber-200 animate-bounce" />
                  </div>
                  <p className="text-xs text-slate-900/80 font-bold mt-1">قلموهای جادویی اکلیلی به همراه استیکر‌های مگنتی پونی و پری دریایی!</p>
                </div>
                <span className="text-4xl filter drop-shadow group-hover:rotate-12 transition-transform">🎨</span>
              </button>
            </section>
          </div>
        )}

        {/* Challenge game displays */}
        {activeTab === 'math' && (
          <MathForest 
            onBack={() => setActiveTab('home')}
            onWin={(coins, cup, xp) => handleGameWin(coins, cup, xp, 'جنگل جادویی اعداد')}
          />
        )}

        {activeTab === 'spell' && (
          <WordSpell 
            onBack={() => setActiveTab('home')}
            onWin={(coins, cup, xp) => handleGameWin(coins, cup, xp, 'جادوی کلمات فارسی')}
          />
        )}

        {activeTab === 'english' && (
          <EnglishAdventure 
            onBack={() => setActiveTab('home')}
            onWin={(coins, cup, xp) => handleGameWin(coins, cup, xp, 'کلبه واژه‌های انگلیسی')}
          />
        )}

        {activeTab === 'memory' && (
          <MemoryGarden 
            onBack={() => setActiveTab('home')}
            onWin={(coins, cup, xp) => handleGameWin(coins, cup, xp, 'باغچه حافظه')}
          />
        )}

        {activeTab === 'paint' && (
          <MagicPaint 
            onBack={() => setActiveTab('home')}
            onWin={(coins, cup, xp) => handleGameWin(coins, cup, xp, 'کارگاه نقاشی دیواری')}
          />
        )}
      </main>

      {/* Persistent Beautiful Footer - including creator Syrus Fallah credit inside */}
      {activeTab === 'home' && (
        <footer className="mt-6 text-center select-none bg-white/5 backdrop-blur-md p-4 rounded-3xl border border-white/15 shadow-xl">
          <div className="flex justify-center gap-4 mb-2 text-purple-200 font-bold font-playful text-xs">
            <span className="flex items-center gap-1">🪙 سکه ستاره: <b className="text-amber-400">{progress.coins}</b></span>
            <span className="flex items-center gap-1">🧁 کاپ‌کیک: <b className="text-pink-400">{progress.cupcakes}</b></span>
            <span className="flex items-center gap-1">⭐ پت جادویی: <b className="text-purple-300">لول {pet.level}</b></span>
          </div>

          <div className="w-full h-px bg-white/10 my-2" />

          <p className="text-[10px] text-pink-300 leading-relaxed font-black">
            🌸 طراحی شده با عشق ویژه دختران باهوش، خلاق و مستعد ایران زمین 🌸
          </p>
          <p className="text-xs text-purple-200 font-extrabold mt-1">
            طراح و برنامه‌نویس خلاق: <span className="underline underline-offset-4 decoration-amber-400 text-yellow-300 font-black">سیروس فلاح</span>
          </p>
        </footer>
      )}

      {/* Rewards global presentation overlay modal */}
      <RewardModal
        isOpen={rewardModal.isOpen}
        onClose={() => setRewardModal(prev => ({ ...prev, isOpen: false }))}
        coinsEarned={rewardModal.coinsEarned}
        cupcakesEarned={rewardModal.cupcakesEarned}
        xpEarned={rewardModal.xpEarned}
        message={rewardModal.message}
        isLevelUp={rewardModal.isLevelUp}
      />
    </div>
  );
}
