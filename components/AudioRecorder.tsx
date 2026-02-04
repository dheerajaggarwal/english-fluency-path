import React, { useState, useRef, useEffect } from 'react';
import { Category, AudioEntry } from '../types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getRandomTopic, getImageUrl } from '../services/geminiService';

interface AudioRecorderProps {
  category: Category;
  entries: AudioEntry[];
  onSave: (audioBlob: Blob, duration: number, title: string, imageUrl?: string) => void;
  onDelete: (id: string) => void;
  onGetFeedback: (id: string, audioUrl: string) => Promise<void>;
  onBack: () => void;
  onToggleGoal: () => void;
  isActive: boolean;
}

type AudioMode = 'custom' | 'image' | 'topic' | 'interview';

interface ModeState {
  title: string;
  generatedPrompt: string | null;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({ category, entries, onSave, onDelete, onGetFeedback, onBack, onToggleGoal, isActive }) => {
  const [mode, setMode] = useState<AudioMode>('custom');
  
  // Per-mode state storage
  const [modeData, setModeData] = useState<Record<AudioMode, ModeState>>({
    custom: { title: '', generatedPrompt: null },
    image: { title: '', generatedPrompt: null },
    topic: { title: '', generatedPrompt: null },
    interview: { title: '', generatedPrompt: null },
  });

  const [title, setTitle] = useState('');
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null); // URL for image, Text for topic
  
