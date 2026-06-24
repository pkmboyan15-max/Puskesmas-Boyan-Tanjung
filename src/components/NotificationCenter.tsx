/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Notifikasi } from '../types';
import { Bell, Check, Trash2, ShieldAlert, Sparkles, AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';

interface NotificationCenterProps {
  notifications: Notifikasi[];
  onMarkRead: (id: string) => void;
  onClearAll: () => void;
  onAddSimulatedNotification: (title: string, message: string, type: Notifikasi['type']) => void;
}

export default function NotificationCenter({
  notifications,
  onMarkRead,
  onClearAll,
  onAddSimulatedNotification
}: NotificationCenterProps) {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [customTitle, setCustomTitle] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [customType, setCustomType] = useState<Notifikasi['type']>('info');

  const filteredNotifs = notifications.filter(n => {
    if (filter === 'unread') return !n.isRead;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleCreateMock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle || !customMessage) return;
    onAddSimulatedNotification(customTitle, customMessage, customType);
    setCustomTitle('');
    setCustomMessage('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Notifications Column */}
      <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Bell size={18} className="text-blue-700" />
              Notifikasi Digital Sistem
            </h2>
            <p className="text-xs text-slate-400">Total {unreadCount} pesan penting yang belum dibaca</p>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                filter === 'all' 
                  ? 'bg-slate-800 text-white' 
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all relative ${
                filter === 'unread' 
                  ? 'bg-slate-800 text-white' 
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              Belum Dibaca
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-600"></span>
              )}
            </button>
            <button
              onClick={onClearAll}
              className="px-2.5 py-1.5 bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 rounded-lg text-xs"
              title="Kosongkan Semua"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Notifications list */}
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
          {filteredNotifs.length === 0 ? (
            <div className="text-center p-12 text-slate-450 space-y-1">
              <CheckCircle2 size={32} className="mx-auto text-emerald-400" />
              <p className="text-xs font-semibold">Semua bersih!</p>
              <p className="text-[10px]">Tidak ada notifikasi penting yang aktif saat ini.</p>
            </div>
          ) : (
            filteredNotifs.map((n) => {
              // Icon selector
              const iconMap = {
                urgent: <ShieldAlert size={16} className="text-rose-600" />,
                warning: <AlertTriangle size={16} className="text-amber-600" />,
                success: <CheckCircle2 size={16} className="text-emerald-600" />,
                info: <FileText size={16} className="text-blue-600" />
              };

              const bgMap = {
                urgent: 'bg-rose-50/50 border-rose-100',
                warning: 'bg-amber-50/50 border-amber-100',
                success: 'bg-emerald-50/50 border-emerald-100',
                info: 'bg-blue-50/30 border-blue-100/50'
              };

              return (
                <div
                  key={n.id}
                  className={`p-4 rounded-xl border flex gap-3 transition-opacity relative ${bgMap[n.type]} ${
                    !n.isRead ? 'shadow-xs border-l-4 border-l-slate-800' : 'opacity-70'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {iconMap[n.type]}
                  </div>

                  <div className="flex-1 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-800">{n.title}</span>
                      <span className="text-[9px] text-slate-400 font-mono">
                        {new Date(n.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-slate-600 text-justify">{n.message}</p>
                    
                    {n.relatedSuratId && (
                      <span className="text-[9px] font-mono text-slate-400 block pt-1 uppercase">
                        Kode Arsip: {n.relatedSuratId}
                      </span>
                    )}
                  </div>

                  {/* Mark as read button */}
                  {!n.isRead && (
                    <button
                      onClick={() => onMarkRead(n.id)}
                      className="p-1 text-slate-400 hover:text-slate-600 bg-white rounded-lg border border-slate-200 shrink-0 self-start mt-0.5"
                      title="Tandai Sudah Dibaca"
                    >
                      <Check size={11} />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Simulator Tools Column */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
            <Sparkles size={16} className="text-indigo-600" />
            Simulasi Pengujian Alert
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Gunakan panel ini untuk menguji bagaimana sistem digital notifikasi memicu peringatan masuk bagi petugas kesehatan dan Kepala Puskesmas.
          </p>
        </div>

        <form onSubmit={handleCreateMock} className="space-y-4 pt-2">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
              Judul Notifikasi
            </label>
            <input
              type="text"
              required
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Contoh: Audit Vaksin Puskesmas"
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
              Kategori Bahaya (Severity)
            </label>
            <div className="grid grid-cols-4 gap-1">
              {(['info', 'success', 'warning', 'urgent'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCustomType(t)}
                  className={`py-1.5 text-[9px] font-bold uppercase rounded border transition-colors ${
                    customType === t
                      ? t === 'urgent'
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : t === 'warning'
                        ? 'bg-amber-500 border-amber-500 text-white'
                        : t === 'success'
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
              Pesan Notifikasi
            </label>
            <textarea
              required
              rows={3}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder="Tulis pesan peringatan..."
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg text-xs font-bold transition-transform active:scale-95 text-center block shadow-sm"
          >
            Picu Notifikasi Masuk
          </button>
        </form>

        <div className="text-[10px] text-slate-400 text-justify bg-indigo-50/30 p-3 rounded-xl border border-indigo-100">
          <strong>Info Simulasi:</strong> Di lingkungan produksi, notifikasi ini digerakkan secara otomatis oleh listener sistem cloud Puskesmas saat ada surat disposisi masuk dari Dinas Kesehatan Kabupaten Kapuas Hulu.
        </div>
      </div>

    </div>
  );
}
