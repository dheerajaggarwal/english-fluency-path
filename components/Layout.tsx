
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { View } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView?: View; // Optional now, or derived from location
  onLogout: () => void;
  isAdmin: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, onLogout, isAdmin }) => {
  const navigate = useNavigate();
  
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 relative">
      <header className="bg-white border-b px-4 md:px-8 py-4 sticky top-0 z-40 shadow-sm">
        <div className="container mx-auto flex justify-between items-center">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => navigate('/')}
          >
            <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center text-white shadow-md">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zm-4 0H9v2h2V9z" clipRule="evenodd" />
              </svg>
            </div>
            <h1 className="text-xl font-black bg-gradient-to-r from-red-600 to-rose-500 bg-clip-text text-transparent">
              Fluency Tracker
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={onLogout}
              className="text-slate-400 hover:text-slate-600 text-xs font-bold uppercase tracking-wider px-3"
            >
              Sign Out
            </button>
            {isAdmin && (
              <button 
                onClick={() => navigate('/admin')}
                className="p-2 rounded-xl transition-all bg-slate-100 text-slate-500 hover:bg-slate-200"
                title="Manage Categories"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 md:px-8 max-w-6xl">
        {children}
      </main>

      <nav className="bg-white/80 backdrop-blur-md border-t px-6 py-4 flex justify-around items-center sticky bottom-0 z-40">
        <div className="container mx-auto flex justify-around max-w-lg">
          <button 
            onClick={() => navigate('/')}
            className="flex flex-col items-center gap-1 transition-colors text-slate-400 hover:text-slate-600"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="text-[10px] font-bold uppercase tracking-wider">Dashboard</span>
          </button>

          <div 
            className="w-14 h-14 -mt-10 bg-gradient-to-br from-rose-500 to-red-600 rounded-full flex items-center justify-center text-white shadow-xl border-4 border-slate-50 cursor-pointer hover:scale-105 transition-transform active:scale-95" 
            onClick={() => navigate('/')}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            </svg>
          </div>

          <button 
            onClick={() => navigate('/admin')}
            className="flex flex-col items-center gap-1 transition-colors text-slate-400 hover:text-slate-600"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <span className="text-[10px] font-bold uppercase tracking-wider">Manage</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
