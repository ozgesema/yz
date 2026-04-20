import React, { useState, useEffect, useMemo } from 'react';
import { DailyNote } from '../types';
import { Plus, Trash2, ChevronLeft, ChevronRight, Calendar as CalIcon, Clock, Circle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { dataService } from '../services/dataService';

export default function DailyPlan({ userId }: { userId: string }) {
  const [notes, setNotes] = useState<DailyNote[]>([]);
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [newNote, setNewNote] = useState('');
  const [type, setType] = useState<DailyNote['type']>('plan');
  const [loading, setLoading] = useState(true);

  // Subscribe to all notes for this user
  useEffect(() => {
    const unsubscribe = dataService.subscribe<DailyNote>('notes', userId, (data) => {
      setNotes(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [userId]);

  const monthNames = [
    "OCAK", "ŞUBAT", "MART", "NİSAN", "MAYIS", "HAZİRAN",
    "TEMMUZ", "AĞUSTOS", "EYLÜL", "EKİM", "KASIM", "ARALIK"
  ];

  const daysOfWeek = ["PZT", "SALI", "ÇRŞ", "PRŞ", "CUMA", "CTS", "PZ"];

  const calendarGrid = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    
    // First day of the month
    const firstDayOfMonth = new Date(year, month, 1);
    // Day of week for the first day (0 = Sunday, 1 = Monday ...)
    // Adjusting to Monday start: (day + 6) % 7
    let startDay = (firstDayOfMonth.getDay() + 6) % 7;
    
    const days = [];
    
    // Fill previous month padding
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDay - 1; i >= 0; i--) {
      days.push({
        day: prevMonthLastDay - i,
        month: month - 1,
        year,
        currentMonth: false
      });
    }
    
    // Fill current month
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        day: i,
        month,
        year,
        currentMonth: true
      });
    }
    
    // Fill next month padding
    const remainingCells = 42 - days.length;
    for (let i = 1; i <= remainingCells; i++) {
      days.push({
        day: i,
        month: month + 1,
        year,
        currentMonth: false
      });
    }
    
    return days;
  }, [viewDate]);

  const formatDate = (date: Date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d.toISOString().split('T')[0];
  };

  const selectedDateStr = formatDate(selectedDate);
  const selectedNotes = notes.filter(n => n.date === selectedDateStr);

  const handlePrevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const handleToday = () => {
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(now);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    
    try {
      await dataService.add('notes', {
        content: newNote,
        date: selectedDateStr,
        type,
        userId
      });
      setNewNote('');
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id: string) => {
    await dataService.delete('notes', id);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-0 pb-20 bg-white shadow-2xl rounded-3xl overflow-hidden border border-slate-200">
      {/* e-Okul Header Banner */}
      <div className="bg-[#4481f7] p-4 lg:p-5 text-white">
        <h2 className="text-lg lg:text-xl font-bold tracking-tight">e-Okul İş Takvimi</h2>
      </div>

      <div className="p-4 lg:p-8 space-y-6 lg:space-y-8">
        {/* Navigation Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between bg-stone-50 p-4 rounded-xl border border-stone-200 gap-4">
          <div className="flex gap-2">
            <button 
              onClick={handlePrevMonth}
              className="p-2 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 transition-colors"
            >
              <ChevronLeft size={20} className="text-slate-600" />
            </button>
            <button 
              onClick={handleNextMonth}
              className="p-2 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 transition-colors"
            >
              <ChevronRight size={20} className="text-slate-600" />
            </button>
            <button 
              onClick={handleToday}
              className="px-4 py-2 bg-[#f0f0f0] border border-slate-300 rounded-md shadow-sm hover:bg-slate-100 transition-colors text-slate-700 font-medium text-sm"
            >
              Bugün
            </button>
          </div>

          <h3 className="text-xl lg:text-2xl font-black text-slate-700 tracking-tight text-center">
            {monthNames[viewDate.getMonth()]} {viewDate.getFullYear()}
          </h3>

          <div className="hidden sm:flex gap-2">
            <button 
              onClick={handleToday}
              className="px-4 py-2 bg-[#f0f0f0] border border-slate-300 rounded-md shadow-sm hover:bg-slate-100 transition-colors text-slate-700 font-medium text-sm"
            >
              Bugün
            </button>
            <button 
              onClick={handlePrevMonth}
              className="p-2 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 transition-colors"
            >
              <ChevronLeft size={20} className="text-slate-600" />
            </button>
            <button 
              onClick={handleNextMonth}
              className="p-2 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 transition-colors"
            >
              <ChevronRight size={20} className="text-slate-600" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Calendar Grid Section */}
          <div className="lg:col-span-3 overflow-x-auto">
            <div className="border border-slate-200 rounded-lg overflow-hidden min-w-[600px] lg:min-w-0">
              {/* Day Headers */}
              <div className="grid grid-cols-7 bg-[#4481f7] text-white">
                {daysOfWeek.map(day => (
                  <div key={day} className="py-2 lg:py-3 text-center text-[10px] lg:text-xs font-black border-r border-white/20 last:border-r-0">
                    {day}
                  </div>
                ))}
              </div>

              {/* Grid Cells */}
              <div className="grid grid-cols-7 auto-rows-fr border-l border-t border-slate-200">
                {calendarGrid.map((item, idx) => {
                  const dateObj = new Date(item.year, item.month, item.day);
                  const dateStr = formatDate(dateObj);
                  const isSelected = selectedDateStr === dateStr;
                  const isToday = formatDate(new Date()) === dateStr;
                  const dayNotes = notes.filter(n => n.date === dateStr);

                  return (
                    <div 
                      key={idx}
                      onClick={() => setSelectedDate(dateObj)}
                      className={cn(
                        "min-h-[80px] lg:min-h-32 p-1 border-r border-b border-slate-200 cursor-pointer transition-all hover:bg-slate-50 group relative",
                        !item.currentMonth && "bg-slate-50/50",
                        isToday && "bg-[#fffce7]", 
                        isSelected && "ring-2 ring-inset ring-blue-400 z-10"
                      )}
                    >
                      <div className="flex justify-end p-1">
                        <span className={cn(
                          "text-[9px] lg:text-[10px] font-bold px-1 lg:px-1.5 py-0.5 rounded bg-[#f0f0f0] border border-slate-200 text-slate-500",
                          !item.currentMonth && "opacity-40"
                        )}>
                          {item.day}
                        </span>
                      </div>
                      
                      <div className="mt-1 flex flex-col gap-1 px-1">
                        {dayNotes.map(note => (
                          <div 
                            key={note.id}
                            className="bg-[#f23c63] text-white text-[8px] lg:text-[9px] font-bold px-1 lg:px-1.5 py-0.5 lg:py-1 rounded shadow-sm truncate"
                            title={note.content}
                          >
                            {note.content}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Side Task Management */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 h-fit">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-200">
                  <CalIcon size={20} />
                </div>
                <h3 className="font-bold text-slate-800 text-lg">İş Ekle/Sil</h3>
              </div>

              <div className="mb-4">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Seçili Tarih</p>
                <p className="font-bold text-blue-600">{selectedDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>

              <form onSubmit={handleAddNote} className="space-y-4 mb-6">
                <input 
                  type="text" 
                  value={newNote}
                  onChange={e => setNewNote(e.target.value)}
                  placeholder="İş tanımı..."
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-sm"
                />
                <button type="submit" className="w-full py-3 bg-[#4481f7] text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-2">
                  <Plus size={18} />
                  Kaydet
                </button>
              </form>

              <div className="space-y-3">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Seçili Günün İşleri</p>
                <AnimatePresence mode="popLayout">
                  {selectedNotes.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs italic bg-white rounded-xl border-2 border-dashed border-slate-200">
                      Henüz iş eklenmedi.
                    </div>
                  ) : (
                    selectedNotes.map((note) => (
                      <motion.div
                        key={note.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between group shadow-sm"
                      >
                        <p className="text-xs font-bold text-slate-700 truncate flex-1">{note.content}</p>
                        <button 
                          onClick={() => handleDelete(note.id)}
                          className="p-1.5 text-slate-300 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
