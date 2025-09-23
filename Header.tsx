import React from 'react';
import { Badge } from '../types';
import { BadgeDisplay } from './BadgeDisplay';
import { LandmarkIcon, FlameIcon } from './icons/Icons';

interface HeaderProps {
  level: number;
  xp: number;
  maxXp: number;
  score: number;
  badges: Badge[];
  journeyTitle: string;
  streak: number;
}

export const Header: React.FC<HeaderProps> = ({ level, xp, maxXp, score, badges, journeyTitle, streak }) => {
  const xpPercentage = (xp / maxXp) * 100;

  return (
    <header className="bg-white/70 backdrop-blur-md border-b border-slate-200 shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 md:px-8 py-3">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <LandmarkIcon className="w-8 h-8 text-orange-500" />
            <h1 className="text-2xl md:text-3xl font-black tracking-tighter text-slate-900">
              Journey <span className="text-orange-500">Unlock</span>
            </h1>
            <span className="hidden lg:inline-block bg-slate-200 text-slate-600 text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap">{journeyTitle}</span>
          </div>
          
          <div className="flex items-center gap-4 md:gap-6 w-full md:w-auto">
            <div className="flex-grow">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-bold text-orange-500">Level {level}</span>
                <span className="text-xs font-medium text-slate-500">{xp} / {maxXp} XP</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2.5">
                <div 
                  className="bg-orange-500 h-2.5 rounded-full transition-all duration-500" 
                  style={{ width: `${xpPercentage}%` }}>
                </div>
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-xs text-slate-500">Score</div>
              <div className="text-xl font-bold text-amber-500">{score}</div>
            </div>

            <div className="text-center flex items-center gap-1">
               <FlameIcon className={`w-5 h-5 ${streak > 0 ? 'text-orange-500' : 'text-slate-400'}`} />
               <div className="text-xl font-bold text-orange-500">{streak}</div>
            </div>
            
            <BadgeDisplay badges={badges} />
          </div>
        </div>
      </div>
    </header>
  );
};