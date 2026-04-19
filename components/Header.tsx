
import React from 'react';
import { ScholarIcon, SettingsIcon } from './IconComponents';

interface HeaderProps {
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
  return (
    <header className="bg-gradient-to-r from-blue-600 to-indigo-700 shadow-xl p-4 flex items-center justify-between sticky top-0 z-10 transition-all">
        <div className="flex items-center space-x-4">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center p-1 border border-white/30 shadow-inner transform hover:rotate-3 transition-transform cursor-pointer">
                <ScholarIcon className="h-10 w-10 text-white drop-shadow-lg" />
            </div>
            <div>
                <h1 className="text-2xl font-black text-white tracking-tight">Gia sư cá nhân</h1>
                <p className="text-blue-100 text-sm font-medium">Gia sư AI - Cùng bạn chinh phục kiến thức</p>
            </div>
        </div>
        
        <button 
          onClick={onOpenSettings}
          className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl border border-white/30 text-white shadow-lg transition-all active:scale-90 group"
          title="Tùy chỉnh giao diện"
        >
          <SettingsIcon className="w-6 h-6 group-hover:rotate-90 transition-transform duration-500" />
        </button>
    </header>
  );
};
