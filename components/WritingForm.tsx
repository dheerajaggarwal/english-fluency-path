import React, { useState } from 'react';
import { Category, WriteEntry } from '../types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getRandomTopic, getImageUrl } from '../services/geminiService';

interface WritingFormProps {
  category: Category;
  entries: WriteEntry[];
  onSave: (title: string, content: string, imageUrl?: string) => void;
  onGetFeedback: (id: string, title: string, content: string) => Promise<void>;
  onBack: () => void;
  onToggleGoal: () => void;
  isActive: boolean;
}

type WritingMode = 'custom' | 'image' | 'topic' | 'interview';

interface ModeState {
  title: string;
  content: string;
  generatedPrompt: string | null;
}

export const WritingForm: React.FC<WritingFormProps> = ({ category, entries, onSave, onGetFeedback, onBack, onToggleGoal, isActive }) => {
  const [mode, setMode] = useState<WritingMode>('custom');
  
  // Per-mode state storage
  const [modeData, setModeData] = useState<Record<WritingMode, ModeState>>({
    custom: { title: '', content: '', generatedPrompt: null },
    image: { title: '', content: '', generatedPrompt: null },
    topic: { title: '', content: '', generatedPrompt: null },
    interview: { title: '', content: '', generatedPrompt: null },
  });

  // Active state (syncs with modeData on switch)
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);

  const [loadingFeedbackId, setLoadingFeedbackId] = useState<string | null>(null);
  const [expandedFeedbackId, setExpandedFeedbackId] = useState<string | null>(null);
  
  // Generation State
  const [generating, setGenerating] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    
    let finalTitle = title;
    let finalContent = content;
    let finalImageUrl = undefined;

    if (mode === 'topic' || mode === 'interview') {
      finalTitle = generatedPrompt || (mode === 'topic' ? 'Random Topic' : 'Interview Answer');
    } else if (mode === 'image' && generatedPrompt) {
      finalImageUrl = generatedPrompt;
    }

    if (!finalTitle.trim()) {
      finalTitle = `Writing Entry - ${new Date().toLocaleDateString()}`;
    }

    onSave(finalTitle, finalContent, finalImageUrl);
    
    // Reset ONLY the current mode
    setTitle('');
    setContent('');
    setGeneratedPrompt(null);
    
    // Update storage for this mode
    setModeData(prev => ({
      ...prev,
      [mode]: { title: '', content: '', generatedPrompt: null }
    }));

    setMode('custom'); 
    // We switch to custom, so load custom's state (which should be empty or whatever was left)
    const customState = modeData['custom'];
    setTitle(customState.title);
    setContent(customState.content);
    setGeneratedPrompt(customState.generatedPrompt);

    setCurrentPage(1); 
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleString();
  };
  
  // Sort and Paginate
  const sortedEntries = [...entries].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const totalPages = Math.ceil(sortedEntries.length / ITEMS_PER_PAGE);
  const currentEntries = sortedEntries.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleModeChange = async (newMode: WritingMode, useAI: boolean = false) => {
    // 1. Save current state before switching
    const currentData = { title, content, generatedPrompt };
    
    // 2. Check if new mode has data
    let nextData = modeData[newMode];
    let nextPrompt = nextData.generatedPrompt;
    let nextTitle = nextData.title;
    let nextContent = nextData.content;

    // 3. Generate if missing (and not custom)
    if (!nextPrompt && newMode !== 'custom') {
      setGenerating(true);
      // Temporary UI update while generating (optional, but 'generating' state handles spinner)
      
      if (newMode === 'image') {
        nextPrompt = await getImageUrl(useAI);
        nextTitle = `Image Description - ${new Date().toLocaleDateString()}`;
      } else if (newMode === 'topic') {
        nextPrompt = await getRandomTopic('random', useAI);
        nextTitle = 'Random Topic Response';
      } else if (newMode === 'interview') {
        nextPrompt = await getRandomTopic('interview', useAI);
        nextTitle = 'Interview Answer';
      }
      setGenerating(false);
    }

    // 4. Update storage (Save old + Update new if generated)
    setModeData(prev => ({
      ...prev,
      [mode]: currentData,
      [newMode]: { title: nextTitle, content: nextContent, generatedPrompt: nextPrompt }
    }));

    // 5. Switch UI
    setMode(newMode);
    setTitle(nextTitle);
    setContent(nextContent);
    setGeneratedPrompt(nextPrompt);
  };

  const refreshPrompt = async (useAI: boolean = false) => {
    setGenerating(true);
    let newPrompt = "";
    let newTitle = title;
    
    if (mode === 'image') {
         newPrompt = await getImageUrl(useAI);
         newTitle = `Image Description - ${new Date().toLocaleDateString()}`;
    } else if (mode === 'topic') {
         newPrompt = await getRandomTopic('random', useAI);
    } else if (mode === 'interview') {
         newPrompt = await getRandomTopic('interview', useAI);
    }
    
    setGenerating(false);
    
    // Update active state
    setGeneratedPrompt(newPrompt);
    setTitle(newTitle);
    setContent(''); // Clear content on explicit refresh

    // Update storage
    setModeData(prev => ({
        ...prev,
        [mode]: { title: newTitle, content: '', generatedPrompt: newPrompt }
    }));
  };

  const handleRewrite = (entry: WriteEntry) => {
    // Save current before rewriting
    setModeData(prev => ({
      ...prev,
      [mode]: { title, content, generatedPrompt }
    }));

    const newContent = '';
    const newTitle = entry.title;
    let newMode: WritingMode = 'custom';
    let newPrompt = null;
    
    if (entry.imageUrl) {
      newMode = 'image';
      newPrompt = entry.imageUrl;
    }

    // Update active state
    setMode(newMode);
    setTitle(newTitle);
    setContent(newContent);
    setGeneratedPrompt(newPrompt);

    // Note: We don't overwrite modeData for the target mode immediately? 
    // Or should we? "Rewrite" implies starting a new session in that mode.
    // Let's overwrite it so if they switch away and back, they see this rewrite session.
    setModeData(prev => ({
      ...prev,
      [newMode]: { title: newTitle, content: newContent, generatedPrompt: newPrompt }
    }));

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="px-6 py-6 animate-in slide-in-from-right duration-300">
      <div className="flex items-center gap-4 mb-6">
        <button 
          onClick={onBack}
          className="flex items-center gap-1 text-rose-500 font-bold text-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Dashboard
        </button>

        <div className="h-4 w-px bg-slate-200" />
        
        {isActive ? (
          <button onClick={onToggleGoal} className="text-xs text-red-400 underline hover:text-red-500 transition-colors">Remove from Goals</button>
        ) : (
          <button onClick={onToggleGoal} className="text-xs text-green-600 font-bold hover:text-green-700 transition-colors">+ Add to Goals</button>
        )}
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">{category.name}</h2>
        <p className="text-slate-400 text-sm mt-1">Journal your progress.</p>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm mb-10 space-y-6">
        
        {/* Mode Selector */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'custom', label: 'Custom Topic', icon: '✏️' },
            { id: 'image', label: 'Describe Image', icon: '🖼️' },
            { id: 'topic', label: 'Random Topic', icon: '🎲' },
            { id: 'interview', label: 'Interview Q', icon: '💼' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => handleModeChange(m.id as WritingMode)}
              className={`flex-1 min-w-[120px] py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                mode === m.id 
                  ? 'bg-slate-800 text-white border-slate-800 shadow-md' 
                  : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className="mr-1">{m.icon}</span> {m.label}
            </button>
          ))}
        </div>

        {/* Generated Content Area */}
        {mode !== 'custom' && (
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col items-center justify-center min-h-[150px] relative">
            {generating ? (
              <div className="flex flex-col items-center gap-2 text-slate-400">
                <div className="w-6 h-6 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs font-bold">Generating...</span>
              </div>
            ) : (
              <>
                {mode === 'image' && generatedPrompt && (
                  <div className="relative w-full max-w-md aspect-video rounded-lg overflow-hidden shadow-sm">
                    <img src={generatedPrompt} alt="Describe this" className="w-full h-full object-cover" />
                  </div>
                )}
                {(mode === 'topic' || mode === 'interview') && generatedPrompt && (
                  <div className="text-center max-w-lg">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                      {mode === 'topic' ? 'Your Topic' : 'Interview Question'}
                    </span>
                    <p className="text-lg font-bold text-slate-800 leading-relaxed">
                      "{generatedPrompt}"
                    </p>
                  </div>
                )}
                
                <div className="absolute top-2 right-2 flex gap-2">
                  {mode !== 'image' && (
                    <button 
                      onClick={() => refreshPrompt(true)}
                      className="p-0.5 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-sm hover:scale-110 transition-transform"
                      title="Generate AI Question"
                    >
                      <div className="p-1.5 bg-white rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </div>
                    </button>
                  )}

                  <button 
                    onClick={() => refreshPrompt(false)}
                    className="p-2 bg-white rounded-full shadow-sm border border-slate-200 text-slate-400 hover:text-slate-600 hover:rotate-180 transition-all"
                    title={mode === 'image' ? "New Random Image" : "New Question from List"}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {(mode === 'custom' || mode === 'image') && (
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Title</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={mode === 'image' ? "Image Description Title..." : "Entry Title..."}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-sm font-bold text-slate-800 placeholder-slate-300"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Content</label>
            <textarea 
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={mode === 'image' ? "Describe the image above in detail..." : "Write your thoughts here..."}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-sm text-slate-700 placeholder-slate-300 resize-none"
            />
          </div>
          <div className="flex justify-end">
            <button 
              type="submit" 
              disabled={((mode === 'custom' || mode === 'image') && !title.trim()) || !content.trim() || generating}
              className="bg-slate-800 text-white px-8 py-3 rounded-xl font-bold text-sm shadow-lg hover:bg-slate-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save Entry
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Past Entries</h3>
        {sortedEntries.length === 0 && (
          <p className="text-slate-400 text-sm italic">No entries yet.</p>
        )}
        {currentEntries.map((entry) => (
          <div key={entry.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-bold text-slate-800">{entry.title}</h4>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 font-medium">{formatDate(entry.timestamp)}</span>
                <button 
                  onClick={() => handleRewrite(entry)}
                  className="text-xs px-3 py-1 rounded-lg font-bold bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
                  title="Write again on this topic"
                >
                  ↻ Rewrite
                </button>
                <button 
                  onClick={async () => {
                    setLoadingFeedbackId(entry.id);
                    await onGetFeedback(entry.id, entry.title, entry.content);
                    setLoadingFeedbackId(null);
                  }}
                  disabled={loadingFeedbackId === entry.id || !!entry.feedback}
                  className={`text-xs px-3 py-1 rounded-lg font-bold transition-all ${
                    entry.feedback 
                      ? 'bg-green-100 text-green-700 cursor-default'
                      : loadingFeedbackId === entry.id
                        ? 'bg-slate-100 text-slate-400 animate-pulse'
                        : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                  }`}
                >
                  {entry.feedback ? '✓ Analyzed' : loadingFeedbackId === entry.id ? 'Analyzing...' : 'Get Feedback'}
                </button>
              </div>
            </div>
            
            {entry.imageUrl && (
              <div className="mb-4 w-32 aspect-video rounded-lg overflow-hidden border border-slate-200 shadow-sm">
                <img src={entry.imageUrl} alt="Reference" className="w-full h-full object-cover" />
              </div>
            )}

            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{entry.content}</p>
            {entry.feedback && (
              <div className="mt-4 bg-indigo-50 rounded-lg border border-indigo-100 overflow-hidden">
                <button 
                  onClick={() => setExpandedFeedbackId(expandedFeedbackId === entry.id ? null : entry.id)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-indigo-100/50 transition-colors"
                >
                  <h4 className="font-bold text-indigo-800 text-sm flex items-center gap-2">
                    <span className="text-lg">🤖</span> AI Feedback
                  </h4>
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className={`h-5 w-5 text-indigo-400 transition-transform ${expandedFeedbackId === entry.id ? 'rotate-180' : ''}`} 
                    viewBox="0 0 20 20" 
                    fill="currentColor"
                  >
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
                {expandedFeedbackId === entry.id && (
                  <div className="px-4 pb-4 pt-0 prose prose-sm prose-indigo max-w-none text-slate-700 leading-relaxed border-t border-indigo-100/50">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{entry.feedback}</ReactMarkdown>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-6">
            <button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-sm font-bold text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-colors"
            >
              Previous
            </button>
            <span className="text-sm font-medium text-slate-500">
              Page {currentPage} of {totalPages}
            </span>
            <button 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-sm font-bold text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
