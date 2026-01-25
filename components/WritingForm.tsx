import React, { useState } from 'react';
import { Category, WriteEntry } from '../types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface WritingFormProps {
  category: Category;
  entries: WriteEntry[];
  onSave: (title: string, content: string) => void;
  onGetFeedback: (id: string, title: string, content: string) => Promise<void>;
  onBack: () => void;
}

export const WritingForm: React.FC<WritingFormProps> = ({ category, entries, onSave, onGetFeedback, onBack }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loadingFeedbackId, setLoadingFeedbackId] = useState<string | null>(null);
  const [expandedFeedbackId, setExpandedFeedbackId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onSave(title, content);
    setTitle('');
    setContent('');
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
        <p className="text-slate-400 text-sm mt-1">Journal your progress.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm mb-10 space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Title</label>
          <input 
            type="text" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Today's Entry..."
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-sm font-bold text-slate-800 placeholder-slate-300"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Content</label>
          <textarea 
            rows={6}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your thoughts here..."
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-sm text-slate-700 placeholder-slate-300 resize-none"
          />
        </div>
        <div className="flex justify-end">
          <button 
            type="submit" 
            disabled={!title.trim() || !content.trim()}
            className="bg-slate-800 text-white px-8 py-3 rounded-xl font-bold text-sm shadow-lg hover:bg-slate-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save Entry
          </button>
        </div>
      </form>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Past Entries</h3>
        {entries.length === 0 && (
          <p className="text-slate-400 text-sm italic">No entries yet.</p>
        )}
        {entries.map((entry) => (
          <div key={entry.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-bold text-slate-800">{entry.title}</h4>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 font-medium">{formatDate(entry.timestamp)}</span>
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
      </div>
    </div>
  );
};
