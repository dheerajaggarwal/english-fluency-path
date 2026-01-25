import React, { useState, useRef, useEffect } from 'react';
import { Category, AudioEntry } from '../types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface AudioRecorderProps {
  category: Category;
  entries: AudioEntry[];
  onSave: (audioBlob: Blob, duration: number) => void;
  onDelete: (id: string) => void;
  onGetFeedback: (id: string, audioUrl: string) => Promise<void>;
  onBack: () => void;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({ category, entries, onSave, onDelete, onGetFeedback, onBack }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [loadingFeedbackId, setLoadingFeedbackId] = useState<string | null>(null);
  const [expandedFeedbackId, setExpandedFeedbackId] = useState<string | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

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
        console.log("Recording stopped. Blob size:", audioBlob.size);
        if (audioBlob.size > 0) {
          onSave(audioBlob, recordingDuration);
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

  return (
    <div className="px-6 py-6 animate-in slide-in-from-right duration-300">
      <button 
        onClick={onBack}
        className="mb-6 flex items-center gap-1 text-rose-500 font-bold text-sm"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Dashboard
      </button>

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">{category.name}</h2>
        <p className="text-slate-400 text-sm mt-1">Record your thoughts and progress.</p>
      </div>

      <div className="flex flex-col items-center justify-center p-10 bg-slate-50 rounded-3xl border border-slate-100 mb-8">
        <div className={`text-6xl font-mono font-black mb-8 ${isRecording ? 'text-red-500 animate-pulse' : 'text-slate-300'}`}>
          {formatTime(recordingDuration)}
        </div>
        
        {!isRecording ? (
          <button 
            onClick={startRecording}
            className="w-20 h-20 bg-red-500 rounded-full shadow-lg shadow-red-200 flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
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

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Past Recordings</h3>
        {entries.length === 0 && (
          <p className="text-slate-400 text-sm italic">No recordings yet.</p>
        )}
        {entries.map((entry) => (
          <div key={entry.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 mb-1">{formatDate(entry.timestamp)}</p>
                <audio controls src={entry.url} className="h-8 w-64" />
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={async () => {
                    setLoadingFeedbackId(entry.id);
                    await onGetFeedback(entry.id, entry.url);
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
                <button 
                  onClick={() => onDelete(entry.id)}
                  className="text-slate-300 hover:text-red-500 p-2 transition-colors"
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
      </div>
    </div>
  );
};
