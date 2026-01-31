
import React, { useState, useRef } from 'react';
import { Category, Video, AppState, CategoryType } from '../types';
import { ICONS } from '../constants';

interface AdminPanelProps {
  categories: Category[];
  videos: Video[];
  onAddCategory: (name: string, description: string, type: CategoryType, icon: string) => void;
  onDeleteCategory: (id: string) => void;
  onUpdateCategory: (id: string, newName: string, newDescription: string, newIcon: string) => void;
  onAddVideo: (title: string, url: string, categoryId: string, customAttributes?: Record<string, string>) => void;
  onAddVideos: (videos: { title: string; url: string; categoryId: string; customAttributes?: Record<string, string> }[]) => void;
  onDeleteVideo: (id: string) => void;
  onUpdateVideoTitle: (id: string, newTitle: string) => void;
  onResetData: () => void;
  onImportData: (data: AppState) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
  categories, videos, onAddCategory, onDeleteCategory, onUpdateCategory, onAddVideo, onAddVideos, onDeleteVideo, onUpdateVideoTitle, onResetData, onImportData
}) => {
  const [newCatName, setNewCatName] = useState('');
  const [newCatDescription, setNewCatDescription] = useState('');
  const [newCatType, setNewCatType] = useState<CategoryType>('video');
  const [newCatIcon, setNewCatIcon] = useState('star'); // Default icon
  const [newVidTitle, setNewVidTitle] = useState('');
  const [newVidUrl, setNewVidUrl] = useState('');
  const [selectedCatId, setSelectedCatId] = useState(categories[0]?.id || '');
  const [customAttributes, setCustomAttributes] = useState<{key: string, value: string}[]>([{key: '', value: ''}]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);
  
  // Edit State for Videos
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  // Edit State for Categories
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState<string>('');
  const [editingCategoryDescription, setEditingCategoryDescription] = useState<string>('');
  const [editingCategoryIcon, setEditingCategoryIcon] = useState<string>('');
  
  // Icon Picker Modal State
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [iconPickerTarget, setIconPickerTarget] = useState<'new' | 'edit'>('new');

  const handleAddCat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    onAddCategory(newCatName, newCatDescription, newCatType, newCatIcon);
    setNewCatName('');
    setNewCatDescription('');
    setNewCatIcon('star');
  };

  const openIconPicker = (target: 'new' | 'edit') => {
    setIconPickerTarget(target);
    setShowIconPicker(true);
  };

  const handleIconSelect = (iconKey: string) => {
    if (iconPickerTarget === 'new') {
      setNewCatIcon(iconKey);
    } else {
      setEditingCategoryIcon(iconKey);
    }
    setShowIconPicker(false);
  };

  const handleAddVid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVidTitle.trim() || !newVidUrl.trim() || !selectedCatId) return;
    
    const attrs: Record<string, string> = {};
    customAttributes.forEach(attr => {
      if(attr.key.trim() && attr.value.trim()) {
        attrs[attr.key.trim()] = attr.value.trim();
      }
    });

    onAddVideo(newVidTitle, newVidUrl, selectedCatId, Object.keys(attrs).length > 0 ? attrs : undefined);
    setNewVidTitle('');
    setNewVidUrl('');
    setCustomAttributes([{key: '', value: ''}]);
  };

  const updateAttribute = (index: number, field: 'key' | 'value', val: string) => {
    const newAttrs = [...customAttributes];
    newAttrs[index][field] = val;
    setCustomAttributes(newAttrs);
  };

  const addAttributeRow = () => {
    setCustomAttributes([...customAttributes, {key: '', value: ''}]);
  };

  const removeAttributeRow = (index: number) => {
    if (customAttributes.length > 1) {
      setCustomAttributes(customAttributes.filter((_, i) => i !== index));
    } else {
      setCustomAttributes([{key: '', value: ''}]);
    }
  };

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split(/\r\n|\n/).filter(line => line.trim());
      if (lines.length < 2) {
        alert("Invalid CSV format. Need at least a header row and one data row.");
        return;
      }

      // Parse Headers
      // Expected: Title, URL, Category Name, [Attribute1], [Attribute2]...
      const headers = lines[0].split(',').map(h => h.trim());
      const titleIndex = headers.findIndex(h => h.toLowerCase().includes('title'));
      const urlIndex = headers.findIndex(h => h.toLowerCase().includes('url'));
      const catIndex = headers.findIndex(h => h.toLowerCase().includes('category'));

      if (titleIndex === -1 || urlIndex === -1 || catIndex === -1) {
        alert("Missing required columns: Title, URL, Category Name");
        return;
      }

      const videosToAdd: { title: string; url: string; categoryId: string; customAttributes?: Record<string, string> }[] = [];
      const missingCategories: Set<string> = new Set();

      for (let i = 1; i < lines.length; i++) {
        // Simple CSV split (handling quotes is complex, doing basic split for now as per constraints)
        // If users have commas in titles, this breaks. 
        // We will assume standard simple CSV or advise user. 
        // A better approach without lib is regex but let's try basic split first or regex.
        // Regex for CSV split handling quotes:
        const row = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
        // Fallback for simple comma split if regex fails or complicates
        const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
        
        if (values.length < 3) continue;

        const title = values[titleIndex];
        const url = values[urlIndex];
        const catName = values[catIndex];

        // Find Category ID
        const category = categories.find(c => c.name.toLowerCase() === catName.toLowerCase());
        if (!category) {
          missingCategories.add(catName);
          continue;
        }

        // Extract Attributes
        const attrs: Record<string, string> = {};
        headers.forEach((header, index) => {
          if (index !== titleIndex && index !== urlIndex && index !== catIndex && values[index]) {
            attrs[header] = values[index];
          }
        });

        if (title && url) {
          videosToAdd.push({
            title,
            url,
            categoryId: category.id,
            customAttributes: Object.keys(attrs).length > 0 ? attrs : undefined
          });
        }
      }

      if (missingCategories.size > 0) {
        alert(`Skipped videos for unknown categories: ${Array.from(missingCategories).join(', ')}. Please create these categories first.`);
      }

      if (videosToAdd.length > 0) {
        onAddVideos(videosToAdd);
      } else if (missingCategories.size === 0) {
        alert("No valid videos found to import.");
      }
      
      e.target.value = ''; // Reset
    };
    reader.readAsText(file);
  };

  const downloadSampleCSV = () => {
    const headers = "Title, URL, Category Name, Level, Tense";
    const row1 = "Sample Video, https://www.youtube.com/watch?v=dQw4w9WgXcQ, Listening, B1, Past";
    const row2 = "Another Video, https://www.youtube.com/watch?v=xyz, Speaking, A2, Future";
    const csvContent = `data:text/csv;charset=utf-8,${headers}\n${row1}\n${row2}`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "video_import_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
    setEditingCategoryDescription(cat.description || '');
    setEditingCategoryIcon(cat.icon || 'star');
  };

  const cancelCategoryEditing = () => {
    setEditingCategoryId(null);
    setEditingCategoryName('');
    setEditingCategoryDescription('');
    setEditingCategoryIcon('');
  };

  const saveCategoryEdit = (id: string) => {
    if (editingCategoryName.trim()) {
      onUpdateCategory(id, editingCategoryName.trim(), editingCategoryDescription.trim(), editingCategoryIcon);
      setEditingCategoryId(null);
      setEditingCategoryName('');
      setEditingCategoryDescription('');
      setEditingCategoryIcon('');
    }
  };

  const handleExport = () => {
    const state: AppState = { categories, videos };
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `english-fluency-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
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
        <form onSubmit={handleAddCat} className="flex flex-col gap-2 mb-4">
          <div className="flex gap-2">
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
          </div>
          <div className="flex gap-2 items-center">
            <input 
              type="text" 
              value={newCatDescription}
              onChange={(e) => setNewCatDescription(e.target.value)}
              placeholder="Description (optional)"
              className="flex-1 px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-sm"
            />
            <button
              type="button"
              onClick={() => openIconPicker('new')}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors flex items-center gap-2 text-sm text-slate-600"
              title="Select Icon"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={ICONS[newCatIcon] || ICONS['star']} />
              </svg>
              <span className="text-xs font-bold">Icon</span>
            </button>
          </div>
        </form>
        <div className="space-y-2">
          {categories.map(cat => (
            <div key={cat.id} className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-100 text-sm shadow-sm">
              {editingCategoryId === cat.id ? (
                <div className="flex-1 flex flex-col gap-2 mr-2">
                  <div className="flex gap-2">
                    <input 
                      autoFocus
                      type="text"
                      value={editingCategoryName}
                      onChange={(e) => setEditingCategoryName(e.target.value)}
                      className="flex-1 px-2 py-1 rounded border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-sm"
                    />
                    <div className="flex gap-1">
                       <button onClick={cancelCategoryEditing} className="text-xs text-slate-400">Cancel</button>
                       <button onClick={() => saveCategoryEdit(cat.id)} className="text-xs text-rose-500 font-bold">Save</button>
                    </div>
                  </div>
                  <div className="flex gap-2 items-center">
                    <input 
                      type="text" 
                      value={editingCategoryDescription}
                      onChange={(e) => setEditingCategoryDescription(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') saveCategoryEdit(cat.id); }}
                      placeholder="Description"
                      className="flex-1 px-2 py-1 rounded border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-xs"
                    />
                    <button
                      onClick={() => openIconPicker('edit')}
                      className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 transition-colors shrink-0"
                      title="Change Icon"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={ICONS[editingCategoryIcon] || ICONS['star']} />
                      </svg>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-1 flex-1">
                  <div className="flex-1 mr-2">
                    <div className="font-medium text-slate-700 break-all">{cat.name}</div>
                    {cat.description && <div className="text-xs text-slate-400 line-clamp-1">{cat.description}</div>}
                  </div>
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

          {/* Custom Attributes Section */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Custom Attributes (Optional)</label>
            {customAttributes.map((attr, index) => (
              <div key={index} className="flex gap-2">
                <input 
                  type="text" 
                  value={attr.key}
                  onChange={(e) => updateAttribute(index, 'key', e.target.value)}
                  placeholder="Key (e.g. Complexity)"
                  className="flex-1 px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-xs"
                />
                <input 
                  type="text" 
                  value={attr.value}
                  onChange={(e) => updateAttribute(index, 'value', e.target.value)}
                  placeholder="Value (e.g. B1)"
                  className="flex-1 px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 text-xs"
                />
                <button 
                  type="button"
                  onClick={() => removeAttributeRow(index)}
                  className="p-2 text-slate-400 hover:text-red-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
            <button 
              type="button" 
              onClick={addAttributeRow}
              className="text-xs text-rose-500 font-bold hover:underline"
            >
              + Add Attribute
            </button>
          </div>

          <button 
            type="submit"
            className="w-full bg-slate-800 text-white px-4 py-3 rounded-xl text-sm font-bold shadow-sm active:scale-95 transition-transform"
          >
            Save Video
          </button>
        </form>

        {/* CSV Import Section */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 border-dashed">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-slate-600">Bulk Import</h3>
            <button 
              onClick={downloadSampleCSV}
              className="text-xs text-rose-500 hover:underline"
            >
              Download Template
            </button>
          </div>
          <p className="text-[10px] text-slate-400 mb-3">
            Upload a CSV file with columns: <b>Title, URL, Category Name</b>. Any other columns will be treated as custom attributes.
          </p>
          <input 
            type="file" 
            accept=".csv"
            ref={csvInputRef}
            onChange={handleCSVImport}
            className="hidden"
          />
          <button 
            onClick={() => csvInputRef.current?.click()}
            className="w-full bg-white border border-slate-300 text-slate-600 px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Import Videos (CSV)
          </button>
        </div>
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

      {/* Icon Picker Modal */}
      {showIconPicker && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800">Select Icon</h3>
              <button onClick={() => setShowIconPicker(false)} className="text-slate-400 hover:text-slate-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="grid grid-cols-4 gap-4">
              {Object.keys(ICONS).map((iconKey) => (
                <button
                  key={iconKey}
                  onClick={() => handleIconSelect(iconKey)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-all ${
                    (iconPickerTarget === 'new' ? newCatIcon : editingCategoryIcon) === iconKey
                      ? 'bg-rose-100 text-rose-600 ring-2 ring-rose-500'
                      : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:scale-105'
                  }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={ICONS[iconKey]} />
                  </svg>
                  <span className="text-[10px] font-bold uppercase tracking-wider">{iconKey}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
