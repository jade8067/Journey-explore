import React from 'react';
import { UsersIcon, ArrowRightIcon } from './icons/Icons';

const friendsData = [
  { name: 'Samira Khan', level: 12, online: true, avatar: 'https://i.pravatar.cc/150?u=samira' },
  { name: 'Kenji Tanaka', level: 11, online: false, avatar: 'https://i.pravatar.cc/150?u=kenji' },
  { name: 'Maria Garcia', level: 9, online: true, avatar: 'https://i.pravatar.cc/150?u=maria' },
];

export const FriendsScreen: React.FC = () => {
  return (
    <div className="animate-in fade-in-0 duration-500">
      <div className="flex items-center gap-3 mb-6">
        <UsersIcon className="w-8 h-8 text-orange-500"/>
        <h2 className="text-3xl font-bold text-slate-800">Your Crew</h2>
      </div>
      
      <div className="mb-6">
        <form className="flex items-center bg-white border border-slate-200 rounded-full p-2 shadow-sm">
          <input
            type="text"
            placeholder="Enter friend's username..."
            className="flex-grow bg-transparent text-slate-700 placeholder-slate-400 px-4 focus:outline-none"
          />
          <button
            type="submit"
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold p-3 rounded-full transition-all duration-300 transform hover:scale-110"
            aria-label="Add Friend"
          >
            <ArrowRightIcon className="w-5 h-5" />
          </button>
        </form>
      </div>

      <div className="space-y-3">
        {friendsData.map((friend, index) => (
          <div key={index} className="flex items-center p-3 rounded-lg bg-slate-100/50">
            <div className="relative">
              <img src={friend.avatar} alt={friend.name} className="w-12 h-12 rounded-full mr-4 border-2 border-slate-200"/>
              {friend.online && <span className="absolute bottom-0 right-4 w-3.5 h-3.5 bg-green-500 border-2 border-slate-100 rounded-full"></span>}
            </div>
            <div className="flex-grow">
              <p className="font-bold text-slate-800">{friend.name}</p>
              <p className="text-sm text-orange-500 font-semibold">Level {friend.level}</p>
            </div>
            <button className="text-sm bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-1 px-3 rounded-full transition-colors">
              View Journey
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};