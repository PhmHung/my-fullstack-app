import { Menu, Search, User, Bell } from 'lucide-react';

export default function Header() {
  return (
    <header className="h-16 bg-white/80 backdrop-blur-lg border-b border-slate-200 flex items-center justify-between px-6 z-10 sticky top-0 shadow-sm shadow-slate-100/50">
      <div className="flex items-center text-slate-500 w-full max-w-xl">
        <button className="md:hidden mr-4 hover:text-slate-800 transition-colors">
          <Menu size={24} />
        </button>
        <div className="relative w-full max-w-md hidden sm:block group">
          <Search className="absolute left-3.5 top-2.5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Quick search (Ctrl+K)..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm bg-slate-100/50 focus:bg-white transition-all duration-300 placeholder:text-slate-400 font-medium"
          />
        </div>
      </div>
      <div className="flex items-center space-x-5">
        <button className="relative text-slate-500 hover:text-slate-800 transition-colors">
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
        </button>
        <div className="h-6 w-px bg-slate-200"></div>
        <button className="flex items-center space-x-2 p-1.5 border border-transparent rounded-full hover:bg-slate-50 transition-colors focus:bg-slate-100">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-100 to-purple-100 flex items-center justify-center border border-indigo-50">
            <User size={16} className="text-indigo-600" />
          </div>
          <span className="text-sm font-semibold text-slate-700 hidden lg:block mr-2">Admin</span>
        </button>
      </div>
    </header>
  );
}
