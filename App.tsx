import React, { useState } from 'react';
import { useJourney } from './hooks/useJourney';
import { Header } from './components/Header';
import { AchievementModal } from './components/AchievementModal';
import { LocationPermissionScreen } from './components/LocationPermissionScreen';
import { CompassIcon } from './components/icons/Icons';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { FriendsScreen } from './components/FriendsScreen';
import { BottomNav } from './components/BottomNav';
import { JourneyScreen } from './components/JourneyScreen';

type View = 'journey' | 'leaderboard' | 'friends';

const App: React.FC = () => {
  const journeyData = useJourney();
  const [activeView, setActiveView] = useState<View>('journey');

  if (journeyData.isGenerating) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-sky-200 to-blue-400 text-slate-800 p-4">
        <CompassIcon className="w-24 h-24 text-orange-500 mb-6 animate-pulse" />
        <h1 className="text-4xl font-black tracking-tight text-slate-900 mb-2">Crafting Your Adventure...</h1>
        <p className="text-slate-600 text-lg">Unearthing secrets for your dream destination!</p>
      </div>
    );
  }

  if (!journeyData.journey) {
    return (
      <LocationPermissionScreen
        onGenerate={journeyData.generateJourney}
        error={journeyData.generationError}
      />
    );
  }

  return (
    <div className="bg-gradient-to-br from-sky-100 to-blue-200 text-slate-800 min-h-screen font-sans antialiased">
      <AchievementModal
        badge={journeyData.lastUnlockedBadge}
        isOpen={journeyData.showAchievementModal}
        onClose={journeyData.closeAchievementModal}
      />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header
          level={journeyData.level}
          xp={journeyData.xp}
          maxXp={journeyData.maxXp}
          score={journeyData.score}
          badges={journeyData.unlockedBadges}
          journeyTitle={journeyData.journey.title}
          streak={journeyData.streak}
        />

        <main className="flex-grow container mx-auto p-4 md:p-8">
           {activeView === 'journey' && <JourneyScreen journey={journeyData.journey} completedTasks={journeyData.completedTasks} onCompleteTask={journeyData.completeTask} taskStatuses={journeyData.taskStatuses} />}
           {activeView === 'leaderboard' && <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-slate-200"><LeaderboardScreen /></div>}
           {activeView === 'friends' && <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-slate-200"><FriendsScreen /></div>}
        </main>

        <BottomNav 
          activeView={activeView}
          onNavigate={setActiveView}
          onGoHome={journeyData.resetJourney}
        />
      </div>
    </div>
  );
};

export default App;