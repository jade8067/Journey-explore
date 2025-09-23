
import { Badge } from './types';
import { CameraIcon, LandmarkIcon, UtensilsIcon, SparklesIcon, PuzzleIcon, MessagesSquareIcon, CalendarIcon } from './components/icons/Icons';

export const PREDEFINED_BADGES: Badge[] = [
    { id: 'first-photo', name: 'Shutterbug', description: 'Completed your first photo task.', icon: CameraIcon },
    { id: 'first-food', name: 'Gourmand', description: 'Completed your first food exploration task.', icon: UtensilsIcon },
    { id: 'first-explore', name: 'Pathfinder', description: 'Completed your first exploration task.', icon: SparklesIcon },
    { id: 'first-knowledge', name: 'Inquisitive Mind', description: 'Answered your first knowledge question correctly.', icon: PuzzleIcon },
    { id: 'first-interaction', name: 'Icebreaker', description: 'Completed your first interaction with a local.', icon: MessagesSquareIcon },
    { id: 'first-daily', name: 'Consistent', description: 'Completed your first daily task.', icon: CalendarIcon },
    { id: 'local-master', name: 'Local Master', description: 'Completed all tasks in your local area.', icon: LandmarkIcon },
];