  // Generation State
  const [generating, setGenerating] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [loadingFeedbackId, setLoadingFeedbackId] = useState<string | null>(null);
  const [expandedFeedbackId, setExpandedFeedbackId] = useState<string | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleModeChange = async (newMode: AudioMode, useAI: boolean = false) => {
    // 1. Save current state
    const currentData = { title, generatedPrompt };

    // 2. Check new mode state
    let nextData = modeData[newMode];
    let nextPrompt = nextData.generatedPrompt;
    let nextTitle = nextData.title;

    // 3. Generate if missing
    if (!nextPrompt && newMode !== 'custom') {
      setGenerating(true);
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

    // 4. Update Storage
    setModeData(prev => ({
      ...prev,
      [mode]: currentData,
      [newMode]: { title: nextTitle, generatedPrompt: nextPrompt }
    }));

    // 5. Update UI
    setMode(newMode);
    setTitle(nextTitle);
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
    setGeneratedPrompt(newPrompt);
    setTitle(newTitle);

    setModeData(prev => ({
        ...prev,
        [mode]: { title: newTitle, generatedPrompt: newPrompt }
    }));
  };

  const handleRewrite = (entry: AudioEntry) => {
    // Save current
    setModeData(prev => ({
      ...prev,
      [mode]: { title, generatedPrompt }
    }));

    const newTitle = entry.title;
    let newMode: AudioMode = 'custom';
    let newPrompt = null;
    
    if (entry.imageUrl) {
      newMode = 'image';
      newPrompt = entry.imageUrl;
    }

    setMode(newMode);
    setTitle(newTitle);
    setGeneratedPrompt(newPrompt);

    // Update storage for target mode to reflect rewrite session
    setModeData(prev => ({
      ...prev,
      [newMode]: { title: newTitle, generatedPrompt: newPrompt }
    }));

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = []; // Reset chunks

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (audioBlob.size > 0) {
          let finalTitle = title;
          let finalImageUrl = undefined;

          if (mode === 'topic' || mode === 'interview') {
            finalTitle = generatedPrompt || (mode === 'topic' ? 'Random Topic' : 'Interview Answer');
          } else if (mode === 'image' && generatedPrompt) {
            finalImageUrl = generatedPrompt;
          }

          if (!finalTitle.trim()) {
            finalTitle = `Audio Entry - ${new Date().toLocaleDateString()}`;
          }

          onSave(audioBlob, recordingDuration, finalTitle, finalImageUrl);
          
          // Reset and switch to custom
          setTitle('');
          setGeneratedPrompt(null);
          
          // Clear current mode data
          setModeData(prev => ({
            ...prev,
            [mode]: { title: '', generatedPrompt: null }
          }));

          setMode('custom');
          // Load custom data
          const customData = modeData['custom'];
          setTitle(customData.title);
          setGeneratedPrompt(customData.generatedPrompt);

          setCurrentPage(1);
        } else {
          console.warn("Audio recording empty.");
        }
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please ensure permissions are granted.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
      setRecordingDuration(0);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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
        <p className="text-slate-400 text-sm mt-1">Record your thoughts and progress.</p>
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
              onClick={() => handleModeChange(m.id as AudioMode)}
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

        {/* Title Input (Hidden for Topic/Interview modes) */}
        {(mode === 'custom' || mode === 'image') && (
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Title</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={mode === 'image' ? "Image Description Title..." : "Recording Title..."}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-sm font-bold text-slate-800 placeholder-slate-300"
            />
          </div>
        )}

        {/* Recorder UI */}
        <div className="flex flex-col items-center justify-center p-10 bg-slate-50 rounded-3xl border border-slate-100">
          <div className={`text-6xl font-mono font-black mb-8 ${isRecording ? 'text-red-500 animate-pulse' : 'text-slate-300'}`}>
            {formatTime(recordingDuration)}
          </div>
          
          {!isRecording ? (
            <button 
              onClick={startRecording}
              disabled={((mode === 'custom' || mode === 'image') && !title.trim()) || generating}
              className="w-20 h-20 bg-red-500 rounded-full shadow-lg shadow-red-200 flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
              </svg>
            </button>
          ) : (
            <button 
              onClick={stopRecording}
              className="w-20 h-20 bg-slate-800 rounded-full shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
            >
              <div className="w-8 h-8 bg-white rounded-lg"></div>
            </button>
          )}
          <p className="mt-4 text-slate-400 text-xs font-bold uppercase tracking-wider">
            {isRecording ? 'Recording...' : 'Tap to Record'}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Past Recordings</h3>
        {sortedEntries.length === 0 && (
          <p className="text-slate-400 text-sm italic">No recordings yet.</p>
        )}
        {currentEntries.map((entry) => (
          <div key={entry.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-800 mb-1">{entry.title || "Untitled Recording"}</h4>
                <p className="text-xs font-bold text-slate-400 mb-2">{formatDate(entry.timestamp)}</p>
                
                {entry.imageUrl && (
                  <div className="mb-3 w-24 aspect-video rounded-lg overflow-hidden border border-slate-200 shadow-sm">
                    <img src={entry.imageUrl} alt="Reference" className="w-full h-full object-cover" />
                  </div>
                )}
                
                <audio controls src={entry.url} className="h-8 w-64" />
              </div>
              <div className="flex flex-col gap-2">
                 <button 
                  onClick={() => handleRewrite(entry)}
                  className="text-xs px-3 py-1 rounded-lg font-bold bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors w-full"
                >
                  ↻ Record Again
                </button>
                <button 
                  onClick={async () => {
                    setLoadingFeedbackId(entry.id);
                    await onGetFeedback(entry.id, entry.url);
                    setLoadingFeedbackId(null);
                  }}
                  disabled={loadingFeedbackId === entry.id || !!entry.feedback}
                  className={`text-xs px-3 py-1 rounded-lg font-bold transition-all w-full ${
                    entry.feedback 
                      ? 'bg-green-100 text-green-700 cursor-default'
                      : loadingFeedbackId === entry.id
                        ? 'bg-slate-100 text-slate-400 animate-pulse'
                        : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                  }`}
                >
                  {entry.feedback ? '✓ Analyzed' : loadingFeedbackId === entry.id ? 'Analyzing...' : 'Get Feedback'}
                </button>
                <button 
                  onClick={() => onDelete(entry.id)}
                  className="text-slate-300 hover:text-red-500 p-2 transition-colors self-end"
                  title="Delete"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
            {entry.feedback && (
              <div className="bg-indigo-50 rounded-lg border border-indigo-100 overflow-hidden">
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