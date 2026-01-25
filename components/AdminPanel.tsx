
import React, { useState, useRef } from 'react';
import { Category, Video, AppState, CategoryType } from '../types';

interface AdminPanelProps {
  categories: Category[];
  videos: Video[];
  onAddCategory: (name: string, type: CategoryType) => void;
  onDeleteCategory: (id: string) => void;
  onUpdateCategory: (id: string, newName: string) => void;
  onAddVideo: (title: string, url: string, categoryId: string) => void;
  onDeleteVideo: (id: string) => void;
  onUpdateVideoTitle: (id: string, newTitle: string) => void;
  onResetData: () => void;
  onImportData: (data: AppState) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
  categories, videos, onAddCategory, onDeleteCategory, onUpdateCategory, onAddVideo, onDeleteVideo, onUpdateVideoTitle, onResetData, onImportData
}) => {
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<CategoryType>('video');
  const [newVidTitle, setNewVidTitle] = useState('');
  const [newVidUrl, setNewVidUrl] = useState('');
  const [selectedCatId, setSelectedCatId] = useState(categories[0]?.id || '');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Edit State for Videos
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  // Edit State for Categories
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState<string>('');

  const handleAddCat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    onAddCategory(newCatName, newCatType);
    setNewCatName('');
  };

  const handleAddVid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVidTitle.trim() || !newVidUrl.trim() || !selectedCatId) return;
    onAddVideo(newVidTitle, newVidUrl, selectedCatId);
    setNewVidTitle('');
    setNewVidUrl('');
  };

  const startEditing = (vid: Video) => {
    setEditingVideoId(vid.id);
    setEditingTitle(vid.title);
  };

  const cancelEditing = () => {
    setEditingVideoId(null);
    setEditingTitle('');
  };

  const saveEdit = (id: string) => {
    if (editingTitle.trim()) {
      onUpdateVideoTitle(id, editingTitle.trim());
      setEditingVideoId(null);
      setEditingTitle('');
    }
  };

  // Category Editing Handlers
  const startCategoryEditing = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setEditingCategoryName(cat.name);
  };

  const cancelCategoryEditing = () => {
    setEditingCategoryId(null);
    setEditingCategoryName('');
  };

  const saveCategoryEdit = (id: string) => {
    if (editingCategoryName.trim()) {
      onUpdateCategory(id, editingCategoryName.trim());
      setEditingCategoryId(null);
      setEditingCategoryName('');
    }
  };

  const handleExport = () => {
    const state: AppState = { categories, videos };
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tubegoal-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.categories && json.videos) {
          onImportData(json);
        } else {
          alert("Invalid backup file format.");
        }
      } catch (err) {
        alert("Error parsing backup file.");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  return (
    <div className="px-6 py-6 space-y-10 pb-20">
      <section>
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span className="w-2 h-8 bg-rose-500 rounded-full"></span>
          Categories
        </h2>
        <form onSubmit={handleAddCat} className="flex gap-2 mb-4">
          <input 
            type="text" 
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="New Category Name..."
            className="flex-1 px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-sm"
          />
          <select
            value={newCatType}
            onChange={(e) => setNewCatType(e.target.value as CategoryType)}
            className="px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-sm bg-white"
          >
            <option value="video">Video</option>
            <option value="audio">Audio</option>
            <option value="write">Write</option>
          </select>
          <button 
            type="submit"
            className="bg-rose-500 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm active:scale-95 transition-transform"
          >
            Add
          </button>
        </form>
        <div className="space-y-2">
          {categories.map(cat => (
            <div key={cat.id} className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-100 text-sm shadow-sm">
              {editingCategoryId === cat.id ? (
                <div className="flex-1 flex items-center gap-2 mr-2">
                  <input 
                    autoFocus
                    type="text"
                    value={editingCategoryName}
                    onChange={(e) => setEditingCategoryName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') saveCategoryEdit(cat.id); }}
                    className="flex-1 px-2 py-1 rounded border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-sm"
                  />
                  <div className="flex gap-1">
                     <button onClick={cancelCategoryEditing} className="text-xs text-slate-400">Cancel</button>
                     <button onClick={() => saveCategoryEdit(cat.id)} className="text-xs text-rose-500 font-bold">Save</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-1 flex-1">
                  <span className="font-medium text-slate-700 flex-1 mr-2 break-all">
                    {cat.name}
                  </span>
                  <button 
                    onClick={() => startCategoryEditing(cat)}
                    className="text-slate-300 hover:text-slate-500 transition-colors p-1"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                  </button>
                  <button 
                    onClick={() => onDeleteCategory(cat.id)}
                    className="text-slate-300 hover:text-red-500 p-1 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
          <span className="w-2 h-8 bg-blue-500 rounded-full"></span>
          Add Videos
        </h2>
        <p className="text-[10px] text-slate-400 mb-4 px-1 leading-tight">
          Note: Some YouTube videos (e.g. music videos, age-restricted content) may have embedding disabled by the owner and might show playback errors.
        </p>
        <form onSubmit={handleAddVid} className="space-y-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <input 
            type="text" 
            value={newVidTitle}
            onChange={(e) => setNewVidTitle(e.target.value)}
            placeholder="Video Title"
            className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-sm"
          />
          <input 
            type="text" 
            value={newVidUrl}
            onChange={(e) => setNewVidUrl(e.target.value)}
            placeholder="YouTube URL"
            className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-sm"
          />
          <select 
            value={selectedCatId}
            onChange={(e) => setSelectedCatId(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-sm appearance-none bg-white"
          >
            <option value="">Select Category</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <button 
            type="submit"
            className="w-full bg-slate-800 text-white px-4 py-3 rounded-xl text-sm font-bold shadow-sm active:scale-95 transition-transform"
          >
            Save Video
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">All Videos</h2>
        <div className="grid grid-cols-2 gap-3">
          {videos.map(vid => (
            <div key={vid.id} className="bg-white rounded-xl overflow-hidden border border-slate-100 relative group flex flex-col shadow-sm">
              <div className="relative aspect-video">
                <img src={vid.thumbnailUrl} alt={vid.title} className="w-full h-full object-cover" />
                <button 
                  onClick={() => onDeleteVideo(vid.id)}
                  className="absolute top-1 right-1 bg-white/90 p-1.5 rounded-full text-red-500 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              <div className="p-2 flex-1 flex flex-col justify-between">
                {editingVideoId === vid.id ? (
                  <div className="space-y-1">
                    <input 
                      autoFocus
                      type="text"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      className="w-full text-[10px] border border-slate-200 p-1 rounded focus:outline-none focus:ring-1 focus:ring-rose-500"
                    />
                    <div className="flex justify-end gap-1">
                       <button onClick={cancelEditing} className="text-[9px] text-slate-400">Cancel</button>
                       <button onClick={() => saveEdit(vid.id)} className="text-[9px] text-rose-500 font-bold">Save</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-start gap-1">
                    <p className="text-[10px] font-bold text-slate-700 line-clamp-2 leading-tight flex-1">
                      {vid.title}
                    </p>
                    <button 
                      onClick={() => startEditing(vid)}
                      className="text-slate-300 hover:text-slate-500 transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
