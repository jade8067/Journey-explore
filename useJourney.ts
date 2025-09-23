import { useState, useCallback, useMemo } from 'react';
import { Journey, Badge, Task, TaskStatus } from '../types';
import { validatePhotoTask, generateJourneyForDestination } from '../services/geminiService';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]); // remove the data:mime/type;base64, part
    };
    reader.onerror = error => reject(error);
  });
};

const getTodayString = () => new Date().toISOString().split('T')[0];

export const useJourney = () => {
  const [journey, setJourney] = useState<Journey | null>(null);
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [score, setScore] = useState(0);
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [unlockedBadges, setUnlockedBadges] = useState<Set<string>>(new Set());
  const [lastUnlockedBadge, setLastUnlockedBadge] = useState<Badge | null>(null);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [taskStatuses, setTaskStatuses] = useState<Record<string, TaskStatus>>({});
  
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const [streak, setStreak] = useState(() => parseInt(localStorage.getItem('streak') || '0'));
  const [lastCompletedDate, setLastCompletedDate] = useState(() => localStorage.getItem('lastCompletedDate') || '');


  const maxXp = useMemo(() => level * 100, [level]);

  const addXp = useCallback((amount: number) => {
    setXp(prevXp => {
      const newXp = prevXp + amount;
      if (newXp >= maxXp) {
        setLevel(prevLevel => prevLevel + 1);
        return newXp - maxXp;
      }
      return newXp;
    });
  }, [maxXp]);

  const generateJourney = useCallback(async (destination: string) => {
    setIsGenerating(true);
    setGenerationError(null);
    try {
      const generatedJourney = await generateJourneyForDestination(destination);
      if (!generatedJourney?.areas?.length) {
        throw new Error('Generated journey is invalid or contains no areas.');
      }
      setJourney(generatedJourney);
    } catch (error) {
      console.error(error);
      setGenerationError("Could not generate a journey for that destination. Please try another one.");
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const closeAchievementModal = () => {
    setShowAchievementModal(false);
    setLastUnlockedBadge(null);
  }

  const updateStreak = () => {
    const today = getTodayString();
    if (today !== lastCompletedDate) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayString = yesterday.toISOString().split('T')[0];

      let newStreak;
      if (lastCompletedDate === yesterdayString) {
        newStreak = streak + 1; // Continue streak
      } else {
        newStreak = 1; // Reset streak
      }
      setStreak(newStreak);
      setLastCompletedDate(today);
      localStorage.setItem('streak', newStreak.toString());
      localStorage.setItem('lastCompletedDate', today);
    }
  };

  const completeTask = useCallback(async (task: Task, data: any) => {
    if (completedTasks.has(task.id) || !journey) return;

    setTaskStatuses(prev => ({ ...prev, [task.id]: TaskStatus.LOADING }));

    let success = false;
    try {
        switch (task.type) {
            case 'PHOTO':
                if (data instanceof File) {
                    const base64 = await fileToBase64(data);
                    success = await validatePhotoTask(base64, data.type, task.validation.landmark!);
                }
                break;
            case 'FOOD':
            case 'EXPLORE':
            case 'INTERACTION':
            case 'DAILY':
                success = typeof data === 'string' && data.trim().length > 5;
                break;
            case 'KNOWLEDGE':
                success = typeof data === 'string' && data.trim().toLowerCase() === task.validation.correctAnswer?.toLowerCase();
                break;
            default:
                success = false;
        }

        if (success) {
            setCompletedTasks(prev => new Set(prev).add(task.id));
            addXp(task.xp);
            setScore(prev => prev + task.score);
            setTaskStatuses(prev => ({ ...prev, [task.id]: TaskStatus.SUCCESS }));
            updateStreak();

            if (task.badgeId && !unlockedBadges.has(task.badgeId)) {
                setUnlockedBadges(prev => new Set(prev).add(task.badgeId!));
                const newBadge = journey.badges.find(b => b.id === task.badgeId);
                if (newBadge) {
                    setLastUnlockedBadge(newBadge);
                    setShowAchievementModal(true);
                }
            }
        } else {
             // FIX: Corrected typo from TaskS to TaskStatus.
             setTaskStatuses(prev => ({ ...prev, [task.id]: TaskStatus.ERROR }));
        }

    } catch (error) {
        console.error("Task completion failed:", error);
        setTaskStatuses(prev => ({ ...prev, [task.id]: TaskStatus.ERROR }));
    }
    
    if (!success) {
        setTimeout(() => {
            setTaskStatuses(prev => ({ ...prev, [task.id]: TaskStatus.IDLE }));
        }, 3000);
    }

  }, [completedTasks, addXp, unlockedBadges, journey, lastCompletedDate, streak]);
  
  const resetJourney = useCallback(() => {
    setJourney(null);
    setLevel(1);
    setXp(0);
    setScore(0);
    setCompletedTasks(new Set());
    setUnlockedBadges(new Set());
    setLastUnlockedBadge(null);
    setShowAchievementModal(false);
    setTaskStatuses({});
    setGenerationError(null);
    setIsGenerating(false);
  }, []);

  return {
    journey,
    level,
    xp,
    maxXp,
    score,
    completedTasks,
    unlockedBadges: journey ? Array.from(unlockedBadges).map(id => journey.badges.find(b => b.id === id)!).filter(Boolean) : [],
    lastUnlockedBadge,
    showAchievementModal,
    taskStatuses,
    generationError,
    isGenerating,
    streak,
    generateJourney,
    completeTask,
    closeAchievementModal,
    resetJourney,
  };
};