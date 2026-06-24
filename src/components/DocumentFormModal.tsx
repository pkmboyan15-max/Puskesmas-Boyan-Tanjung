/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Surat, User } from '../types';
import { X, Upload, FileText, CheckCircle2, ShieldAlert } from 'lucide-react';
import { encryptText } from '../utils/encryption';

interface DocumentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Surat>) => void;
  currentUser: User;
  editingDocument: Surat | null;
  encryptionKey: string;
}

export default function DocumentFormModal({
  isOpen,
  onClose,
  onSave,
  currentUser,
  editingDocument,
  encryptionKey
}: DocumentFormModalProps) {
  const [type, setType] = useState<'masuk' | 'keluar'>('masuk');
  const [nomorSurat, setNomorSurat] = useState('');
  const [tanggalSurat, setTanggalSurat] = useState('');
  const [tanggalDiterima, setTanggalDiterima] = useState('');
  const [tanggalDikirim, setTanggalDikirim] = useState('');
  const [asalSurat, setAsalSurat] = useState('');
  const [tujuanSurat, setTujuanSurat] = useState('');
  const [perihal, setPerihal] = useState('');
  const [kategori, setKategori] = useState<Surat['kategori']>('Undangan');
  const [sifat, setSifat] = useState<Surat['sifat']>('Biasa');
  const [ringkasan, setRingkasan] = useState('');
  const [fileUrgent, setFileUrgent] = useState(false);
  const [status, setStatus] = useState<Surat['status']>('Diterima');
  const [isEncrypted, setIsEncrypted] = useState(false);
  
  // File upload state
  const [selectedFile, setSelectedFile] = useState<Surat['fileAttachment']>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize form when opening/editing
  useEffect(() => {
    if (editingDocument) {
      setType(editingDocument.type);
      setNomorSurat(editingDocument.nomorSurat);
      setTanggalSurat(editingDocument.tanggalSurat);
      setTanggalDiterima(editingDocument.tanggalDiterima || '');
      setTanggalDikirim(editingDocument.tanggalDikirim || '');
      setAsalSurat(editingDocument.asalSurat || '');
      setTujuanSurat(editingDocument.tujuanSurat || '');
      setPerihal(editingDocument.perihal);
      setKategori(editingDocument.kategori);
      setSifat(editingDocument.sifat);
      setRingkasan(editingDocument.ringkasan);
      setFileUrgent(editingDocument.fileUrgent);
      setStatus(editingDocument.status);
      setIsEncrypted(editingDocument.isEncrypted);
      setSelectedFile(editingDocument.fileAttachment || null);
    } else {
      // Set default dates
      const today = new Date().toISOString().split('T')[0];
      setType('masuk');
      setNomorSurat('');
      setTanggalSurat(today);
      setTanggalDiterima(today);
      setTanggalDikirim(today);
      setAsalSurat('');
      setTujuanSurat('');
      setPerihal('');
      setKategori('Undangan');
      setSifat('Biasa');
      setRingkasan('');
      setFileUrgent(false);
      setStatus('Diterima');
      setIsEncrypted(false);
      setSelectedFile(null);
    }
  }, [editingDocument, isOpen]);

  // Adjust default status when shifting letter types
  useEffect(() => {
    if (!editingDocument) {
      setStatus(type === 'masuk' ? 'Diterima' : 'Konsep');
    }
  }, [type, editingDocument]);

  if (!isOpen) return null;

  // File drag & drop handling
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      saveFileInfo(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      saveFileInfo(file);
    }
  };

  const saveFileInfo = (file: File) => {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    setSelectedFile({
      name: file.name,
      size: `${sizeInMB} MB`,
      type: file.type || 'application/octet-stream'
    });
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomorSurat || !perihal || !ringkasan) {
      alert('Mohon lengkapi semua kolom wajib (Nomor Surat, Perihal, Ringkasan)!');
      return;
    }

    // Prepare fields
    let savedPerihal = perihal;
    let savedRingkasan = ringkasan;

    if (isEncrypted) {
      savedPerihal = encryptText(perihal, encryptionKey);
      savedRingkasan = encryptText(ringkasan, encryptionKey);
    }

    const docPayload: Partial<Surat> = {
      type,
      nomorSurat,
      tanggalSurat,
      tanggalDiterima: type === 'masuk' ? tanggalDiterima : undefined,
      tanggalDikirim: type === 'keluar' ? tanggalDikirim : undefined,
      asalSurat: type === 'masuk' ? asalSurat : undefined,
      tujuanSurat: type === 'keluar' ? tujuanSurat : undefined,
      perihal: savedPerihal,
      kategori,
      sifat,
      ringkasan: savedRingkasan,
      fileUrgent,
      status,
      isEncrypted,
      fileAttachment: selectedFile,
      updatedAt: new Date().toISOString(),
      updatedBy: currentUser.name
    };

    onSave(docPayload);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div 
        id="document-modal" 
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              {editingDocument ? 'Edit Dokumen Arsip' : 'Arsip Dokumen Baru'}
            </h2>
            <p className="text-xs text-slate-400">Puskesmas Boyan Tanjung • Cloud Registry</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1 px-1.5 bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          
          {/* Document Type Picker */}
          {!editingDocument && (
            <div className="bg-slate-50 p-1.5 rounded-xl border border-slate-100 flex gap-2">
              <button
                type="button"
                onClick={() => setType('masuk')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all ${
                  type === 'masuk' 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <FileText size={14} />
                Surat Masuk
              </button>
              <button
                type="button"
                onClick={() => setType('keluar')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all ${
                  type === 'keluar' 
                    ? 'bg-indigo-600 text-white shadow-xs' 
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Upload size={14} />
                Surat Keluar
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Nomor Surat */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Nomor Surat <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={nomorSurat}
                onChange={(e) => setNomorSurat(e.target.value)}
                placeholder="Contoh: 440/112/PKM-BT/VI/2026"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Kategori */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Kategori</label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value as Surat['kategori'])}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="Undangan">Undangan</option>
                <option value="Disposisi">Disposisi</option>
                <option value="Laporan">Laporan</option>
                <option value="Pemberitahuan">Pemberitahuan</option>
                <option value="Keuangan">Keuangan</option>
                <option value="Lain-lain">Lain-lain</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Tanggal Surat */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Tanggal Surat</label>
              <input
                type="date"
                required
                value={tanggalSurat}
                onChange={(e) => setTanggalSurat(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
              />
            </div>

            {/* Dynamic Date based on type */}
            {type === 'masuk' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Tanggal Diterima</label>
                <input
                  type="date"
                  required
                  value={tanggalDiterima}
                  onChange={(e) => setTanggalDiterima(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Tanggal Dikirim</label>
                <input
                  type="date"
                  required
                  value={tanggalDikirim}
                  onChange={(e) => setTanggalDikirim(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Source/Target destination conditional */}
          {type === 'masuk' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Asal Surat / Pengirim</label>
              <input
                type="text"
                value={asalSurat}
                onChange={(e) => setAsalSurat(e.target.value)}
                placeholder="Contoh: Dinas Kesehatan Kapuas Hulu"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Tujuan Pengiriman</label>
              <input
                type="text"
                value={tujuanSurat}
                onChange={(e) => setTujuanSurat(e.target.value)}
                placeholder="Contoh: Kantor Camat Boyan Tanjung"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Sifat Dokumen */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Sifat Dokumen</label>
              <div className="flex gap-2">
                {(['Biasa', 'Penting', 'Rahasia', 'Sangat Segera'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSifat(s)}
                    className={`flex-1 py-2 text-[10px] font-bold rounded-lg border uppercase transition-all ${
                      sifat === s
                        ? s === 'Rahasia'
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : s === 'Sangat Segera'
                          ? 'bg-rose-600 border-rose-600 text-white'
                          : 'bg-slate-800 border-slate-800 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Status Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1 font-sans">Status Progres</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Surat['status'])}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-sans"
              >
                {type === 'masuk' ? (
                  <>
                    <option value="Diterima">Diterima (Menunggu Tindak Lanjut)</option>
                    <option value="Disposisi">Disposisi (Diteruskan)</option>
                    <option value="Selesai">Selesai (Diarsipkan)</option>
                  </>
                ) : (
                  <>
                    <option value="Konsep">Konsep (Menunggu Koreksi)</option>
                    <option value="Selesai">Disetujui dr. Ahmad (Siap Kirim)</option>
                    <option value="Dikirim">Dikirim (Arsip Aktif)</option>
                  </>
                )}
              </select>
            </div>
          </div>

          {/* Perihal */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              Perihal / Judul Surat <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={perihal}
              onChange={(e) => setPerihal(e.target.value)}
              placeholder="Contoh: Rapat Evaluasi Gizi Buruk Lintas Sektoral"
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Ringkasan */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Ringkasan Isi / Ekstrak Komitmen</label>
            <textarea
              required
              rows={3}
              value={ringkasan}
              onChange={(e) => setRingkasan(e.target.value)}
              placeholder="Berikan ringkasan ringkas mengenai instruksi, tempat, tanggal pelaksanaan, atau komitmen penting dalam surat..."
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {/* File Attachment Support both Drag-and-Drop + Click */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-2">Unggah Salinan Digital (PDF / Scan)</label>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerFileInput}
              className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                isDragging 
                  ? 'border-blue-500 bg-blue-50/50' 
                  : selectedFile 
                  ? 'border-blue-500 bg-blue-50/10' 
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100/50'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".pdf,image/*"
                className="hidden"
              />
              
              {selectedFile ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="p-2.5 bg-blue-100 text-blue-700 rounded-lg">
                    <FileText size={20} />
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-slate-800 block truncate max-w-sm">{selectedFile.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{selectedFile.size} • {selectedFile.type}</span>
                  </div>
                  <span className="ml-2 text-[10px] font-bold text-blue-600 bg-blue-100/50 px-2 py-0.5 rounded flex items-center gap-1">
                    <CheckCircle2 size={10} /> Terpilih
                  </span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="w-10 h-10 bg-slate-200 text-slate-600 rounded-full flex items-center justify-center mx-auto">
                    <Upload size={18} />
                  </div>
                  <p className="text-xs font-semibold text-slate-700">Tarik dokumen atau Klik untuk mengunggah</p>
                  <p className="text-[10px] text-slate-400 font-mono">Format PDF atau JPG/PNG (Maksimal 10 MB)</p>
                </div>
              )}
            </div>
          </div>

          {/* Advanced / Security Actions */}
          <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="urgent-checkbox"
                checked={fileUrgent}
                onChange={(e) => setFileUrgent(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
              />
              <label htmlFor="urgent-checkbox" className="text-xs font-bold text-rose-700 select-none cursor-pointer flex items-center gap-1">
                ⚠️ Tandai Sebagai Sangat Mendesak (Prioritas Tinggi)
              </label>
            </div>

            {/* Cloud Encryption Toggle */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEncrypted(!isEncrypted)}
                className={`p-1 px-3.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all outline-hidden ${
                  isEncrypted
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                <ShieldAlert size={12} />
                {isEncrypted ? 'Kriptografi Sandi Aktif' : 'Enkripsi Cloud Nonaktif'}
              </button>
            </div>
          </div>
        </form>

        {/* Footer actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 font-mono uppercase">
            Disusun Oleh: {currentUser.role.toUpperCase()}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Batal
            </button>
            <button
              onClick={handleFormSubmit}
              type="submit"
              className={`px-5 py-2 text-xs font-bold text-white rounded-lg transition-transform active:scale-95 flex items-center gap-1.5 hover:shadow-xs shadow-md ${
                type === 'masuk' 
                  ? 'bg-blue-700 hover:bg-blue-800' 
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              Simpan Ke Cloud
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
