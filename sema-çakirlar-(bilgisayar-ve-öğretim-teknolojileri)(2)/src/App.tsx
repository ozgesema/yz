/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  BookOpen, 
  MessageSquare, 
  Calendar, 
  LayoutDashboard, 
  Plus, 
  LogOut, 
  ExternalLink,
  Search,
  ChevronRight,
  UserPlus,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import Dashboard from './components/Dashboard';
import Resources from './components/Resources';
import Students from './components/Students';
import DailyPlan from './components/DailyPlan';
import { auth } from './firebase';
import { User } from 'firebase/auth';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'resources' | 'students' | 'daily'>('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    // Check local storage for persistent session
    const savedUser = localStorage.getItem('app_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const closeSidebar = () => setIsSidebarOpen(false);
  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (loginData.username === 'semacakirlar' && loginData.password === '1234') {
      const mockUser = {
        uid: 'sema-cakirlar-fixed-uid',
        displayName: 'Sema ÇAKIRLAR',
        email: 'semacakirlar@gmail.com',
        photoURL: 'https://picsum.photos/seed/sema/100/100'
      } as User;
      
      setUser(mockUser);
      localStorage.setItem('app_user', JSON.stringify(mockUser));
    } else {
      setLoginError('Kullanıcı adı veya şifre hatalı!');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('app_user');
    setLoginData({ username: '', password: '' });
    setLoginError('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[--color-bg-natural]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[--color-bg-natural] p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full space-y-8 bg-white p-8 rounded-[2.5rem] shadow-xl border border-[rgba(107,112,92,0.1)]"
        >
          <div className="bg-[--color-primary] w-20 h-20 rounded-3xl mx-auto flex items-center justify-center text-white shadow-2xl shadow-primary/20">
            <BookOpen size={40} />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-[--color-text-natural] mb-2">Hoş Geldiniz</h1>
            <p className="text-[--color-text-muted]">Lütfen bilgilerinizi girerek devam edin.</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-[--color-text-muted] mb-1.5 ml-1">Kullanıcı Adı</label>
              <input 
                required
                type="text"
                value={loginData.username}
                onChange={e => setLoginData({...loginData, username: e.target.value})}
                className="w-full px-4 py-3.5 bg-[--color-bg-natural] border border-[rgba(107,112,92,0.2)] rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                placeholder=""
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-[--color-text-muted] mb-1.5 ml-1">Şifre</label>
              <input 
                required
                type="password"
                value={loginData.password}
                onChange={e => setLoginData({...loginData, password: e.target.value})}
                className="w-full px-4 py-3.5 bg-[--color-bg-natural] border border-[rgba(107,112,92,0.2)] rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                placeholder=""
              />
            </div>
            
            <AnimatePresence>
              {loginError && (
                <motion.p 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-red-500 text-sm font-bold text-center"
                >
                  {loginError}
                </motion.p>
              )}
            </AnimatePresence>

            <button 
              type="submit"
              className="w-full bg-[--color-primary] text-white font-bold py-4 px-6 rounded-2xl shadow-lg shadow-primary/10 hover:bg-[--color-text-muted] transition-all active:scale-95 mt-4"
            >
              Giriş Yap
            </button>
          </form>
          
          <p className="text-center text-xs text-[--color-text-muted] pt-4">
            Sema ÇAKIRLAR Öğretmen Paneli &copy; 2026
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[--color-bg-natural] overflow-hidden font-sans relative">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSidebar}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 w-80 sidebar-natural flex flex-col h-full z-50 transition-transform duration-300 transform lg:relative lg:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-8 pb-4">
          <div className="flex items-center justify-between mb-8 lg:mb-12">
            <div className="flex items-center gap-3">
              <div className="bg-[--color-accent] w-10 h-10 rounded-xl flex items-center justify-center text-[--color-primary] shadow-sm">
                <BookOpen size={20} />
              </div>
              <h2 className="font-bold text-xl tracking-tight text-[--color-text-natural] leading-tight text-left">Sema ÇAKIRLAR (♓)<br/><span className="text-sm font-medium text-[--color-text-muted] font-sans tracking-wide uppercase">ÖĞRETMEN SAYFASI</span></h2>
            </div>
            <button onClick={closeSidebar} className="lg:hidden p-2 text-[--color-text-muted] hover:text-[--color-primary]">
              <ChevronRight className="rotate-180" size={24} />
            </button>
          </div>
          
          <nav className="space-y-2">
            {[
              { id: 'dashboard', label: 'Kontrol Paneli', icon: LayoutDashboard },
              { id: 'resources', label: 'Kaynaklar', icon: BookOpen },
              { id: 'students', label: 'Öğrenciler', icon: Users },
              { id: 'daily', label: 'Günlük Akış', icon: Calendar },
            ].filter(item => item.id !== 'students' || true).map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  closeSidebar();
                }}
                className={cn(
                  "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group relative",
                  activeTab === item.id 
                    ? "bg-[--color-accent]/30 text-[--color-primary] font-bold" 
                    : "text-[--color-text-muted] hover:bg-white/50 hover:text-[--color-primary]"
                )}
              >
                {activeTab === item.id && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute left-0 w-2 h-10 bg-[--color-primary] rounded-r-full"
                  />
                )}
                <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-[--color-primary]" : "text-[--color-nature] group-hover:text-[--color-primary]")} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-[rgba(107,112,92,0.1)]">
          <div className="flex items-center gap-3 p-3 bg-white/40 rounded-2xl">
            <img src={user.photoURL || "https://picsum.photos/seed/teacher/100/100"} className="w-10 h-10 rounded-xl object-cover" referrerPolicy="no-referrer" />
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold text-[--color-text-natural] truncate">{user.displayName}</p>
              <p className="text-xs text-[--color-text-muted] truncate">{user.email}</p>
            </div>
            <button 
              onClick={handleLogout} 
              className="p-3 text-[--color-text-muted] hover:text-red-500 hover:bg-red-50 rounded-xl transition-all group/logout relative"
              title="Çıkış Yap"
            >
              <LogOut size={20} className="group-hover/logout:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative h-full px-4 lg:px-8">
        <header className="sticky top-0 bg-[--color-bg-natural]/80 backdrop-blur-md z-20 py-4 lg:py-8 flex items-center justify-between border-b border-[rgba(107,112,92,0.1)] gap-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleSidebar}
              className="lg:hidden p-2 bg-white rounded-xl border border-[rgba(107,112,92,0.2)] text-[--color-text-muted]"
            >
              <ChevronRight className={cn("transition-transform", isSidebarOpen && "rotate-180")} size={20} />
            </button>
            <h1 className="text-xl lg:text-3xl font-serif text-[--color-text-natural] truncate">
              {activeTab === 'dashboard' && 'Kontrol Paneli'}
              {activeTab === 'resources' && 'Kaynaklar'}
              {activeTab === 'students' && 'Öğrenciler'}
              {activeTab === 'daily' && 'Günlük Akış'}
            </h1>
          </div>
          
          <div className="flex items-center gap-2 lg:gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[--color-text-muted]" />
              <input 
                type="text" 
                placeholder="Ara..." 
                className="pl-10 pr-4 py-2 bg-white border border-[rgba(107,112,92,0.2)] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all w-40 md:w-64"
              />
            </div>
            <button className="bg-[--color-primary] text-white p-2 lg:p-2.5 rounded-xl shadow-lg shadow-primary/10 hover:scale-105 active:scale-95 transition-all">
              <Plus size={20} />
            </button>
          </div>
        </header>

        <section className="py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {activeTab === 'dashboard' && <Dashboard user={user} setActiveTab={setActiveTab} />}
              {activeTab === 'resources' && <Resources userId={user.uid} />}
              {activeTab === 'students' && <Students userId={user.uid} />}
              {activeTab === 'daily' && <DailyPlan userId={user.uid} />}
            </motion.div>
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
