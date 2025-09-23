import React from 'react';
import { TrophyIcon } from './icons/Icons';

const leaderboardData = [
  { rank: 1, name: 'Alex Ryder', score: 1250, avatar: 'https://i.pravatar.cc/150?u=alex' },
  { rank: 2, name: 'Samira Khan', score: 1180, avatar: 'https://i.pravatar.cc/150?u=samira' },
  { rank: 3, name: 'Kenji Tanaka', score: 1120, avatar: 'https://i.pravatar.cc/150?u=kenji' },
  { rank: 4, name: 'You', score: 980, avatar: 'https://i.pravatar.cc/150?u=you' },
  { rank: 5, name: 'Maria Garcia', score: 950, avatar: 'https://i.pravatar.cc/150?u=maria' },
  { rank: 6, name: 'John Doe', score: 870, avatar: 'https://i.pravatar.cc/150?u=john' },
];

export const LeaderboardScreen: React.FC = () => {
  return (
    <div className="animate-in fade-in-0 duration-500">
      <div className="flex items-center gap-3 mb-6">
        <TrophyIcon className="w-8 h-8 text-orange-500"/>
        <h2 className="text-3xl font-bold text-slate-800">Top Explorers</h2>
      </div>
      <div className="space-y-3">
        {leaderboardData.map((player) => (
          <div key={player.rank} className={`flex items-center p-3 rounded-lg transition-colors ${player.name === 'You' ? 'bg-orange-500/20 border-2 border-orange-500' : 'bg-slate-100/50'}`}>
            <div className="w-10 text-xl font-bold text-slate-500">{player.rank}</div>
            <img src={player.avatar} alt={player.name} className="w-12 h-12 rounded-full mr-4 border-2 border-slate-200"/>
            <div className="flex-grow">
              <p className="font-bold text-slate-800">{player.name}</p>
            </div>
            <div className="text-xl font-bold text-amber-600">{player.score} <span className="text-sm text-slate-500">pts</span></div>
          </div>
        ))}
      </div>
    </div>
  );
};