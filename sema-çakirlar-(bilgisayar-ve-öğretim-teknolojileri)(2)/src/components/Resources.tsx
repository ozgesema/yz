import React, { useState, useEffect } from 'react';
import { Resource } from '../types';
import { Plus, Globe, Smartphone, FileText, Trash2, ExternalLink, X, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { dataService } from '../services/dataService';

export default function Resources({ userId }: { userId: string }) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    url: '',
    category: 'web' as Resource['category']
  });

  useEffect(() => {
    const unsubscribe = dataService.subscribe<Resource>('resources', userId, (data) => {
      setResources(data.sort((a, b) => b.addedAt - a.addedAt));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [userId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResource.title || !newResource.url) return;

    try {
      await dataService.add('resources', {
        ...newResource,
        userId
      });
      setNewResource({ title: '', description: '', url: '', category: 'web' });
      setShowAddModal(false);
    } catch (error) {
      console.error("Error adding resource", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await dataService.delete('resources', id);
    } catch (error) {
      console.error("Error deleting resource", error);
    }
  };

  const getIcon = (cat: Resource['category']) => {
    switch (cat) {
      case 'web': return <Globe size={18} />;
      case 'app': return <Smartphone size={18} />;
      case 'document': return <FileText size={18} />;
      default: return <FileText size={18} />;
    }
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-slate-500 font-medium mb-1">Kayıtlı Bağlantılar</h2>
          <p className="text-2xl lg:text-3xl font-black text-slate-900">Kaynak Arşivi</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 bg-[--color-primary] hover:bg-[--color-text-muted] text-white font-bold py-3 px-6 rounded-2xl shadow-lg shadow-primary/10 transition-all active:scale-95"
        >
          <Plus size={20} />
          Yeni Kaynak Ekle
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-48 bg-slate-100 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : resources.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 lg:p-20 bg-white rounded-3xl border-2 border-dashed border-slate-200 text-slate-400 text-center">
          <BookOpen size={48} className="mb-4 opacity-20" />
          <p className="text-lg font-medium">Henüz bir kaynak eklenmemiş.</p>
          <p className="text-sm mb-6">Web sitesi, döküman veya uygulamaları buraya kaydedebilirsiniz.</p>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-[--color-primary] text-white font-bold py-3 px-8 rounded-2xl shadow-lg shadow-primary/10 transition-all active:scale-95"
          >
            <Plus size={20} />
            İlk Kaynağını Ekle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Add New Card - Visible only on Desktop Grid */}
          <button 
            onClick={() => setShowAddModal(true)}
            className="hidden sm:flex natural-card border-2 border-dashed border-[--color-primary]/30 bg-[--color-primary]/5 hover:bg-[--color-primary]/10 hover:border-[--color-primary] transition-all duration-300 flex-col items-center justify-center p-8 gap-4 group"
          >
            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-[--color-primary] shadow-sm group-hover:scale-110 transition-transform">
              <Plus size={32} />
            </div>
            <div className="text-center">
              <p className="font-bold text-lg text-[--color-primary]">Yeni Kaynak Ekle</p>
              <p className="text-sm text-[--color-text-muted]">Arşivinize yeni bir bağlantı ekleyin</p>
            </div>
          </button>

          <AnimatePresence>
            {resources.map((res) => (
              <motion.div
                key={res.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="natural-card group hover:shadow-lg transition-all duration-300 flex flex-col"
              >
                <div className="p-6 flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div className={cn(
                      "p-3 rounded-xl",
                      res.category === 'web' ? "bg-[--color-accent] text-[--color-primary]" :
                      res.category === 'app' ? "bg-stone-200 text-stone-600" :
                      "bg-emerald-100 text-emerald-700"
                    )}>
                      {getIcon(res.category)}
                    </div>
                    <div className="flex gap-1 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleDelete(res.id)}
                        className="p-2 text-[--color-text-muted] hover:text-red-500 bg-[--color-bg-natural] rounded-lg"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-[--color-text-natural] mb-2 line-clamp-1">{res.title}</h3>
                  <p className="text-sm text-[--color-text-muted] mb-4 line-clamp-2 h-10">{res.description || 'Açıklama belirtilmemiş.'}</p>
                  <a 
                    href={res.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm font-bold text-[--color-primary] hover:opacity-70 group/link"
                  >
                    Siteye Git 
                    <ExternalLink size={14} className="group-hover/link:translate-x-1 transition-transform" />
                  </a>
                </div>
                <div className="px-6 py-4 bg-[--color-bg-natural] border-t border-[rgba(107,112,92,0.1)] rounded-b-2xl flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[--color-text-muted]">
                    {new Date(res.addedAt).toLocaleDateString('tr-TR')}
                  </span>
                  <span className="badge-natural">
                    {res.category}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="bg-[--color-primary] p-6 lg:p-8 text-white flex justify-between items-center sticky top-0 z-10">
                <div>
                  <h3 className="text-xl lg:text-2xl font-serif">Yeni Kaynak Ekle</h3>
                  <p className="text-stone-200 text-sm">Web sitesi veya uygulama bilgilerini girin.</p>
                </div>
                <button onClick={() => setShowAddModal(false)} className="hover:rotate-90 transition-transform">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleAdd} className="p-6 lg:p-8 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-[--color-text-muted] mb-2">Kaynak Adı</label>
                  <input 
                    required
                    type="text" 
                    value={newResource.title}
                    onChange={e => setNewResource({...newResource, title: e.target.value})}
                    placeholder="Örn: EBA, Khan Academy" 
                    className="w-full px-4 py-3 bg-[--color-bg-natural] border border-[rgba(107,112,92,0.2)] rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-[--color-text-muted] mb-2">Kategori</label>
                    <select 
                      value={newResource.category}
                      onChange={e => setNewResource({...newResource, category: e.target.value as any})}
                      className="w-full px-4 py-3 bg-[--color-bg-natural] border border-[rgba(107,112,92,0.2)] rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                    >
                      <option value="web">Web Sitesi</option>
                      <option value="app">Uygulama</option>
                      <option value="source">Kaynak Kitap</option>
                      <option value="document">Döküman</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[--color-text-muted] mb-2">Web Adresi (URL)</label>
                    <input 
                      required
                      type="url" 
                      value={newResource.url}
                      onChange={e => setNewResource({...newResource, url: e.target.value})}
                      placeholder="https://..." 
                      className="w-full px-4 py-3 bg-[--color-bg-natural] border border-[rgba(107,112,92,0.2)] rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-[--color-text-muted] mb-2">Kısa Açıklama</label>
                  <textarea 
                    value={newResource.description}
                    onChange={e => setNewResource({...newResource, description: e.target.value})}
                    placeholder="Bu kaynak ne işe yarıyor?" 
                    className="w-full px-4 py-3 bg-[--color-bg-natural] border border-[rgba(107,112,92,0.2)] rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium h-24 resize-none"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full btn-natural font-bold py-4 rounded-2xl shadow-xl shadow-primary/10 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  Kaydet
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
