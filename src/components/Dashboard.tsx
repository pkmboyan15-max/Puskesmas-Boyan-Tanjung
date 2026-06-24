/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Surat, ChartDataPoint } from '../types';
import { MOCK_STATS_2026 } from '../data';
import { Mail, Send, CheckCircle2, ShieldCheck, TrendingUp, AlertTriangle, FileText } from 'lucide-react';
import PuskesmasLogo from './PuskesmasLogo';

interface DashboardProps {
  suratList: Surat[];
  onNavigateToTab: (tab: 'masuk' | 'keluar') => void;
}

export default function Dashboard({ suratList, onNavigateToTab }: DashboardProps) {
  const [statsYear, setStatsYear] = useState('2026');

  // Calculate live statistics
  const totalMasuk = suratList.filter(s => s.type === 'masuk').length;
  const totalKeluar = suratList.filter(s => s.type === 'keluar').length;
  const pendingDisposisi = suratList.filter(s => s.type === 'masuk' && s.status === 'Diterima').length;
  const urgentLetters = suratList.filter(s => s.fileUrgent).length;
  const encryptedLetters = suratList.filter(s => s.isEncrypted).length;
  
  // Custom SVG Bar Chart Calculation
  const maxVal = Math.max(...MOCK_STATS_2026.map(d => Math.max(d.masuk, d.keluar)), 1);
  const chartHeight = 220;
  
  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-650 rounded-2xl p-6 text-white shadow-md relative overflow-hidden flex flex-col md:flex-row md:items-center gap-6">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-12 translate-y-12">
          <Mail size={320} />
        </div>
        
        {/* Glowing Logo Circle */}
        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl w-fit shrink-0 shadow-lg border border-white/15 animate-pulse-slow">
          <PuskesmasLogo size={64} className="filter drop-shadow-md" />
        </div>

        <div className="relative z-10 max-w-2xl">
          <span className="bg-blue-800/60 text-blue-100 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Portal Administrasi Resmi
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-3 tracking-tight text-white uppercase">PUSKESMAS BOYAN TANJUNG</h1>
          <p className="mt-2 text-blue-50 text-xs sm:text-sm leading-relaxed font-medium">
            Sistem pengarsipan dan pemantauan surat masuk & keluar secara digital. Dilengkapi dengan enkripsi data militer-lokal serta notifikasi elektronik untuk penanganan urusan dinas yang ringkas, responsif, dan aman.
          </p>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button 
          onClick={() => onNavigateToTab('masuk')}
          className="bg-white p-5 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-md text-left transition-all duration-200 group shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Mail size={22} />
            </div>
            <span className="text-xs text-slate-400 font-medium font-mono">Surat Masuk</span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{totalMasuk}</h3>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">Log Arsip Cloud</p>
          </div>
        </button>

        <button 
          onClick={() => onNavigateToTab('keluar')}
          className="bg-white p-5 rounded-xl border border-slate-200 hover:border-indigo-500 hover:shadow-md text-left transition-all duration-200 group shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <Send size={22} />
            </div>
            <span className="text-xs text-slate-400 font-medium font-mono">Surat Keluar</span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{totalKeluar}</h3>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">Resi Pengiriman Aktif</p>
          </div>
        </button>

        <div className="bg-white p-5 rounded-xl border border-slate-200 text-left shadow-sm">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <AlertTriangle size={22} />
            </div>
            <span className="text-xs text-slate-400 font-medium font-mono">Butuh Disposisi</span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{pendingDisposisi}</h3>
            <p className="text-xs text-amber-600 font-medium mt-1 flex items-center gap-1">
              • Menanti Arahan Kepala
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 text-left shadow-sm">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <ShieldCheck size={22} />
            </div>
            <span className="text-xs text-slate-400 font-medium font-mono">Sealed & Encrypted</span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{encryptedLetters}</h3>
            <p className="text-xs text-indigo-600 font-medium mt-1 flex items-center gap-1 rounded-sm">
              • Kriptografi Aktif
            </p>
          </div>
        </div>
      </div>

      {/* Main Stats Panel with Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SVG Chart Column */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <TrendingUp size={18} className="text-blue-600" />
                Statistik Volume Surat Masuk & Keluar
              </h2>
              <p className="text-xs text-slate-400">Arsip terpusat Semester I Tahun {statsYear}</p>
            </div>
            <div className="flex gap-2">
              <span className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block"></span>
                Surat Masuk
              </span>
              <span className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block"></span>
                Surat Keluar
              </span>
            </div>
          </div>

          {/* SVG Custom Responsive Chart */}
          <div className="w-full mt-4">
            <svg viewBox={`0 0 540 ${chartHeight}`} className="w-full h-auto overflow-visible">
              {/* Grids and Axes */}
              {Array.from({ length: 5 }).map((_, i) => {
                const y = (chartHeight - 40) - (i * ((chartHeight - 60) / 4));
                const label = Math.round((i * maxVal) / 4);
                return (
                  <g key={i}>
                    <line 
                      x1="45" 
                      y1={y} 
                      x2="520" 
                      y2={y} 
                      stroke="#f1f5f9" 
                      strokeWidth="1.5" 
                      strokeDasharray="4 4" 
                    />
                    <text 
                      x="30" 
                      y={y + 4} 
                      fill="#94a3b8" 
                      fontSize="10" 
                      textAnchor="end" 
                      className="font-mono"
                    >
                      {label}
                    </text>
                  </g>
                );
              })}

              {/* Render Bars */}
              {MOCK_STATS_2026.map((d, index) => {
                const colWidth = 70;
                const gap = 10;
                const startX = 65 + index * (colWidth + gap);
                
                // Scale factor
                const scale = (chartHeight - 60) / maxVal;
                const hMasuk = d.masuk * scale;
                const hKeluar = d.keluar * scale;
                const yMasuk = (chartHeight - 40) - hMasuk;
                const yKeluar = (chartHeight - 40) - hKeluar;

                return (
                  <g key={index} className="group-hover:opacity-80 transition-all duration-300">
                    {/* Background hover bar area */}
                    <rect 
                      x={startX - 5} 
                      y="10" 
                      width={colWidth} 
                      height={chartHeight - 45} 
                      fill="transparent" 
                      className="hover:fill-slate-50/50 transition-colors" 
                    />
                    
                    {/* Blue/Teal bar for Surat Masuk */}
                    <rect
                      x={startX}
                      y={yMasuk}
                      width="20"
                      height={Math.max(hMasuk, 2)}
                      rx="4"
                      className="fill-blue-600 transition-all duration-300"
                    />
                    
                    {/* Emerald bar for Surat Keluar */}
                    <rect
                      x={startX + 24}
                      y={yKeluar}
                      width="20"
                      height={Math.max(hKeluar, 2)}
                      rx="4"
                      className="fill-indigo-500 transition-all duration-300"
                    />

                    {/* Values above bars on hover */}
                    <text 
                      x={startX + 10} 
                      y={yMasuk - 6} 
                      fill="#1d4ed8" 
                      fontSize="9" 
                      textAnchor="middle" 
                      fontWeight="bold"
                      className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 font-mono"
                    >
                      {d.masuk}
                    </text>
                    <text 
                      x={startX + 34} 
                      y={yKeluar - 6} 
                      fill="#4338ca" 
                      fontSize="9" 
                      textAnchor="middle" 
                      fontWeight="bold"
                      className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 font-mono"
                    >
                      {d.keluar}
                    </text>

                    {/* Month Label */}
                    <text
                      x={startX + 22}
                      y={chartHeight - 15}
                      fill="#475569"
                      fontSize="11"
                      fontWeight="500"
                      textAnchor="middle"
                    >
                      {d.month}
                    </text>
                  </g>
                );
              })}
              
              {/* Bottom solid line */}
              <line 
                x1="45" 
                y1={chartHeight - 40} 
                x2="520" 
                y2={chartHeight - 40} 
                stroke="#cbd5e1" 
                strokeWidth="1.5" 
              />
            </svg>
          </div>
        </div>

        {/* Sidebar Info - Puskesmas Metadata / Guidelines */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
          <div>
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-3">
              <ShieldCheck size={18} className="text-indigo-600" />
              Sertifikasi & Kepatuhan
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed mb-4 text-justify">
              Tata laksana persuratan pada Puskesmas Boyan Tanjung mematuhi pedoman pengelolaan arsip dinas kesehatan daerah dan standardisasi kerahasiaan rekam medis.
            </p>
            
            <div className="space-y-3">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs shadow-2xs">
                <CheckCircle2 size={16} className="text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold text-slate-700 block text-xs">Sandi Kriptografi Ganda</span>
                  <p className="text-slate-500 mt-0.5">Semua data berkategori "Rahasia" otomatis tersandi sebelum diunggah ke cloud.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs shadow-2xs">
                <FileText size={16} className="text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold text-slate-700 block text-xs">Notifikasi Penanganan Cepat</span>
                  <p className="text-slate-500 mt-0.5">Surat berkategori "Penting/Urgent" memicu notifikasi visual langsung ke kepala unit.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 text-center">
            <span className="text-[10px] font-bold text-blue-800 block uppercase tracking-wider">PUSKESMAS BOYAN TANJUNG</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              Jalan Puskesmas No. 1, Desa Boyan Tanjung, Kec. Boyan Tanjung. Kode Pos 78758
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
