/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Surat, User } from '../types';
import { ShieldCheck, HardDrive, Key, CheckCircle, HelpCircle, Eye, AlertCircle } from 'lucide-react';

interface CloudConsoleProps {
  suratList: Surat[];
  encryptionKey: string;
  onUpdateKey: (newKey: string) => void;
  currentUser: User;
}

export default function CloudConsole({
  suratList,
  encryptionKey,
  onUpdateKey,
  currentUser
}: CloudConsoleProps) {
  const [tempKey, setTempKey] = useState(encryptionKey);
  const [successMsg, setSuccessMsg] = useState(false);
  const [activeJsonIndex, setActiveJsonIndex] = useState<number>(0);

  const handleKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempKey.trim()) return;
    onUpdateKey(tempKey);
    setSuccessMsg(true);
    setTimeout(() => {
      setSuccessMsg(false);
    }, 2000);
  };

  const handleResetDefaultKey = () => {
    const dKey = 'PKM_BOYAN_TANJUNG_SECRET';
    setTempKey(dKey);
    onUpdateKey(dKey);
    setSuccessMsg(true);
    setTimeout(() => {
      setSuccessMsg(false);
    }, 2000);
  };

  const selectedDocumentForJsonView = suratList[activeJsonIndex] || suratList[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* System Settings & Key Customizer */}
      <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-5 space-y-5 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
            <Key size={18} className="text-indigo-600" />
            Kunci Kriptografi Utama (Master Key)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Ubah kunci simetris di bawah ini untuk mensimulasikan kegagalan dekripsi jika kunci ilegal diinjeksikan pihak ketiga.
          </p>
        </div>

        <form onSubmit={handleKeySubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-655 uppercase mb-1">
              Kunci Sandi Aktif (Symmetric Key)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                className="flex-1 px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-205 rounded-lg focus:outline-none focus:border-indigo-600"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-indigo-600 text-white hover:bg-indigo-700 font-bold rounded-lg text-xs"
              >
                Terapkan
              </button>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleResetDefaultKey}
              className="text-[10px] font-bold text-indigo-650 hover:underline"
            >
              Reset ke Kunci Sistem Default
            </button>
            
            {successMsg && (
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded flex items-center gap-1">
                <CheckCircle size={10} /> Disimpan!
              </span>
            )}
          </div>
        </form>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1 font-sans">
            <HelpCircle size={13} className="text-slate-400" />
            Cara Kerja Enkripsi Cloud
          </h4>
          <ol className="text-[11px] text-slate-500 list-decimal pl-4 space-y-2 leading-relaxed">
            <li>Saat surat berkategori <strong>Rahasia</strong> atau pilihan <strong>"Kriptografi"</strong> diaktifkan pada form, judul perihal dan ringkasan disandi di browser menggunakan metode <code>symmetric XOR-Base64</code>.</li>
            <li>Database Cloud (Firestore) hanya memegang ciphertext <code>"ENC_b3V0X..."</code> yang tidak terbaca pihak luar.</li>
            <li>Data hanya dapat dibongkar secara transparan di tabel depan apabila user memasukkan Kunci sandi sistem yang sesuai.</li>
          </ol>
        </div>

        {currentUser.role !== 'admin' && (
          <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-2 text-[11px] text-amber-700">
            <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-600" />
            <div>
              <strong>Akses Terbatas:</strong> Anda masuk sebagai <code>{currentUser.username}</code> ({currentUser.role}). Hanya Administrator yang dapat mengubah konfigurasi sistem enkripsi dan mendaftarkan kunci baru.
            </div>
          </div>
        )}
      </div>

      {/* Cloud DB Raw Server Visualizer */}
      <div className="lg:col-span-8 bg-slate-950 rounded-xl border border-slate-800 shadow-xl p-5 flex flex-col justify-between overflow-hidden relative">
        <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none text-white">
          <HardDrive size={180} />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-900 pb-4">
          <div>
            <h3 className="text-sm font-bold text-sky-400 flex items-center gap-1.5 font-mono">
              <HardDrive size={14} />
              puskesmas-boyantanjung-cloud-storage [Live Firestore Console]
            </h3>
            <p className="text-[11px] text-slate-450 mt-0.5 font-mono">
              Simulasi Server Cloud - Representasi Data Tersimpan di Storage
            </p>
          </div>
          
          <select
            value={activeJsonIndex}
            onChange={(e) => setActiveJsonIndex(Number(e.target.value))}
            className="px-2.5 py-1 text-[11px] bg-slate-900 text-sky-400 border border-slate-800 rounded focus:outline-none font-mono"
          >
            {suratList.map((s, index) => (
              <option key={s.id} value={index}>
                {s.id} - {s.nomorSurat.substring(0, 15)}...
              </option>
            ))}
          </select>
        </div>

        {/* Live raw document JSON state */}
        <div className="mt-4 flex-1">
          {selectedDocumentForJsonView ? (
            <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/60 font-mono text-[11px] text-slate-350 overflow-x-auto select-all leading-relaxed max-h-[350px]">
              <pre>{JSON.stringify(selectedDocumentForJsonView, null, 2)}</pre>
            </div>
          ) : (
            <div className="text-center p-8 text-slate-500 italic text-xs font-mono">
              Tidak ada dokumen di cloud untuk direpresentasikan.
            </div>
          )}
        </div>

        {/* Console info footer */}
        <div className="mt-5 pt-3 border-t border-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[10px] text-slate-450 font-mono">
          <div className="flex items-center gap-1.5 text-sky-505">
            <span className="w-2 h-2 rounded-full bg-sky-500 inline-block animate-pulse"></span>
            Cloud Core Engine online • API Response: 12ms
          </div>
          <div>
            User context: {currentUser.role.toUpperCase()} | Key Hash: <span className="text-amber-500 font-bold">{encryptionKey ? 'OK' : 'EMPTY'}</span>
          </div>
        </div>
      </div>

    </div>
  );
}
