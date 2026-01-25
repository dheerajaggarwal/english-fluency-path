import React, { useState } from 'react';
import { Category, WriteEntry } from '../types';

interface WritingFormProps {
  category: Category;
  entries: WriteEntry[];
  onSave: (title: string, content: string) => void;
  onBack: () => void;
}

export const WritingForm: React.FC<WritingFormProps> = ({ category, entries, onSave, onBack }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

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
              <span className="text-xs text-slate-400 font-medium">{formatDate(entry.timestamp)}</span>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{entry.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
