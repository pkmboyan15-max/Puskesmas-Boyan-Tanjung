/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Surat, User, UserRole } from '../types';
import { 
  Search, Filter, Eye, Edit3, Trash2, Download, 
  FileText, ArrowUpRight, Shield, ShieldCheck, 
  User as UserIcon, Calendar, Building, Send, ChevronRight, X, AlertCircle
} from 'lucide-react';
import { decryptText } from '../utils/encryption';
import { jsPDF } from 'jspdf';

interface DocumentListProps {
  type: 'masuk' | 'keluar';
  suratList: Surat[];
  currentUser: User;
  onEdit: (doc: Surat) => void;
  onDelete: (id: string) => void;
  onSaveDisposisi: (id: string, catatan: string, penerima: string) => void;
  encryptionKey: string;
}

export default function DocumentList({
  type,
  suratList,
  currentUser,
  onEdit,
  onDelete,
  onSaveDisposisi,
  encryptionKey
}: DocumentListProps) {
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSifat, setFilterSifat] = useState<string>('');
  const [filterKategori, setFilterKategori] = useState<string>('');
  const [selectedDoc, setSelectedDoc] = useState<Surat | null>(null);

  // Disposisi interactive state for Kepala role
  const [disposisiCatatanInput, setDisposisiCatatanInput] = useState('');
  const [disposisiPenerimaInput, setDisposisiPenerimaInput] = useState('');
  const [showDisposisiForm, setShowDisposisiForm] = useState(false);

  // Decryption override states
  const [isDecryptedForDoc, setIsDecryptedForDoc] = useState<{ [id: string]: boolean }>({});

  const handleToggleDecrypt = (docId: string) => {
    setIsDecryptedForDoc(prev => ({
      ...prev,
      [docId]: !prev[docId]
    }));
  };

  // Filter letters based on query and selections
  const filteredSurat = suratList.filter(s => {
    if (s.type !== type) return false;

    // Search query matching (Nomor, Perihal, Ringkasan, Asal/Tujuan)
    const normalizedQuery = searchQuery.toLowerCase();
    
    // Decrypt fields if encrypted to allow standard keyword search!
    const activePerihal = s.isEncrypted ? decryptText(s.perihal, encryptionKey) : s.perihal;
    const activeRingkasan = s.isEncrypted ? decryptText(s.ringkasan, encryptionKey) : s.ringkasan;
    
    const matchesSearch = 
      s.nomorSurat.toLowerCase().includes(normalizedQuery) ||
      activePerihal.toLowerCase().includes(normalizedQuery) ||
      activeRingkasan.toLowerCase().includes(normalizedQuery) ||
      (s.asalSurat && s.asalSurat.toLowerCase().includes(normalizedQuery)) ||
      (s.tujuanSurat && s.tujuanSurat.toLowerCase().includes(normalizedQuery));

    // Category filter
    const matchesKategori = filterKategori === '' || s.kategori === filterKategori;

    // Sifat filter
    const matchesSifat = filterSifat === '' || s.sifat === filterSifat;

    return matchesSearch && matchesKategori && matchesSifat;
  });

  // Export List as PDF via jsPDF
  const handleExportPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4'
      });

      // Kop Surat
      doc.setFont('times', 'normal');
      doc.setFontSize(11);
      doc.text('PEMERINTAH KABUPATEN KAPUAS HULU', 105, 12, { align: 'center' });
      doc.setFont('times', 'bold');
      doc.setFontSize(13);
      doc.text('DINAS KESEHATAN, PENGENDALIAN PENDUDUK DAN KB', 105, 17, { align: 'center' });
      doc.setFontSize(14);
      doc.text('PUSKESMAS BOYAN TANJUNG', 105, 23, { align: 'center' });
      
      doc.setFont('times', 'normal');
      doc.setFontSize(9);
      doc.text('Jalan Puskesmas No. 1, Desa Boyan Tanjung, Kec. Boyan Tanjung. Kode Pos 78758', 105, 28, { align: 'center' });
      doc.text('Email: pkmboyan15@gmail.com | Telp: +62 821-xxxx-xxxx', 105, 32, { align: 'center' });
      
      // Double solid line for letterhead
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.8);
      doc.line(15, 35, 195, 35);
      doc.setLineWidth(0.2);
      doc.line(15, 36.2, 195, 36.2);

      // Report Title
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      const titleType = type === 'masuk' ? 'SURAT MASUK' : 'SURAT KELUAR';
      doc.text(`LAPORAN MONITORING DOKUMEN ${titleType}`, 105, 45, { align: 'center' });
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')} | Operator: ${currentUser.name}`, 15, 50);

      // Table Headers
      doc.setDrawColor(200, 200, 200);
      doc.setFillColor(245, 245, 245);
      doc.rect(15, 54, 180, 8, 'F');
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      
      doc.text('No', 18, 59);
      doc.text('Nomor Surat', 26, 59);
      doc.text('Tgl Surat', 65, 59);
      doc.text(type === 'masuk' ? 'Pengirim (Asal)' : 'Tujuan', 85, 59);
      doc.text('Perihal', 130, 59);
      doc.text('Sifat', 182, 59);

      // Table Rows
      let currentY = 62;
      filteredSurat.forEach((s, idx) => {
        // Draw bottom separator line
        doc.line(15, currentY, 195, currentY);
        currentY += 5;

        doc.setFont('Helvetica', 'normal');
        doc.text((idx + 1).toString(), 18, currentY);
        
        // Truncate strings to prevent wrapping overlap
        const truncNum = s.nomorSurat.length > 20 ? s.nomorSurat.substring(0, 18) + '...' : s.nomorSurat;
        doc.text(truncNum, 26, currentY);
        
        doc.text(s.tanggalSurat, 65, currentY);
        
        const rawSource = type === 'masuk' ? (s.asalSurat || '-') : (s.tujuanSurat || '-');
        const truncSource = rawSource.length > 22 ? rawSource.substring(0, 20) + '...' : rawSource;
        doc.text(truncSource, 85, currentY);

        // Decrypt if encrypted matching
        const actualPerihal = s.isEncrypted ? decryptText(s.perihal, encryptionKey) : s.perihal;
        const truncPerihal = actualPerihal.length > 30 ? actualPerihal.substring(0, 28) + '...' : actualPerihal;
        doc.text(truncPerihal, 130, currentY);

        doc.text(s.sifat, 182, currentY);
      });
      doc.line(15, currentY + 3, 195, currentY + 3);

      // Sign-off
      const endY = Math.min(currentY + 25, 250);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text('Mengetahui,', 140, endY);
      doc.setFont('Helvetica', 'bold');
      doc.text('Kepala Puskesmas Boyan Tanjung', 140, endY + 4);
      
      doc.text('Ahmad Yadi, S.K.M.', 140, endY + 22);
      doc.setFont('Helvetica', 'normal');
      doc.text('NIP. 19781015 200801 1 012', 140, endY + 26);

      // Save Report
      doc.save(`Laporan_Arsip_Puskesmas_${type}_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      alert('Gagal mengekspor PDF: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleSelectDoc = (doc: Surat) => {
    setSelectedDoc(doc);
    setDisposisiCatatanInput(doc.disposisiCatatan || '');
    setDisposisiPenerimaInput(doc.disposisiPenerima || '');
    setShowDisposisiForm(false);
  };

  const handleSaveDisposisiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoc) return;
    onSaveDisposisi(selectedDoc.id, disposisiCatatanInput, disposisiPenerimaInput);
    
    // Update active selected doc in view state
    setSelectedDoc(prev => (prev ? {
      ...prev,
      disposisiCatatan: disposisiCatatanInput,
      disposisiPenerima: disposisiPenerimaInput,
      status: 'Disposisi'
    } : null));
    setShowDisposisiForm(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
      
      {/* Search & List Table Block */}
      <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        {/* Filter Toolbar */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/50 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                {type === 'masuk' ? <FileText size={18} className="text-blue-700" /> : <Send size={18} className="text-indigo-600" />}
                Daftar {type === 'masuk' ? 'Surat Masuk' : 'Surat Keluar'}
              </h2>
              <p className="text-xs text-slate-400">Ditemukan {filteredSurat.length} rekaman arsip di cloud</p>
            </div>

            <button
              onClick={handleExportPDF}
              className="px-4 py-2 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition-colors text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto shadow-xs"
            >
              <Download size={14} />
              Ekspor Laporan PDF
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            {/* Search inputs */}
            <div className="sm:col-span-6 relative">
              <span className="absolute left-3 top-2.5 text-slate-400">
                <Search size={16} />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari No. Surat, perihal, ringkasan, pihak pengirim..."
                className="w-full pl-9 pr-4 py-2 bg-white text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Sifat filter */}
            <div className="sm:col-span-3 relative">
              <span className="absolute left-3 top-2.5 text-slate-400 pointer-events-none">
                <Filter size={14} />
              </span>
              <select
                value={filterSifat}
                onChange={(e) => setFilterSifat(e.target.value)}
                className="w-full pl-8 pr-4 py-2 bg-white text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 appearance-none"
              >
                <option value="">Semua Sifat</option>
                <option value="Biasa">Biasa</option>
                <option value="Penting">Penting</option>
                <option value="Rahasia">Rahasia</option>
                <option value="Sangat Segera">Sangat Segera</option>
              </select>
            </div>

            {/* Kategori filter */}
            <div className="sm:col-span-3 relative">
              <span className="absolute left-3 top-2.5 text-slate-400 pointer-events-none">
                <Filter size={14} />
              </span>
              <select
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                className="w-full pl-8 pr-4 py-2 bg-white text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 appearance-none"
              >
                <option value="">Semua Kategori</option>
                <option value="Undangan">Undangan</option>
                <option value="Disposisi">Disposisi</option>
                <option value="Laporan">Laporan</option>
                <option value="Pemberitahuan">Pemberitahuan</option>
                <option value="Keuangan">Keuangan</option>
                <option value="Lain-lain">Lain-lain</option>
              </select>
            </div>
          </div>
        </div>

        {/* List Layout - Mobile Cards and Desktop Table responsive */}
        <div className="overflow-x-auto">
          {filteredSurat.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <AlertCircle size={32} className="mx-auto text-slate-300" />
              <p className="text-xs font-semibold">Tidak ada arsip persuratan ditemukan</p>
              <p className="text-[10px]">Coba ubah kata kunci pencairan atau saringan filter Anda.</p>
            </div>
          ) : (
            <table className="w-full table-auto text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <th className="px-5 py-3.5 w-12 text-center text-slate-400">ID</th>
                  <th className="px-4 py-3.5">Detail Dokumen</th>
                  <th className="px-4 py-3.5 hidden md:table-cell">Kategori</th>
                  <th className="px-4 py-3.5 text-center">Sifat</th>
                  <th className="px-4 py-3.5 text-center">Enkripsi</th>
                  <th className="px-4 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSurat.map((srt, idx) => {
                  const isUrgent = srt.fileUrgent;
                  const isSecured = srt.isEncrypted;
                  const showDecrypted = isDecryptedForDoc[srt.id] || false;

                  // Resolve display variables
                  const perihalDisplay = showDecrypted 
                    ? decryptText(srt.perihal, encryptionKey)
                    : srt.perihal;

                  const ringkasanDisplay = showDecrypted
                    ? decryptText(srt.ringkasan, encryptionKey)
                    : srt.ringkasan;

                  return (
                    <tr 
                      key={srt.id} 
                      className={`hover:bg-slate-50/70 transition-colors group cursor-pointer ${
                        selectedDoc?.id === srt.id ? 'bg-blue-50/20' : ''
                      }`}
                      onClick={() => handleSelectDoc(srt)}
                    >
                      {/* ID/Number indicator */}
                      <td className="px-5 py-4 text-center font-mono text-[10px] text-slate-400" id={`srt-id-${srt.id}`}>
                        {(idx + 1).toString().padStart(2, '0')}
                      </td>

                      {/* Letter Identifier */}
                      <td className="px-4 py-4 max-w-sm">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-tight block">
                            No: {srt.nomorSurat}
                          </span>
                          <span className="text-xs font-bold text-slate-800 line-clamp-1 group-hover:text-blue-700 transition-colors">
                            {perihalDisplay}
                          </span>
                          <span className="text-[10px] text-slate-500 line-clamp-1">
                            {ringkasanDisplay}
                          </span>
                          <div className="flex flex-wrap gap-2 pt-1 font-mono text-[9px] text-slate-400 items-center">
                            <span className="flex items-center gap-0.5">
                              <Calendar size={10} />
                              {srt.tanggalSurat}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5 truncate max-w-[150px]">
                              <Building size={10} />
                              {type === 'masuk' ? srt.asalSurat : srt.tujuanSurat}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-4 py-4 text-xs font-medium text-slate-600 hidden md:table-cell">
                        <span className="px-2 py-1 bg-slate-100 rounded-md text-[10px] font-bold">
                          {srt.kategori}
                        </span>
                      </td>

                      {/* Sifat badge */}
                      <td className="px-4 py-4 text-center">
                        <span className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded-full ${
                          srt.sifat === 'Sangat Segera' 
                            ? 'bg-rose-100 text-rose-700 border border-rose-200'
                            : srt.sifat === 'Rahasia'
                            ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                            : srt.sifat === 'Penting'
                            ? 'bg-amber-100 text-amber-700 border border-amber-200'
                            : 'bg-slate-100 text-slate-650'
                        }`}>
                          {srt.sifat}
                        </span>
                      </td>

                      {/* Crypto lock visual */}
                      <td className="px-4 py-4 text-center whitespace-nowrap">
                        {isSecured ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleDecrypt(srt.id);
                            }}
                            className={`p-1 px-2 text-[9px] font-bold rounded-lg flex items-center gap-1 mx-auto transition-colors ${
                              showDecrypted
                                ? 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                                : 'bg-indigo-800 text-white hover:bg-indigo-900 border border-indigo-700'
                            }`}
                          >
                            {showDecrypted ? <ShieldCheck size={11} className="text-emerald-605" /> : <Shield size={11} />}
                            {showDecrypted ? 'Terbuka' : 'Tersandi'}
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-300 font-mono">-</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4 text-center">
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md uppercase ${
                          srt.status === 'Selesai'
                            ? 'bg-emerald-100 text-emerald-800'
                            : srt.status === 'Disposisi'
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : srt.status === 'Diterima'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-amber-100 text-amber-800' // Konsep
                        }`}>
                          {srt.status}
                        </span>
                      </td>

                      {/* Custom UI Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleSelectDoc(srt)}
                            className="p-1 px-1.5 bg-slate-100 text-slate-600 hover:text-slate-800 rounded-md transition-colors text-xs"
                            title="Buka Ringkasan"
                          >
                            <Eye size={12} />
                          </button>
                          {(currentUser.role === 'admin' || currentUser.role === 'staff') && (
                            <button
                              onClick={() => onEdit(srt)}
                              className="p-1 px-1.5 bg-blue-50 text-blue-700 hover:bg-blue-700 hover:text-white rounded-md transition-colors text-xs"
                              title="Edit"
                            >
                              <Edit3 size={12} />
                            </button>
                          )}
                          {currentUser.role === 'admin' && (
                            <button
                              onClick={() => onDelete(srt.id)}
                              className="p-1 px-1.5 bg-rose-50 text-rose-650 hover:bg-rose-600 hover:text-white rounded-md transition-colors text-xs"
                              title="Hapus"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Details Side Drawer Panel */}
      <div className="lg:col-span-1 space-y-4">
        {selectedDoc ? (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4 relative overflow-hidden transition-all duration-300">
            {/* Top Close icon */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <span className="text-[10px] font-bold text-slate-400 font-mono uppercase">
                {selectedDoc.type === 'masuk' ? 'Surat Masuk' : 'Surat Keluar'}
              </span>
              <button 
                onClick={() => setSelectedDoc(null)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                <X size={14} />
              </button>
            </div>

            {/* Document stats */}
            <div className="space-y-3">
              <div>
                <span className="text-[9px] font-mono text-slate-400 block">NOMOR REKORD</span>
                <span className="text-xs font-bold text-slate-700 font-mono">{selectedDoc.nomorSurat}</span>
              </div>

              <div>
                <span className="text-[9px] font-mono text-slate-400 block">PERIHAL</span>
                <span className="text-xs font-bold text-slate-800 text-justify">
                  {selectedDoc.isEncrypted && !isDecryptedForDoc[selectedDoc.id] ? (
                    <span className="text-indigo-600 font-mono text-[10px] block bg-indigo-50/50 p-2 rounded-lg border border-indigo-100">
                      🔒 Data Terenkripsi Cloud AES-256. Klik 'Tersandi' di tabel untuk mendekripsinya.
                    </span>
                  ) : (
                    selectedDoc.isEncrypted 
                      ? decryptText(selectedDoc.perihal, encryptionKey)
                      : selectedDoc.perihal
                  )}
                </span>
              </div>

              <div>
                <span className="text-[9px] font-mono text-slate-400 block">SINGKATAN & RINGKASAN REKONDISI</span>
                <p className="text-xs text-slate-650 leading-relaxed text-justify bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  {selectedDoc.isEncrypted && !isDecryptedForDoc[selectedDoc.id] ? (
                    <span className="font-mono text-[9px] text-slate-400 italic block">
                      Payload dienkripsi secara penuh untuk perlindungan komitmen medis.
                    </span>
                  ) : (
                    selectedDoc.isEncrypted 
                      ? decryptText(selectedDoc.ringkasan, encryptionKey)
                      : selectedDoc.ringkasan
                  )}
                </p>
              </div>

              {/* Attachment Preview simulation */}
              {selectedDoc.fileAttachment && (
                <div className="p-3 bg-blue-50/30 rounded-xl border border-blue-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <FileText size={16} className="text-blue-700 shrink-0" />
                    <div className="truncate">
                      <span className="font-semibold text-slate-700 block truncate leading-tight">
                        {selectedDoc.fileAttachment.name}
                      </span>
                      <span className="text-[10px] text-slate-400 block">{selectedDoc.fileAttachment.size}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => alert(`Mengunduh file: ${selectedDoc.fileAttachment?.name} dari server cloud Puskesmas...`)}
                    className="p-1 text-blue-700 hover:text-blue-900 border border-blue-200 bg-white rounded-lg hover:shadow-xs shrink-0"
                    title="Mulai Unduh"
                  >
                    <Download size={12} />
                  </button>
                </div>
              )}

              {/* Audit trace */}
              <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 space-y-1 font-mono">
                <div>Pembuat: {selectedDoc.createdBy || 'Sistem'}</div>
                <div>Update: {selectedDoc.updatedAt.substring(0, 10)} {selectedDoc.updatedAt.substring(11, 16)}</div>
              </div>
            </div>

            {/* Disposition Details for Mail In */}
            {selectedDoc.type === 'masuk' && (
              <div className="border-t border-slate-100 pt-3 space-y-2">
                <span className="text-[10px] font-bold text-blue-800 uppercase block tracking-wider">
                  Disposisi / Tindak Lanjut
                </span>
                
                {selectedDoc.disposisiPenerima ? (
                  <div className="bg-blue-50/40 p-3 rounded-xl border border-blue-100/50 space-y-1.5 text-xs">
                    <div>
                      <span className="text-[9px] font-mono text-blue-600 block">DITUGASKAN KEPADA:</span>
                      <span className="font-bold text-slate-800">{selectedDoc.disposisiPenerima}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-blue-600 block">ARAHAN KEPALA UNIT:</span>
                      <p className="text-slate-650 font-serif italic text-justify">
                        "{selectedDoc.isEncrypted && !isDecryptedForDoc[selectedDoc.id] 
                          ? decryptText(selectedDoc.disposisiCatatan || '', encryptionKey)
                          : selectedDoc.disposisiCatatan}"
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-3 text-slate-400 bg-slate-50 border border-slate-105 rounded-xl text-[11px] italic">
                    Belum ada lembar disposisi diproses.
                  </div>
                )}

                {/* Edit Disposisi Trigger if kepala / admin */}
                {(currentUser.role === 'kepala' || currentUser.role === 'admin') && (
                  <div className="pt-2">
                    {!showDisposisiForm ? (
                      <button
                        onClick={() => {
                          // Decrypt pre-existing notes if encrypted to edit
                          const rawCatatan = selectedDoc.disposisiCatatan || '';
                          const isEnc = selectedDoc.isEncrypted;
                          setDisposisiCatatanInput(
                            isEnc && rawCatatan.startsWith('ENC_') 
                              ? decryptText(rawCatatan, encryptionKey)
                              : rawCatatan
                          );
                          setShowDisposisiForm(true);
                        }}
                        className="w-full py-1.5 bg-blue-700 text-white rounded-lg text-xs font-bold transition-all hover:bg-blue-800 active:scale-95 text-center block"
                      >
                        {selectedDoc.disposisiPenerima ? 'Ubah Disposisi Kepala' : 'Tambah Arahan Disposisi'}
                      </button>
                    ) : (
                      <form onSubmit={handleSaveDisposisiSubmit} className="space-y-3 bg-slate-50 p-3 rounded-xl border border-slate-200 mt-2">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                            Pihak Penerima Disposisi
                          </label>
                          <input
                            type="text"
                            required
                            value={disposisiPenerimaInput}
                            onChange={(e) => setDisposisiPenerimaInput(e.target.value)}
                            placeholder="Contoh: Koordinator Imunisasi"
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                            Catatan Instruksi Kepala
                          </label>
                          <textarea
                            required
                            rows={3}
                            value={disposisiCatatanInput}
                            onChange={(e) => setDisposisiCatatanInput(e.target.value)}
                            placeholder="Tulis instruksi tindak lanjut detail di sini..."
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none resize-none"
                          />
                        </div>
                        <div className="flex gap-1.5 justify-end">
                          <button
                            type="button"
                            onClick={() => setShowDisposisiForm(false)}
                            className="px-2.5 py-1.5 bg-slate-200 text-slate-600 rounded-lg text-xs hover:bg-slate-300 transition-colors"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="px-3 py-1.5 bg-blue-700 text-white font-bold rounded-lg text-xs hover:bg-blue-800 transition-colors"
                          >
                            Simpan Arahan
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-50 rounded-xl border border-dashed border-slate-300 p-6 sm:p-8 text-center text-slate-400 space-y-3 shadow-2xs">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 mx-auto">
              <Eye size={16} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-700">Pratinjau Lembar Arsip</h3>
              <p className="text-[10px] text-slate-500 mt-1.5 leading-relaxed text-justify">Pilih salah satu surat di baris tabel untuk melihat rincian terenkripsi, arsip lampiran, lembar disposisi kepala, serta jejak audit dokumen.</p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
