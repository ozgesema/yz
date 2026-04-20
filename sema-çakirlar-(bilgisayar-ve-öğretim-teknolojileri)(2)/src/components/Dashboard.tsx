import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { Resource, Student } from '../types';
import { motion } from 'motion/react';
import { Users, BookOpen, Clock, Activity, ArrowUpRight } from 'lucide-react';
import { dataService } from '../services/dataService';

export default function Dashboard({ user, setActiveTab }: { user: User, setActiveTab: (tab: any) => void }) {
  const [stats, setStats] = useState({ students: 0, resources: 0 });

  useEffect(() => {
    const unsubStudents = dataService.subscribe<Student>('students', user.uid, (data) => {
      setStats(prev => ({ ...prev, students: data.length }));
    });
    const unsubResources = dataService.subscribe<Resource>('resources', user.uid, (data) => {
      setStats(prev => ({ ...prev, resources: data.length }));
    });
    return () => { unsubStudents(); unsubResources(); };
  }, [user.uid]);

  const cards = [
    { label: 'Kayıtlı Öğrenci', value: stats.students, icon: Users, color: 'bg-[--color-primary]', shadow: 'shadow-primary/10' },
    { label: 'Kaynak Arşivi', value: stats.resources, icon: BookOpen, color: 'bg-[--color-secondary]', shadow: 'shadow-secondary/10' },
    { label: 'Bugünkü Planlar', value: 0, icon: Clock, color: 'bg-[--color-accent]', shadow: 'shadow-accent/10' },
    { label: 'Aktif Mesajlar', value: 0, icon: Activity, color: 'bg-[--color-nature]', shadow: 'shadow-nature/10' },
  ];

  return (
    <div className="relative -m-8 p-8 min-h-screen">
      {/* Pastel Gradient Background Layer */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <div className="absolute inset-0 bg-[--color-bg-natural]/30" />
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-orange-200/40 blur-[120px]" />
        <div className="absolute bottom-[20%] right-[-5%] w-[40%] h-[40%] rounded-full bg-rose-200/40 blur-[100px]" />
        <div className="absolute top-[40%] left-[60%] w-[30%] h-[30%] rounded-full bg-amber-200/30 blur-[80px]" />
        <div className="absolute bottom-[-10%] left-[20%] w-[45%] h-[45%] rounded-full bg-pink-200/30 blur-[110px]" />
      </div>

      <div className="relative z-10 space-y-12">
        <header className="relative py-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl lg:text-6xl font-serif text-[--color-text-natural] tracking-tight leading-tight">
              Merhaba <span className="text-[--color-primary] italic">{user.displayName?.split(' ')[0]}</span> 👋
            </h1>
            <p className="text-[--color-text-muted] mt-3 text-lg font-medium max-w-2xl leading-relaxed">
              Bugün neler yapmayı planlıyorsunuz? İşte sizin için hazırladığımız hızlı özet ve kısayollar.
            </p>
          </motion.div>
          {/* Subtle line indicator */}
          <div className="absolute bottom-0 left-0 w-24 h-1 bg-[--color-primary] rounded-full opacity-20" />
        </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white/60 backdrop-blur-md border border-white/40 shadow-xl shadow-slate-200/20 rounded-[2.5rem] p-6 group cursor-pointer hover:translate-y-[-4px] transition-all duration-300"
          >
            <div className={`w-14 h-14 ${card.color} ${card.shadow} rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform`}>
              <card.icon size={24} />
            </div>
            <h3 className="text-[--color-text-muted] font-bold text-xs uppercase tracking-wider mb-1 font-sans">{card.label}</h3>
            <div className="flex items-end justify-between">
              <span className="text-4xl font-bold text-[--color-text-natural] font-sans">{card.value}</span>
              <div className="w-8 h-8 rounded-full bg-[--color-bg-natural] flex items-center justify-center text-[--color-text-muted] group-hover:bg-[--color-primary] group-hover:text-white transition-colors">
                <ArrowUpRight size={16} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
        <div className="lg:col-span-2 bg-white/60 backdrop-blur-md border border-white/40 shadow-xl shadow-slate-200/20 rounded-[2.5rem] p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold text-[--color-text-natural]">Günlük Akış</h3>
            <button className="text-sm font-bold text-[--color-primary] hover:underline" onClick={() => setActiveTab('daily')}>Tümünü Gör</button>
          </div>
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-4 p-4 rounded-2xl hover:bg-white/40 transition-colors border border-transparent hover:border-white/60">
                <div className="w-12 h-12 rounded-xl bg-[--color-accent] text-[--color-primary] flex items-center justify-center font-bold flex-shrink-0">
                  0{i}
                </div>
                <div>
                  <h4 className="font-bold text-[--color-text-natural]">Örnek Hatırlatıcı</h4>
                  <p className="text-sm text-[--color-text-muted]">Bu alan günlük eklemiş olduğunuz notları ve planları gösterecek.</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-[--color-primary] to-[#585D4A] p-8 text-white border-none shadow-2xl rounded-[2.5rem] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
          <h3 className="text-2xl font-bold mb-6 relative z-10">Hızlı İşlemler</h3>
          <div className="space-y-4 relative z-10">
            <button 
              onClick={() => setActiveTab('students')}
              className="w-full p-6 bg-white/20 hover:bg-white/30 rounded-[2rem] flex flex-col items-center gap-4 transition-all border-2 border-white/20 group"
            >
              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-[--color-primary] shadow-xl group-hover:scale-110 transition-transform">
                <Users size={32} />
              </div>
              <div className="text-center">
                <p className="font-black text-lg">Tüm Sınıf Şubeleri (5A, 6M vs.)</p>
                <p className="text-sm text-white/70">Listenizi aktarmak için önce bir sınıf seçiniz.</p>
              </div>
            </button>
            <button 
              onClick={() => setActiveTab('resources')}
              className="w-full p-4 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center gap-4 transition-all"
            >
              <BookOpen size={20} className="text-white/70" />
              <span className="font-bold">Yeni Kaynak Ekle</span>
            </button>
            <button 
              onClick={() => setActiveTab('daily')}
              className="w-full p-4 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center gap-4 transition-all"
            >
              <Clock size={20} className="text-white/70" />
              <span className="font-bold">Plan Hazırla</span>
            </button>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
