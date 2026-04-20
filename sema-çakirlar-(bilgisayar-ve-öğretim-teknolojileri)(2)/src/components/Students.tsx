import React, { useState, useEffect } from 'react';
import { Student } from '../types';
import { UserPlus, Trash2, Mail, FileUp, X, Check, LayoutDashboard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { dataService } from '../services/dataService';

export default function Students({ userId }: { userId: string }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [newStudent, setNewStudent] = useState({ name: '', number: '', email: '' });
  const [showAdd, setShowAdd] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  
  const branches = [
    '5A', '5B', 
    '6A', '6B', '6C', '6D', '6E', '6F', '6G', '6H', '6I', '6J', '6K', '6L', '6M'
  ];
  const [selectedBranch, setSelectedBranch] = useState(branches[0]);

  useEffect(() => {
    const unsubscribe = dataService.subscribe<Student>('students', userId, (data) => {
      setStudents(data.sort((a, b) => b.addedAt - a.addedAt));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [userId]);

  const filteredStudents = students.filter(s => s.branch === selectedBranch);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.name) return;
    try {
      await dataService.add('students', {
        ...newStudent,
        branch: selectedBranch,
        userId
      });
      setNewStudent({ name: '', number: '', email: '' });
      setShowAdd(false);
    } catch (e) { console.error(e); }
  };

  const handleBulkImport = async () => {
    const lines = bulkText.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    if (lines.length === 0) return;

    setIsImporting(true);
    try {
      for (const line of lines) {
        // Support format: "Number Name" or just "Name"
        const match = line.match(/^(\d+)\s+(.+)$/);
        const number = match ? match[1] : '';
        const name = match ? match[2] : line;

        await dataService.add('students', {
          name,
          number,
          email: '',
          branch: selectedBranch,
          userId
        });
      }
      setBulkText('');
      setShowBulkModal(false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsImporting(false);
    }
  };

  const handleDelete = async (id: string) => {
    await dataService.delete('students', id);
  };

  const [isConfirmingClear, setIsConfirmingClear] = useState(false);

  const handleClearBranch = async () => {
    if (!isConfirmingClear) {
      setIsConfirmingClear(true);
      setTimeout(() => setIsConfirmingClear(false), 3000); // Reset after 3s
      return;
    }

    setIsConfirmingClear(false);
    setLoading(true);
    try {
      for (const st of filteredStudents) {
        await dataService.delete('students', st.id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-slate-500 font-medium mb-1">Sınıf Listesi</h2>
          <p className="text-2xl lg:text-3xl font-black text-slate-900">Öğrencileri Yönet</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {filteredStudents.length > 0 && (
            <button 
              onClick={handleClearBranch}
              className={cn(
                "flex items-center justify-center gap-2 font-bold py-3 px-4 lg:px-6 rounded-2xl transition-all active:scale-95",
                isConfirmingClear 
                  ? "bg-red-600 text-white shadow-lg ring-4 ring-red-100" 
                  : "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
              )}
            >
              <Trash2 size={20} />
              <span>{isConfirmingClear ? 'Tüm Şubeyi Silmekten Emin misiniz?' : `${selectedBranch} Şubesini Temizle`}</span>
            </button>
          )}
          <button 
            onClick={() => setShowBulkModal(true)}
            className="flex items-center justify-center gap-2 bg-white border border-[rgba(107,112,92,0.2)] text-[--color-text-natural] font-bold py-3 px-4 lg:px-6 rounded-2xl hover:bg-[--color-bg-natural] transition-all active:scale-95"
          >
            <FileUp size={20} className="text-[--color-primary]" />
            <span>Toplu Aktar</span>
          </button>
          <button 
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center justify-center gap-2 bg-[--color-primary] hover:bg-[--color-text-muted] text-white font-bold py-3 px-4 lg:px-6 rounded-2xl shadow-lg shadow-primary/10 transition-all active:scale-95"
          >
            <UserPlus size={20} />
            <span>{showAdd ? 'Vazgeç' : 'Öğrenci Ekle'}</span>
          </button>
        </div>
      </div>

      <div className="bg-[#E7E9E2] p-8 rounded-[2rem] border-2 border-[--color-primary]/20 shadow-xl shadow-primary/5">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-[--color-primary] flex items-center justify-center text-white">
            <LayoutDashboard size={20} />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-[--color-text-natural]">Sınıf ve Şube Seçimi</h3>
            <p className="text-sm text-[--color-text-muted]">Şu an seçili: <span className="font-bold text-[--color-primary]">{selectedBranch}</span> {selectedBranch && `(Sınıf Kodu: ${selectedBranch.split('').reduce((acc, char) => acc + char.charCodeAt(0), 100).toString(36).toUpperCase()}-${selectedBranch})`}</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-3">
          {branches.map(branch => (
            <button
              key={branch}
              onClick={() => setSelectedBranch(branch)}
              className={cn(
                "min-w-[60px] px-6 py-4 rounded-2xl text-base font-black transition-all active:scale-95 shadow-md flex items-center justify-center",
                selectedBranch === branch 
                  ? "bg-[--color-primary] text-white ring-8 ring-primary/5 scale-110 z-10" 
                  : "bg-white text-[--color-text-muted] border-2 border-[rgba(107,112,92,0.1)] hover:border-[--color-primary] hover:bg-stone-50"
              )}
            >
              {branch}
            </button>
          ))}
        </div>
      </div>

      {/* Bulk Import Modal */}
      <AnimatePresence>
        {showBulkModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBulkModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="bg-[--color-text-natural] p-8 text-white flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-serif">Toplu Öğrenci Aktarımı</h3>
                  <p className="text-stone-300 text-sm">e-okul veya listenizden kopyaladığınız isimleri <strong>{selectedBranch}</strong> şubesi için buraya yapıştırın.</p>
                </div>
                <button onClick={() => setShowBulkModal(false)} className="hover:rotate-90 transition-transform">
                  <X size={24} />
                </button>
              </div>
              <div className="p-8 space-y-6">
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-amber-800 text-sm">
                  <strong>İpucu:</strong> Her satıra bir isim gelecek şekilde (Ad Soyad) listeyi yapıştırın.
                </div>
                <textarea 
                  value={bulkText}
                  onChange={e => setBulkText(e.target.value)}
                  placeholder="Örn:&#10;Ali Yılmaz&#10;Ayşe Demir&#10;Mehmet Kaya"
                  className="w-full h-48 lg:h-64 p-4 bg-[--color-bg-natural] border border-[rgba(107,112,92,0.2)] rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-sans leading-relaxed"
                />
                <div className="flex flex-col-reverse sm:flex-row gap-4">
                  <button 
                    onClick={() => setShowBulkModal(false)}
                    className="flex-1 py-4 font-bold text-[--color-text-muted] hover:bg-slate-50 rounded-2xl transition-colors"
                  >
                    Vazgeç
                  </button>
                  <button 
                    onClick={handleBulkImport}
                    disabled={isImporting || !bulkText.trim()}
                    className="flex-[2] lg:flex-[3] bg-[--color-primary] text-white font-bold py-4 rounded-2xl shadow-xl shadow-primary/10 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
                  >
                    {isImporting ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Check size={20} />
                    )}
                    <span className="text-sm lg:text-base">
                      {isImporting ? 'Aktarılıyor...' : `${bulkText.split('\n').filter(n => n.trim()).length} Öğrenciyi Aktar`}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAdd && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleAdd} className="natural-card p-8 grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 border-[rgba(107,112,92,0.1)] shadow-inner">
              <div className="md:col-span-1">
                <label className="block text-sm font-bold text-[--color-text-muted] mb-2">Öğrenci Ad Soyad</label>
                <input 
                  required
                  type="text" 
                  value={newStudent.name}
                  onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                  className="w-full px-4 py-3 bg-[--color-bg-natural] border border-[rgba(107,112,92,0.2)] rounded-xl focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="md:col-span-1">
                <label className="block text-sm font-bold text-[--color-text-muted] mb-2">Okul No</label>
                <input 
                  type="text" 
                  value={newStudent.number}
                  onChange={e => setNewStudent({...newStudent, number: e.target.value})}
                  className="w-full px-4 py-3 bg-[--color-bg-natural] border border-[rgba(107,112,92,0.2)] rounded-xl focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="md:col-span-1">
                <label className="block text-sm font-bold text-[--color-text-muted] mb-2">E-posta (Opsiyonel)</label>
                <input 
                  type="email" 
                  value={newStudent.email}
                  onChange={e => setNewStudent({...newStudent, email: e.target.value})}
                  className="w-full px-4 py-3 bg-[--color-bg-natural] border border-[rgba(107,112,92,0.2)] rounded-xl focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="md:col-span-1 flex items-end">
                <button type="submit" className="w-full bg-[--color-text-natural] text-white font-bold py-3.5 rounded-xl hover:bg-[--color-primary] transition-colors">
                  Listeye Ekle
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="natural-card overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-[#E7E9E2] border-b border-[rgba(107,112,92,0.1)] uppercase text-[10px] font-black tracking-widest text-[--color-text-muted]">
              <tr>
                <th className="px-4 py-4 text-center">Sıra</th>
                <th className="px-8 py-4 text-left">No</th>
                <th className="px-8 py-4 text-left">Öğrenci</th>
                <th className="px-8 py-4 text-left">İletişim</th>
                <th className="px-8 py-4 text-left">Katılım Tarihi</th>
                <th className="px-8 py-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(107,112,92,0.1)]">
              {filteredStudents.length === 0 && !loading ? (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center text-[--color-text-muted] italic font-medium">
                    {selectedBranch} şubesinde henüz bir öğrenci eklenmemiş.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((st, idx) => (
                  <tr key={st.id} className="hover:bg-[--color-sidebar-natural]/30 transition-colors group">
                    <td className="px-4 py-5 text-center text-xs font-bold text-[--color-text-muted]">{idx + 1}</td>
                    <td className="px-8 py-5 text-sm font-mono font-bold text-[--color-primary]">{st.number || '—'}</td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[--color-text-muted] border border-[rgba(107,112,92,0.2)] font-bold group-hover:bg-[--color-accent] group-hover:text-[--color-primary] group-hover:border-[--color-primary] transition-colors">
                          {st.name.charAt(0)}
                        </div>
                        <span className="font-bold text-[--color-text-natural]">{st.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm text-[--color-text-muted]">{st.email || '—'}</td>
                    <td className="px-8 py-5 text-sm text-[--color-text-muted]">
                      {new Date(st.addedAt).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 text-[--color-nature] hover:text-[--color-primary] hover:bg-white rounded-lg transition-colors border border-transparent hover:border-[rgba(107,112,92,0.1)]">
                          <Mail size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(st.id)}
                          className="p-2 text-[--color-nature] hover:text-red-500 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-[rgba(107,112,92,0.1)]"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="sm:hidden divide-y divide-[rgba(107,112,92,0.1)]">
          {filteredStudents.length === 0 && !loading ? (
            <div className="p-8 text-center text-[--color-text-muted] italic">
              {selectedBranch} şubesinde henüz bir öğrenci eklenmemiş.
            </div>
          ) : (
            filteredStudents.map((st, idx) => (
              <div key={st.id} className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-xs font-black text-[--color-text-muted] w-5">{idx + 1}.</div>
                    <div className="w-10 h-10 rounded-full bg-[--color-accent] flex items-center justify-center text-[--color-primary] font-bold">
                      {st.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-[--color-text-natural]">{st.name}</p>
                      <p className="text-xs text-[--color-text-muted]">{st.email || '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 text-[--color-nature] active:text-[--color-primary]">
                      <Mail size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(st.id)}
                      className="p-2 text-[--color-nature] active:text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-center text-[10px] text-[--color-text-muted] uppercase tracking-wider font-bold">
                  <span>Katılım Tarihi</span>
                  <span>{new Date(st.addedAt).toLocaleDateString('tr-TR')}</span>
                </div>
              </div>
            )
          ))}
        </div>
      </div>
    </div>
  );
}
