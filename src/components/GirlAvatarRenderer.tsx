import React from 'react';
import { CharacterAvatar } from '../types';

interface GirlAvatarRendererProps {
  avatar: CharacterAvatar;
  size?: number; // width and height
  animate?: boolean;
}

export const GirlAvatarRenderer: React.FC<GirlAvatarRendererProps> = ({
  avatar,
  size = 180,
  animate = true,
}) => {
  const { skinColor, hairStyle, hairColor, outfit, accessory } = avatar;

  // Color Mapping
  const skinHEX = {
    peach: '#ffd1b3',
    rose: '#ffb3c1',
    sun: '#e0a96d',
    vanilla: '#ffe7a3',
  }[skinColor];

  const hairHEX = {
    pink: '#f472b6',
    purple: '#a78bfa',
    yellow: '#fbbf24',
    brown: '#854d0e',
  }[hairColor];

  const dressColors = {
    princess_gown: { main: '#fb7185', trim: '#facc15' },
    rainbow_frock: { main: '#38bdf8', trim: '#f472b6' },
    magician_robe: { main: '#6d28d9', trim: '#a78bfa' },
    sporty_hoodie: { main: '#10b981', trim: '#ffffff' },
  }[outfit];

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative select-none flex items-center justify-center ${animate ? 'animate-float' : ''}`}
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-xl"
      >
        {/* BACKGROUND GLOW */}
        <circle cx="100" cy="110" r="75" fill="url(#avatarGlow)" opacity="0.3" />

        <defs>
          <radialGradient id="avatarGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#1a0b32" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ANGEL WINGS ACCESSORY (renders behind body) */}
        {accessory === 'angel_wings' && (
          <g className="animate-pulse-gentle">
            {/* Left Wing */}
            <path
              d="M60 110 C20 100, 10 130, 40 145 C50 150, 65 140, 65 130 Z"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            <path
              d="M50 115 C30 110, 20 130, 40 138"
              stroke="#e2e8f0"
              strokeWidth="1.5"
            />
            {/* Right Wing */}
            <path
              d="M140 110 C180 100, 190 130, 160 145 C150 150, 135 140, 135 130 Z"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            <path
              d="M150 115 C170 110, 180 130, 160 138"
              stroke="#e2e8f0"
              strokeWidth="1.5"
            />
          </g>
        )}

        {/* BACK HAIR (For long braids or curly) */}
        {hairStyle === 'long_braids' && (
          <g>
            {/* Left braid */}
            <path
              d="M55 90 C45 110, 40 130, 45 160 C50 162, 55 162, 58 150 C55 130, 60 110, 65 90 Z"
              fill={hairHEX}
            />
            {/* Right braid */}
            <path
              d="M145 90 C155 110, 160 130, 155 160 C150 162, 145 162, 142 150 C145 130, 140 110, 135 90 Z"
              fill={hairHEX}
            />
            {/* Cute pink ribbons on braids */}
            <circle cx="48" cy="150" r="5" fill="#f43f5e" />
            <circle cx="152" cy="150" r="5" fill="#f43f5e" />
          </g>
        )}

        {hairStyle === 'pony_tails' && (
          <g>
            {/* Left ponytail */}
            <path
              d="M58 70 C30 65, 25 90, 40 105 C45 108, 55 100, 58 90 Z"
              fill={hairHEX}
            />
            {/* Right ponytail */}
            <path
              d="M142 70 C170 65, 175 90, 160 105 C155 108, 145 100, 142 90 Z"
              fill={hairHEX}
            />
            {/* Ribbons */}
            <path d="M54 75 Q58 83 55 86" stroke="#fb7185" strokeWidth="3" />
            <path d="M146 75 Q142 83 145 86" stroke="#fb7185" strokeWidth="3" />
          </g>
        )}

        {hairStyle === 'curly' && (
          <g>
            {/* Giant curly hair backdrop clouds */}
            <circle cx="65" cy="80" r="32" fill={hairHEX} />
            <circle cx="135" cy="80" r="32" fill={hairHEX} />
            <circle cx="100" cy="65" r="34" fill={hairHEX} />
            <circle cx="50" cy="110" r="24" fill={hairHEX} />
            <circle cx="150" cy="110" r="24" fill={hairHEX} />
          </g>
        )}

        {/* CORE BODY/NECK AND DRESSES */}
        {/* Neck */}
        <rect x="92" y="115" width="16" height="20" fill={skinHEX} rx="4" />

        {/* Dress/Body Outfit Layer */}
        {outfit === 'princess_gown' && (
          <g>
            {/* Gown skirt */}
            <path
              d="M75 125 L125 125 L155 190 Q100 198 45 190 Z"
              fill={dressColors.main}
            />
            {/* Collar/Trim */}
            <path
              d="M75 125 C90 135, 110 135, 125 125 L115 145 L85 145 Z"
              fill={dressColors.trim}
            />
            {/* Sparkling stars on gown */}
            <path d="M70 160 L73 163 L76 160 L73 157 Z" fill="#ffffff" />
            <path d="M130 170 L132 172 L134 170 L132 168 Z" fill="#ffffff" />
            <path d="M100 175 L103 178 L106 175 L103 172 Z" fill="#ffffff" />
            {/* Puffy shoulders */}
            <circle cx="75" cy="130" r="12" fill={dressColors.trim} />
            <circle cx="125" cy="130" r="12" fill={dressColors.trim} />
          </g>
        )}

        {outfit === 'rainbow_frock' && (
          <g>
            {/* Rainbow dress block */}
            <path
              d="M75 125 L125 125 L148 185 L52 185 Z"
              fill="#fb7185" // pink bottom layer
            />
            {/* Colored horizontal stripes */}
            <path d="M78 128 L122 128 L126 142 L74 142 Z" fill="#eab308" />
            <path d="M74 142 L126 142 L132 156 L68 156 Z" fill="#3b82f6" />
            <path d="M68 156 L132 156 L138 170 L62 170 Z" fill="#a855f7" />
            <path d="M62 170 L138 170 L144 185 L56 185 Z" fill="#10b981" />
            {/* Cute bowtie in the center */}
            <path d="M90 135 C80 130, 80 145, 90 140 C100 145, 100 130, 90 135" fill="#f43f5e" />
          </g>
        )}

        {outfit === 'magician_robe' && (
          <g>
            {/* Magician stardust robe */}
            <path
              d="M75 125 L125 125 L150 190 L50 190 Z"
              fill={dressColors.main}
            />
            {/* Golden Star pendant */}
            <path
              d="M85 125 L115 125 L100 145 Z"
              fill={dressColors.trim}
            />
            <polygon points="100,132 102,137 107,137 103,140 105,145 100,142 95,145 97,140 93,137 98,137" fill="#facc15" />
            {/* Robe Sleves */}
            <path d="M75 125 Q55 145, 45 160 L55 165 Z" fill={dressColors.main} />
            <path d="M125 125 Q145 145, 155 160 L145 165 Z" fill={dressColors.main} />
          </g>
        )}

        {outfit === 'sporty_hoodie' && (
          <g>
            {/* Sporty comfy neon hoodie */}
            <path
              d="M72 122 L128 122 L140 185 Q100 190 60 185 Z"
              fill={dressColors.main}
              stroke="#047857"
              strokeWidth="2"
            />
            {/* Cute bear badge in the center */}
            <circle cx="100" cy="155" r="10" fill="#fecdd3" />
            <circle cx="94" cy="148" r="4" fill="#fecdd3" />
            <circle cx="106" cy="148" r="4" fill="#fecdd3" />
            <circle cx="100" cy="155" r="2" fill="#e11d48" />
            {/* Draw hoodie collar and strings */}
            <path d="M85 122 C90 135, 110 135, 115 122" stroke="#ffffff" strokeWidth="3" fill="none" />
            <line x1="93" y1="132" x2="93" y2="152" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
            <line x1="107" y1="132" x2="107" y2="152" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {/* THE GIRL'S FACE */}
        <circle cx="100" cy="90" r="35" fill={skinHEX} />

        {/* BLUSHING CHEEKS */}
        <circle cx="75" cy="98" r="6" fill="#f43f5e" opacity="0.45" />
        <circle cx="125" cy="98" r="6" fill="#f43f5e" opacity="0.45" />

        {/* EYES (Sparkly anime design for girls) */}
        <g>
          {/* Left Eye */}
          <ellipse cx="80" cy="90" rx="5" ry="7" fill="#1e1b4b" />
          <circle cx="78" cy="87" r="2" fill="#ffffff" />
          <circle cx="81" cy="92" r="1" fill="#ffffff" />
          {/* Left Eyelashes */}
          <path d="M74 85 Q78 81 83 83" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" fill="none" />

          {/* Right Eye */}
          <ellipse cx="120" cy="90" rx="5" ry="7" fill="#1e1b4b" />
          <circle cx="118" cy="87" r="2" fill="#ffffff" />
          <circle cx="121" cy="92" r="1" fill="#ffffff" />
          {/* Right Eyelashes */}
          <path d="M126 85 Q122 81 117 83" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </g>

        {/* SMILE */}
        <path
          d="M93 103 Q100 112 107 103"
          stroke="#e11d48"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* FRONT HAIR/BANGS (Renders in front of face) */}
        {hairStyle === 'short_bob' && (
          <g>
            {/* Bob haircut sides */}
            <path
              d="M62 82 C55 100, 58 115, 62 120"
              stroke={hairHEX}
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M138 82 C145 100, 142 115, 138 120"
              stroke={hairHEX}
              strokeWidth="10"
              strokeLinecap="round"
            />
            {/* Front Bangs */}
            <path
              d="M65 75 Q100 50, 135 75 C125 78, 115 75, 105 82 C98 83, 90 75, 80 82 C74 78, 70 80, 65 75 Z"
              fill={hairHEX}
            />
          </g>
        )}

        {hairStyle === 'pony_tails' && (
          <g>
            {/* Clean side locks */}
            <path d="M64 85 C61 95, 62 105, 65 110" stroke={hairHEX} strokeWidth="6" strokeLinecap="round" />
            <path d="M136 85 C139 95, 138 105, 135 110" stroke={hairHEX} strokeWidth="6" strokeLinecap="round" />
            {/* Side sweeping bangs */}
            <path
              d="M65 74 Q100 52, 135 74 C120 72, 110 82, 100 80 C90 82, 80 72, 65 74 Z"
              fill={hairHEX}
            />
          </g>
        )}

        {hairStyle === 'curly' && (
          <g>
            {/* Fluffy surrounding curls style front */}
            <path
              d="M63 76 Q100 50, 137 76 C125 80, 115 72, 105 82 C95 82, 85 70, 63 76"
              fill={hairHEX}
            />
          </g>
        )}

        {hairStyle === 'long_braids' && (
          <g>
            {/* Clean straight fringe */}
            <path
              d="M65 75 Q100 52, 135 75 C125 72, 115 80, 100 78 C85 80, 75 72, 65 75 Z"
              fill={hairHEX}
            />
          </g>
        )}

        {/* NOSE */}
        <path d="M100 93 Q102 96 100 97" stroke={skinHEX === '#ffb3c1' ? '#f43f5e' : '#e0a96d'} strokeWidth="2.5" strokeLinecap="round" fill="none" />

        {/* ACCESSORY OVERLAY (Renders on top of head/face) */}
        {accessory === 'princess_crown' && (
          <g className="animate-bounce [animation-duration:3s]">
            {/* Crown sitting on head */}
            <path
              d="M80 62 L84 48 L93 54 L100 44 L107 54 L116 48 L120 62 Z"
              fill="#fbbf24"
              stroke="#d97706"
              strokeWidth="2"
            />
            {/* Crown gem jewels */}
            <circle cx="84" cy="48" r="2" fill="#ef4444" />
            <circle cx="100" cy="44" r="2" fill="#3b82f6" />
            <circle cx="116" cy="48" r="2" fill="#ec4899" />
            <path d="M82 60 L118 60" stroke="#fef08a" strokeWidth="2" />
          </g>
        )}

        {accessory === 'bunny_ears' && (
          <g>
            {/* Left bunny ear */}
            <path
              d="M75 58 C65 25, 80 15, 85 58 Z"
              fill="#ffffff"
              stroke="#fb7185"
              strokeWidth="2.5"
            />
            <path d="M77 50 C71 30, 80 25, 82 50 Z" fill="#fecdd3" />
            {/* Right bunny ear */}
            <path
              d="M125 58 C135 25, 120 15, 115 58 Z"
              fill="#ffffff"
              stroke="#fb7185"
              strokeWidth="2.5"
            />
            <path d="M123 50 C129 30, 120 25, 118 50 Z" fill="#fecdd3" />
            {/* Hairband */}
            <path
              d="M74 58 C85 52, 115 52, 126 58"
              stroke="#fb7185"
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        )}

        {accessory === 'heart_spectacles' && (
          <g className="animate-pulse-gentle">
            {/* Glasses frames */}
            {/* Left heart */}
            <path
              d="M70 88 C70 82, 85 82, 85 88 C85 82, 100 82, 100 88 L85 102 Z"
              stroke="#fb7185"
              strokeWidth="3.5"
              fill="#f43f5e"
              fillOpacity="0.25"
              transform="scale(0.8) translate(18, 22)"
            />
            {/* Right heart */}
            <path
              d="M70 88 C70 82, 85 82, 85 88 C85 82, 100 82, 100 88 L85 102 Z"
              stroke="#fb7185"
              strokeWidth="3.5"
              fill="#f43f5e"
              fillOpacity="0.25"
              transform="scale(0.8) translate(66, 22)"
            />
            {/* Connection bridge */}
            <line x1="88" y1="91" x2="112" y2="91" stroke="#fb7185" strokeWidth="3" />
          </g>
        )}
      </svg>
    </div>
  );
};
