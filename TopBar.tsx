import React, { useEffect, useState } from 'react';
import { User } from '../types';
import { getQuoteOfTheDay } from '../services/mockDb';
import { Bell, Search } from 'lucide-react';

interface TopBarProps {
  user: User;
}

const TopBar: React.FC<TopBarProps> = ({ user }) => {
  const [quote, setQuote] = useState('');

  useEffect(() => {
    setQuote(getQuoteOfTheDay());
  }, []);

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10">
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
            <h2 className="font-semibold text-slate-800">Welcome, {user.name}</h2>
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                user.role === 'CEO' ? 'bg-purple-100 text-purple-700' :
                user.role === 'AM' ? 'bg-blue-100 text-blue-700' :
                'bg-green-100 text-green-700'
            }`}>
                {user.role}
            </span>
        </div>
        <p className="text-xs text-slate-500 italic mt-0.5">"{quote}"</p>
      </div>

      <div className="flex items-center space-x-4">
        <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
            <input 
                type="text" 
                placeholder="Search anything..." 
                className="pl-9 pr-4 py-1.5 text-sm border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
            />
        </div>
        <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full">
          <Bell size={20} />
          <span className="absolute top-1.5 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <img
          src={user.avatarUrl}
          alt={user.name}
          className="w-9 h-9 rounded-full border border-slate-200"
        />
      </div>
    </header>
  );
};

export default TopBar;
