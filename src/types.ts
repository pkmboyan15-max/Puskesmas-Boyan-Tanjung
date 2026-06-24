/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'kepala' | 'staff';

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'inactive';
}

export interface Surat {
  id: string;
  type: 'masuk' | 'keluar';
  nomorSurat: string;
  tanggalSurat: string; // YYYY-MM-DD
  tanggalDiterima?: string; // For incoming letters (tanggal didaftarkan)
  tanggalDikirim?: string; // For outgoing letters
  asalSurat?: string; // Incoming only
  tujuanSurat?: string; // Outgoing only
  perihal: string;
  kategori: 'Undangan' | 'Disposisi' | 'Laporan' | 'Pemberitahuan' | 'Keuangan' | 'Lain-lain';
  sifat: 'Biasa' | 'Penting' | 'Rahasia' | 'Sangat Segera';
  ringkasan: string;
  fileUrgent: boolean;
  status: 'Diterima' | 'Disposisi' | 'Selesai' | 'Konsep' | 'Dikirim';
  disposisiCatatan?: string;
  disposisiPenerima?: string;
  fileAttachment?: {
    name: string;
    size: string;
    type: string;
  } | null;
  isEncrypted: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy?: string;
}

export interface Notifikasi {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'urgent';
  isRead: boolean;
  createdAt: string;
  relatedSuratId?: string;
}

export interface ChartDataPoint {
  month: string;
  masuk: number;
  keluar: number;
}
