import React, { useState } from 'react';
import { 
  CharacterAvatar, 
  SkinColor, 
  HairStyle, 
  HairColor, 
  Outfit, 
  AvatarAccessory,
  UserProgress
} from '../types';
import { GirlAvatarRenderer } from './GirlAvatarRenderer';
import { Sparkles, Coins, Check, Lock } from 'lucide-react';
import { playPop, playCorrect, playBubbleSound } from './SoundManager';

interface AvatarCustomizerProps {
  progress: UserProgress;
  onUpdateAvatar: (newAvatar: CharacterAvatar) => void;
  onUpdateProgress: (updatedProgress: Partial<UserProgress>) => void;
}

export const AvatarCustomizer: React.FC<AvatarCustomizerProps> = ({
  progress,
  onUpdateAvatar,
  onUpdateProgress,
}) => {
  const [activeTab, setActiveTab] = useState<'skin' | 'hairstyle' | 'haircolor' | 'outfit' | 'accessory'>('skin');

  const { avatar } = progress;

  // Pricing & unlock systems for items
  const itemCosts: Record<string, { price: number; label: string }> = {
    // Outfits
    magician_robe: { price: 200, label: 'ردا جادوگر ستاره‌ای' },
    sporty_hoodie: { price: 100, label: 'هودی خرگوشی اسپرت' },
    // Accessories
    princess_crown: { price: 300, label: 'تاج ملکه رویایی' },
    bunny_ears: { price: 120, label: 'گوش خرگوش مخملی' },
    angel_wings: { price: 400, label: 'بال‌های فرشته آسمان' },
    // Hair Colors
    purple: { price: 80, label: 'یاسی جادویی' },
  };

  const isUnlocked = (category: string, itemId: string): boolean => {
    if (!itemCosts[itemId]) return true; // Default free item

    if (category === 'outfit') {
      return progress.unlockedOutfits ? progress.unlockedOutfits.includes(itemId as Outfit) : false;
    }
    if (category === 'haircolor') {
      return progress.unlockedHairColors ? progress.unlockedHairColors.includes(itemId as HairColor) : false;
    }
    if (category === 'accessory') {
      return progress.unlockedCharacterAccessories ? progress.unlockedCharacterAccessories.includes(itemId as AvatarAccessory) : false;
    }
    return true;
  };

  const buyItem = (category: 'outfit' | 'haircolor' | 'accessory', itemId: string) => {
    const costInfo = itemCosts[itemId];
    if (!costInfo) return;

    if (progress.coins < costInfo.price) {
      // Not enough coins
      alert('ستاره‌های طلایی شما کافی نیست! برای گرفتن ستاره‌های بیشتر، چالش‌های دختر دانا رو حل کن. ⭐');
      return;
    }

    playCorrect();

    // Deduct coins & Add to unlocked list
    const newCoins = progress.coins - costInfo.price;
    const update: any = { coins: newCoins };

    if (category === 'outfit') {
      update.unlockedOutfits = [...(progress.unlockedOutfits || []), itemId as Outfit];
    } else if (category === 'haircolor') {
      update.unlockedHairColors = [...(progress.unlockedHairColors || []), itemId as HairColor];
    } else if (category === 'accessory') {
      update.unlockedCharacterAccessories = [...(progress.unlockedCharacterAccessories || []), itemId as AvatarAccessory];
    }

    onUpdateProgress(update);
  };

  // Option Lists
  const skinOptions: { id: SkinColor; name: string; colorClass: string }[] = [
    { id: 'peach', name: 'هلویی ناز', colorClass: 'bg-[#ffd1b3]' },
    { id: 'rose', name: 'صورتی گلی', colorClass: 'bg-[#ffb3c1]' },
    { id: 'sun', name: 'گندمی گرم', colorClass: 'bg-[#e0a96d]' },
    { id: 'vanilla', name: 'وانیلی برفی', colorClass: 'bg-[#ffe7a3]' },
  ];

  const styleOptions: { id: HairStyle; name: string; desc: string }[] = [
    { id: 'pony_tails', name: 'دو گوشی پرنسسی', desc: 'بک‌گراند فانتزی دوطرفه مو' },
    { id: 'curly', name: 'موفرفری ابری', desc: 'فرفری‌های ملایم و حجیم دوست‌داشتنی' },
    { id: 'short_bob', name: 'چتری دخترانه عروسکی', desc: 'موهای صاف چتری با کلاس و مرتب' },
    { id: 'long_braids', name: 'گیسوباف بلند جادویی', desc: 'بافت‌های بلند طلایی با گل‌ارهای فانتزی' },
  ];

  const colorOptions: { id: HairColor; name: string; colorClass: string }[] = [
    { id: 'pink', name: 'صورتی باربی', colorClass: 'bg-[#f472b6]' },
    { id: 'purple', name: 'یاسی سلطنتی', colorClass: 'bg-[#a78bfa]' },
    { id: 'yellow', name: 'طلایی آفتاب', colorClass: 'bg-[#fbbf24]' },
    { id: 'brown', name: 'کاکائویی شکلاتی', colorClass: 'bg-[#854d0e]' },
  ];

  const outfitOptions: { id: Outfit; name: string; desc: string; emoji: string }[] = [
    { id: 'princess_gown', name: 'پیراهن ملکه ستاره‌ها', desc: 'دامن پر زرق و برق طلایی گلی', emoji: '👗' },
    { id: 'rainbow_frock', name: 'سارافون رنگین‌کمانی', desc: 'دامن نوارهای شاد موازی رنگارنگ', emoji: '🌈' },
    { id: 'magician_robe', name: 'خلعت جادویی کهکشان', desc: 'شنل بنفش تیره پر از پودر شهاب‌سنگ', emoji: '🪄' },
    { id: 'sporty_hoodie', name: 'هودی پشمی خرگوشی اسپرت', desc: 'تیپ اسپورت مدرن پررنگ ورزشی دانا', emoji: '🧥' },
  ];

  const accessoryOptions: { id: AvatarAccessory; name: string; desc: string; emoji: string }[] = [
    { id: 'none', name: 'بدون لوازم جانبی', desc: 'حالت ساده و طبیعی', emoji: '❌' },
    { id: 'princess_crown', name: 'دیهیم الماس پری‌ها', desc: 'تاج گران‌قیمت درخشان جواهرنشان طلایی', emoji: '👑' },
    { id: 'bunny_ears', name: 'تِل پشمالو گوش خرگوش', desc: 'گوش‌های خرگوشی صورتی نرم پنبه‌ای', emoji: '🐰' },
    { id: 'heart_spectacles', name: 'عینک فانتزی قلب قلبی', desc: 'فریم عینک فوق‌العاده با شیشه‌های صورتی کم‌رنگ', emoji: '👓' },
    { id: 'angel_wings', name: 'بال‌های مینیاتور فرشته', desc: 'بال‌های پرواز رویایی سپید در پس‌زمینه', emoji: '🧚‍♀️' },
  ];

  const selectValue = (category: 'skin' | 'hairstyle' | 'haircolor' | 'outfit' | 'accessory', itemId: string) => {
    playPop();
    const updated = { ...avatar };

    if (category === 'skin') updated.skinColor = itemId as SkinColor;
    if (category === 'hairstyle') updated.hairStyle = itemId as HairStyle;
    if (category === 'haircolor') updated.hairColor = itemId as HairColor;
    if (category === 'outfit') updated.outfit = itemId as Outfit;
    if (category === 'accessory') updated.accessory = itemId as AvatarAccessory;

    onUpdateAvatar(updated);
  };

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-3xl p-5 border border-white/20 shadow-2xl relative overflow-hidden text-right">
      <div className="absolute top-0 right-0 w-2.5 h-full bg-pink-500" />
      
      {/* Title */}
      <h3 className="text-xl font-black text-pink-300 drop-shadow-[0_0_8px_rgba(236,72,153,0.5)] flex items-center justify-between mb-4">
        <span className="flex items-center gap-1.5 font-sans">
          <span>👑 کمد دیواری و بوتیک جادویی من</span>
        </span>
        <span className="text-xs font-black bg-pink-500/20 text-yellow-300 border border-pink-500/30 px-3 py-1 rounded-full flex items-center gap-1">
          {progress.coins} <Coins className="w-4 h-4 text-amber-400 fill-amber-400" />
        </span>
      </h3>

      <div className="flex flex-col md:flex-row gap-5 items-center">
        {/* Left Side: Avatar Preview Floor */}
        <div className="flex flex-col items-center shrink-0">
          <div className="relative p-6 rounded-full bg-gradient-to-tr from-purple-900/60 via-pink-500/10 to-indigo-500/30 border-4 border-dashed border-pink-500/40 shadow-inner flex items-center justify-center">
            <GirlAvatarRenderer avatar={avatar} size={150} animate={true} />
            <div className="absolute -bottom-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-[10px] px-3 py-0.5 rounded-full shadow border border-white/20 select-none">
              شخصیت اختصاصی تو ✨
            </div>
          </div>
          
          <p className="text-[11px] text-purple-200 mt-4 text-center max-w-[150px] leading-relaxed">
            ستاره جمع کن و با خرید لباس و اکسسوری از کمد جادویی، زیباترین شخصیت رو بساز!
          </p>
        </div>

        {/* Right Side: Tabbed Select Panel */}
        <div className="flex-1 w-full space-y-4">
          {/* Quick Selection Mini Tab Bar */}
          <div className="grid grid-cols-5 gap-1 bg-purple-950/40 p-1.5 rounded-2xl border border-white/10 text-xs font-black text-center">
            <button
              onClick={() => { playBubbleSound(); setActiveTab('skin'); }}
              className={`py-1.5 rounded-xl transition-all ${activeTab === 'skin' ? 'bg-pink-500 text-white shadow' : 'text-purple-200 hover:text-white'}`}
            >
              پوست
            </button>
            <button
              onClick={() => { playBubbleSound(); setActiveTab('hairstyle'); }}
              className={`py-1.5 rounded-xl transition-all ${activeTab === 'hairstyle' ? 'bg-pink-500 text-white shadow' : 'text-purple-200 hover:text-white'}`}
            >
              مدل مو
            </button>
            <button
              onClick={() => { playBubbleSound(); setActiveTab('haircolor'); }}
              className={`py-1.5 rounded-xl transition-all ${activeTab === 'haircolor' ? 'bg-pink-500 text-white shadow' : 'text-purple-200 hover:text-white'}`}
            >
              رنگ مو
            </button>
            <button
              onClick={() => { playBubbleSound(); setActiveTab('outfit'); }}
              className={`py-1.5 rounded-xl transition-all ${activeTab === 'outfit' ? 'bg-pink-500 text-white shadow' : 'text-purple-200 hover:text-white'}`}
            >
              لباس
            </button>
            <button
              onClick={() => { playBubbleSound(); setActiveTab('accessory'); }}
              className={`py-1.5 rounded-xl transition-all ${activeTab === 'accessory' ? 'bg-pink-500 text-white shadow' : 'text-purple-200 hover:text-white'}`}
            >
              تِل و عینک
            </button>
          </div>

          {/* Dynamic Option Container viewport */}
          <div className="max-h-[170px] overflow-y-auto pr-1 space-y-2.5 custom-scrollbar">
            
            {/* 1. SKIN COLOR */}
            {activeTab === 'skin' && skinOptions.map((opt) => {
              const active = avatar.skinColor === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => selectValue('skin', opt.id)}
                  className={`w-full p-2 rounded-2xl flex items-center justify-between transition-all border ${
                    active 
                      ? 'bg-pink-500/20 border-pink-500 text-white' 
                      : 'bg-white/5 border-white/10 hover:bg-white/10 text-purple-100'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-full border border-white/30 ${opt.colorClass}`} />
                    <span className="text-xs font-bold">{opt.name}</span>
                  </div>
                  {active && <Check className="w-4 h-4 text-pink-400 stroke-[3]" />}
                </button>
              );
            })}

            {/* 2. HAIR STYLE */}
            {activeTab === 'hairstyle' && styleOptions.map((opt) => {
              const active = avatar.hairStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => selectValue('hairstyle', opt.id)}
                  className={`w-full p-2.5 rounded-2xl flex flex-col items-start transition-all border text-right ${
                    active 
                      ? 'bg-pink-500/20 border-pink-500 text-white' 
                      : 'bg-white/5 border-white/10 hover:bg-white/10 text-purple-100'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      👩‍🦰 {opt.name}
                    </span>
                    {active && <Check className="w-4 h-4 text-pink-400 stroke-[3]" />}
                  </div>
                  <p className="text-[10px] text-purple-300 mt-1 leading-none">{opt.desc}</p>
                </button>
              );
            })}

            {/* 3. HAIR COLOR */}
            {activeTab === 'haircolor' && colorOptions.map((opt) => {
              const active = avatar.hairColor === opt.id;
              const unlocked = isUnlocked('haircolor', opt.id);
              const cost = itemCosts[opt.id];

              return (
                <div key={opt.id} className="w-full flex gap-1 items-center">
                  <button
                    onClick={() => {
                      if (unlocked) {
                        selectValue('haircolor', opt.id);
                      }
                    }}
                    disabled={!unlocked}
                    className={`flex-1 p-2 rounded-2xl flex items-center justify-between transition-all border ${
                      !unlocked 
                        ? 'bg-purple-950/20 border-white/5 opacity-55 cursor-not-allowed'
                        : active 
                          ? 'bg-pink-500/20 border-pink-500 text-white' 
                          : 'bg-white/5 border-white/10 hover:bg-white/10 text-purple-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-6 h-6 rounded-full border border-white/30 ${opt.colorClass}`} />
                      <span className="text-xs font-bold">{opt.name}</span>
                    </div>
                    {unlocked && active && <Check className="w-4 h-4 text-pink-400 stroke-[3]" />}
                    {!unlocked && <Lock className="w-3.5 h-3.5 text-purple-400" />}
                  </button>

                  {!unlocked && cost && (
                    <button
                      onClick={() => buyItem('haircolor', opt.id)}
                      className="px-3 py-2 bg-gradient-to-r from-amber-400 to-yellow-400 text-amber-950 font-black rounded-2xl text-[10px] shadow flex items-center gap-1 shrink-0 active:scale-95"
                    >
                      <span>{cost.price}</span>
                      <Coins className="w-3 h-3 fill-amber-950 stroke-[2]" />
                    </button>
                  )}
                </div>
              );
            })}

            {/* 4. OUTFITS */}
            {activeTab === 'outfit' && outfitOptions.map((opt) => {
              const active = avatar.outfit === opt.id;
              const unlocked = isUnlocked('outfit', opt.id);
              const cost = itemCosts[opt.id];

              return (
                <div key={opt.id} className="w-full flex gap-1 items-center">
                  <button
                    onClick={() => {
                      if (unlocked) {
                        selectValue('outfit', opt.id);
                      }
                    }}
                    disabled={!unlocked}
                    className={`flex-1 p-2.5 rounded-2xl flex flex-col items-start transition-all border text-right ${
                      !unlocked 
                        ? 'bg-purple-950/20 border-white/5 opacity-55 cursor-not-allowed'
                        : active 
                          ? 'bg-pink-500/20 border-pink-500 text-white' 
                          : 'bg-white/5 border-white/10 hover:bg-white/10 text-purple-100'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-bold flex items-center gap-1.5">
                        <span className="text-lg">{opt.emoji}</span> {opt.name}
                      </span>
                      {unlocked && active && <Check className="w-4 h-4 text-pink-400 stroke-[3]" />}
                      {!unlocked && <Lock className="w-3.5 h-3.5 text-purple-400" />}
                    </div>
                    <p className="text-[10px] text-purple-300 mt-1 leading-none">{opt.desc}</p>
                  </button>

                  {!unlocked && cost && (
                    <button
                      onClick={() => buyItem('outfit', opt.id)}
                      className="px-3 py-3 bg-gradient-to-r from-amber-400 to-yellow-400 text-amber-950 font-black rounded-2xl text-[10px] h-full shadow flex items-center gap-1 shrink-0 active:scale-95"
                    >
                      <span>{cost.price}</span>
                      <Coins className="w-3 h-3 fill-amber-950 stroke-[2]" />
                    </button>
                  )}
                </div>
              );
            })}

            {/* 5. ACCESSORIES */}
            {activeTab === 'accessory' && accessoryOptions.map((opt) => {
              const active = avatar.accessory === opt.id;
              const unlocked = isUnlocked('accessory', opt.id);
              const cost = itemCosts[opt.id];

              return (
                <div key={opt.id} className="w-full flex gap-1 items-center">
                  <button
                    onClick={() => {
                      if (unlocked) {
                        selectValue('accessory', opt.id);
                      }
                    }}
                    disabled={!unlocked}
                    className={`flex-1 p-2.5 rounded-2xl flex flex-col items-start transition-all border text-right ${
                      !unlocked 
                        ? 'bg-purple-950/20 border-white/5 opacity-55 cursor-not-allowed'
                        : active 
                          ? 'bg-pink-500/20 border-pink-500 text-white' 
                          : 'bg-white/5 border-white/10 hover:bg-white/10 text-purple-100'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-bold flex items-center gap-1.5">
                        <span className="text-lg">{opt.emoji}</span> {opt.name}
                      </span>
                      {unlocked && active && <Check className="w-4 h-4 text-pink-400 stroke-[3]" />}
                      {!unlocked && <Lock className="w-3.5 h-3.5 text-purple-400" />}
                    </div>
                    <p className="text-[10px] text-purple-300 mt-1 leading-none">{opt.desc}</p>
                  </button>

                  {!unlocked && cost && (
                    <button
                      onClick={() => buyItem('accessory', opt.id)}
                      className="px-3 py-3 bg-gradient-to-r from-amber-400 to-yellow-400 text-amber-950 font-black rounded-2xl text-[10px] h-full shadow flex items-center gap-1 shrink-0 active:scale-95"
                    >
                      <span>{cost.price}</span>
                      <Coins className="w-3 h-3 fill-amber-950 stroke-[2]" />
                    </button>
                  )}
                </div>
              );
            })}

          </div>
        </div>
      </div>
    </div>
  );
};
