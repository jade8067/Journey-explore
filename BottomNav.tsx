import React from 'react';
import { HomeIcon, TrophyIcon, UsersIcon, SwordsIcon } from './icons/Icons';

type View = 'journey' | 'leaderboard' | 'friends';

interface BottomNavProps {
  activeView: View;
  onNavigate: (view: View) => void;
  onGoHome: () => void;
}

const NavItem: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
  return (
    <button onClick={onClick} className={`flex flex-col items-center justify-center gap-1 w-20 h-full transition-colors ${isActive ? 'text-orange-500' : 'text-slate-500 hover:text-orange-500'}`}>
      <div className={`transition-transform duration-300 ${isActive ? '-translate-y-1' : ''}`}>
        {icon}
      </div>
      <span className={`text-xs font-bold`}>{label}</span>
    </button>
  );
};

export const BottomNav: React.FC<BottomNavProps> = ({ activeView, onNavigate, onGoHome }) => {
  return (
    <nav className="bg-white/70 backdrop-blur-md border-t border-slate-200 shadow-lg sticky bottom-0 z-50">
      <div className="container mx-auto h-16 flex justify-around items-center">
        <NavItem 
          label="Home" 
          icon={<HomeIcon className="w-6 h-6"/>} 
          isActive={false}
          onClick={onGoHome}
        />
        <NavItem 
          label="Journey" 
          icon={<SwordsIcon className="w-6 h-6"/>} 
          isActive={activeView === 'journey'} 
          onClick={() => onNavigate('journey')}
        />
        <NavItem 
          label="Leaders" 
          icon={<TrophyIcon className="w-6 h-6"/>} 
          isActive={activeView === 'leaderboard'} 
          onClick={() => onNavigate('leaderboard')}
        />
        <NavItem 
          label="Friends" 
          icon={<UsersIcon className="w-6 h-6"/>} 
          isActive={activeView === 'friends'} 
          onClick={() => onNavigate('friends')}
        />
      </div>
    </nav>
  );
};