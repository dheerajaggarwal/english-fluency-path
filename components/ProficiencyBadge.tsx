import React from 'react';
import { UserData, CEFRLevel } from '../types';

interface ProficiencyBadgeProps {
  userData: UserData;
}

export const ProficiencyBadge: React.FC<ProficiencyBadgeProps> = ({ userData }) => {
  const calculateOverallLevel = () => {
    // Combine all entries with a proficiency level
    const allEntries = [
      ...userData.audioEntries.filter(e => e.proficiencyLevel),
      ...userData.writeEntries.filter(e => e.proficiencyLevel)
    ];

    // Sort by timestamp descending (newest first)
    allEntries.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    // Take last 10 entries
    const recentEntries = allEntries.slice(0, 10);

    if (recentEntries.length === 0) return null;

    const levelMap: Record<string, number> = {
      'A1': 1, 'A2': 2, 'B1': 3, 'B2': 4, 'C1': 5, 'C2': 6
    };

    // Calculate weighted average (more recent = higher weight)
    let totalScore = 0;
    let totalWeight = 0;

    recentEntries.forEach((entry, index) => {
      const level = entry.proficiencyLevel as CEFRLevel;
      const score = levelMap[level] || 0;
      // Weight: Newest (index 0) gets weight 10, oldest gets weight 1
      const weight = 10 - index; 
      
      totalScore += score * weight;
      totalWeight += weight;
    });

    const averageScore = totalScore / totalWeight;

    // Convert back to level string
    let displayLevel = 'A1';
    let progress = 0; // 0 to 100 towards next level

    if (averageScore < 1.5) { displayLevel = 'A1'; progress = (averageScore - 1) / 0.5 * 100; }
    else if (averageScore < 2.5) { displayLevel = 'A2'; progress = (averageScore - 1.5) / 1 * 100; }
    else if (averageScore < 3.5) { displayLevel = 'B1'; progress = (averageScore - 2.5) / 1 * 100; }
    else if (averageScore < 4.5) { displayLevel = 'B2'; progress = (averageScore - 3.5) / 1 * 100; }
    else if (averageScore < 5.5) { displayLevel = 'C1'; progress = (averageScore - 4.5) / 1 * 100; }
    else { displayLevel = 'C2'; progress = 100; }

    return { level: displayLevel, score: averageScore.toFixed(1), progress: Math.min(Math.max(progress, 0), 100) };
  };

  const stats = calculateOverallLevel();

  if (!stats) return null;

  return (
    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl px-4 py-2 text-white shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 -mr-4 -mt-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
      <div className="absolute bottom-0 left-0 -ml-4 -mb-4 w-24 h-24 bg-black/10 rounded-full blur-xl"></div>
      
      <div className="relative z-10 flex items-center justify-between gap-4">
        <h2 className="text-xl font-black tracking-tighter">
          Level <span className="text-white">{stats.level}</span>
        </h2>
        <div className="text-base font-bold bg-white/10 px-3 py-1 rounded-xl backdrop-blur-sm">
          {stats.score} <span className="text-[10px] opacity-60">/ 6.0</span>
        </div>
      </div>

      <div className="mt-2 relative z-10">
        <div className="flex justify-between text-[9px] font-bold uppercase tracking-wider text-indigo-200 mb-1.5">
          <span>Next Level Progress</span>
          <span>{Math.round(stats.progress)}%</span>
        </div>
        <div className="h-2 bg-black/20 rounded-full overflow-hidden">
          <div 
            className="h-full bg-white/90 shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-all duration-1000 ease-out"
            style={{ width: `${stats.progress}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};
