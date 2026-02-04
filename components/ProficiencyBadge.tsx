import React, { useState } from 'react';
import { UserData, CEFRLevel } from '../types';

interface ProficiencyBadgeProps {
  userData: UserData;
}

export const ProficiencyBadge: React.FC<ProficiencyBadgeProps> = ({ userData }) => {
  const [showChart, setShowChart] = useState(false);

  const calculateOverallLevel = () => {
    // Combine all entries with a proficiency level
    const allEntries = [
      ...userData.audioEntries.filter(e => e.proficiencyLevel),
      ...userData.writeEntries.filter(e => e.proficiencyLevel)
    ];

    // Sort by timestamp descending (newest first) for current stats
    allEntries.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    // Take last 10 entries for current average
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

  const getChartData = () => {
    const allEntries = [
      ...userData.audioEntries.filter(e => e.proficiencyLevel).map(e => ({ ...e, type: 'Speaking' })),
      ...userData.writeEntries.filter(e => e.proficiencyLevel).map(e => ({ ...e, type: 'Writing' }))
    ];

    // Sort by timestamp ascending (oldest first) for chart
    allEntries.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    const levelMap: Record<string, number> = {
      'A1': 1, 'A2': 2, 'B1': 3, 'B2': 4, 'C1': 5, 'C2': 6
    };

    return allEntries.map(e => ({
      date: new Date(e.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      score: levelMap[e.proficiencyLevel as string] || 0,
      level: e.proficiencyLevel,
      type: e.type,
      timestamp: new Date(e.timestamp).getTime()
    }));
  };

  const stats = calculateOverallLevel();
  const chartData = getChartData();

  if (!stats) return null;

  return (
    <>
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl px-4 py-2 text-white shadow-xl relative overflow-hidden flex flex-col justify-between h-full">
        <div className="absolute top-0 right-0 -mr-4 -mt-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-0 -ml-4 -mb-4 w-24 h-24 bg-black/10 rounded-full blur-xl"></div>
        
        <div className="relative z-10 flex items-center justify-between gap-4">
          <h2 className="text-xl font-black tracking-tighter">
            Level <span className="text-white">{stats.level}</span>
          </h2>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowChart(true)}
              className="p-1.5 bg-white/20 rounded-lg hover:bg-white/30 transition-colors backdrop-blur-md"
              title="View Progress Graph"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
              </svg>
            </button>
            <div 
              className="text-base font-bold bg-white/10 px-3 py-1 rounded-xl backdrop-blur-sm cursor-help"
              title="Average proficiency score based on your recent activity. Scale: 1.0 (A1) to 6.0 (C2)."
            >
              {stats.score} <span className="text-[10px] opacity-60">/ 6.0</span>
            </div>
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

      {showChart && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl p-6 relative animate-in zoom-in-95 duration-200 border border-slate-100">
            <button 
              onClick={() => setShowChart(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2">
              <span className="w-2 h-8 bg-indigo-500 rounded-full"></span>
              Proficiency Progress
            </h3>

            <div className="w-full h-72 md:h-96 relative bg-white rounded-3xl p-6 border border-slate-100 shadow-inner overflow-hidden">
              {chartData.length > 1 ? (
                <svg viewBox="0 0 120 100" preserveAspectRatio="none" className="w-full h-full overflow-visible font-sans">
                  <defs>
                    <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="50%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                    <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                    </linearGradient>
                    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.1" />
                    </filter>
                  </defs>

                  {/* Horizontal Grid Lines & Labels */}
                  {[1, 2, 3, 4, 5, 6].map(i => (
                    <g key={i}>
                      <line 
                        x1="10" y1={90 - (i - 1) * 16} 
                        x2="115" y2={90 - (i - 1) * 16} 
                        stroke="#f1f5f9" 
                        strokeWidth="0.5" 
                        strokeDasharray="2,2"
                      />
                      <text 
                        x="8" y={90 - (i - 1) * 16} 
                        fontSize="3" 
                        fill="#94a3b8" 
                        fontWeight="600"
                        textAnchor="end" 
                        alignmentBaseline="middle"
                      >
                        {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'][i-1]}
                      </text>
                    </g>
                  ))}

                  {/* Area Fill */}
                  <polygon
                    fill="url(#areaGradient)"
                    points={`
                      10,90 
                      ${chartData.map((d, i) => {
                        const x = 10 + (i / (chartData.length - 1)) * 105;
                        const y = 90 - ((d.score - 1) * 16);
                        return `${x},${y}`;
                      }).join(' ')} 
                      115,90
                    `}
                  />

                  {/* Line Path */}
                  <polyline
                    fill="none"
                    stroke="url(#lineGradient)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#shadow)"
                    points={chartData.map((d, i) => {
                      const x = 10 + (i / (chartData.length - 1)) * 105;
                      const y = 90 - ((d.score - 1) * 16);
                      return `${x},${y}`;
                    }).join(' ')}
                  />

                  {/* Data Points & Tooltips */}
                  {chartData.map((d, i) => {
                    const x = 10 + (i / (chartData.length - 1)) * 105;
                    const y = 90 - ((d.score - 1) * 16);
                    return (
                      <g key={i} className="group">
                        {/* Invisible larger hit area for easier hovering */}
                        <circle cx={x} cy={y} r="6" fill="transparent" className="cursor-pointer" />
                        
                        {/* Visible Dot */}
                        <circle 
                          cx={x} cy={y} r="2" 
                          fill="white" 
                          stroke="#8b5cf6" 
                          strokeWidth="1.5" 
                          className="group-hover:r-3 transition-all duration-300 pointer-events-none" 
                        />
                        
                        {/* Modern Tooltip */}
                        <foreignObject x={x - 20} y={y - 25} width="40" height="30" className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 overflow-visible pointer-events-none">
                          <div xmlns="http://www.w3.org/1999/xhtml" className="flex flex-col items-center">
                            <div className="bg-slate-800 text-white text-[3px] py-1 px-2 rounded-md shadow-xl transform translate-y-1">
                              <div className="font-bold text-indigo-300 uppercase tracking-wider mb-0.5">{d.level}</div>
                              <div className="text-slate-300 font-medium">{d.type}</div>
                              <div className="text-slate-400 mt-0.5 border-t border-slate-700 pt-0.5">{d.date}</div>
                            </div>
                            {/* Triangle Pointer */}
                            <div className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-t-[3px] border-t-slate-800 transform translate-y-1"></div>
                          </div>
                        </foreignObject>
                      </g>
                    );
                  })}
                </svg>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
                  <div className="p-4 bg-slate-50 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium">Complete at least 2 exercises to see your progress!</p>
                </div>
              )}
            </div>
            
            {/* X-Axis Labels (Date) */}
            <div className="flex justify-between mt-2 px-2 text-xs font-medium text-slate-400">
              {chartData.length > 1 && (
                <>
                  <span>{chartData[0].date}</span>
                  <span>{chartData[chartData.length - 1].date}</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
