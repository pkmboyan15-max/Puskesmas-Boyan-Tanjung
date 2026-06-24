/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Surat, Notifikasi, ChartDataPoint } from './types';
import { encryptText } from './utils/encryption';

// Users of Puskesmas Boyan Tanjung System
export const MOCK_USERS: User[] = [
  {
    id: 'usr-1',
    username: 'admin',
    name: 'Sabnah, A.Md. Keb.',
    email: 'sabnah.keb@pkm-boyantanjung.go.id',
    role: 'admin',
    status: 'active'
  },
  {
    id: 'usr-2',
    username: 'kepala',
    name: 'Ahmad Yadi, S.K.M.',
    email: 'ahmad.yadi@pkm-boyantanjung.go.id',
    role: 'kepala',
    status: 'active'
  },
  {
    id: 'usr-3',
    username: 'staff',
    name: 'Fitriani, S.E',
    email: 'fitriani.se@pkm-boyantanjung.go.id',
    role: 'staff',
    status: 'active'
  }
];

// Initial preloaded digital notifications
export const MOCK_NOTIFIKASI: Notifikasi[] = [
  {
    id: 'notif-1',
    title: 'Surat Masuk Darurat',
    message: 'Kades Nanga Boyan mengirimkan surat permohonan Fogging DBD yang memerlukan tindak lanjut segera.',
    type: 'urgent',
    isRead: false,
    createdAt: '2026-06-21T09:30:00Z',
    relatedSuratId: 'srt-in-4'
  },
  {
    id: 'notif-2',
    title: 'Disposisi Baru',
    message: 'Kepala Puskesmas memberikan disposisi untuk Surat BIAS Dinkes kepada Koordinator Imunisasi.',
    type: 'success',
    isRead: false,
    createdAt: '2026-06-20T14:15:00Z',
    relatedSuratId: 'srt-in-1'
  },
  {
    id: 'notif-3',
    title: 'Surat Keluar Selesai',
    message: 'Surat Pengajuan kebutuhan obat ke Dinkes Kapuas Hulu telah ditandatangani Ahmad Yadi, S.K.M. dan siap dikirim.',
    type: 'info',
    isRead: true,
    createdAt: '2026-06-18T11:00:00Z',
    relatedSuratId: 'srt-out-4'
  },
  {
    id: 'notif-4',
    title: 'Laporan Belum Selesai',
    message: 'Surat Keluar: Laporan Cakupan Imunisasi Bulan Mei 2026 masih berstatus Konsep.',
    type: 'warning',
    isRead: false,
    createdAt: '2026-06-15T08:00:00Z',
    relatedSuratId: 'srt-out-1'
  }
];

// Seed stats database for dynamic charts
export const MOCK_STATS_2026: ChartDataPoint[] = [
  { month: 'Jan', masuk: 18, keluar: 12 },
  { month: 'Feb', masuk: 22, keluar: 15 },
  { month: 'Mar', masuk: 29, keluar: 24 },
  { month: 'Apr', masuk: 14, keluar: 18 },
  { month: 'Mei', masuk: 35, keluar: 28 },
  { month: 'Jun', masuk: 42, keluar: 31 }
];

// Helper to encrypt a few fields of sensitive letters during seeding
const secureKey = 'PKM_BOYAN_TANJUNG_SECRET';

export const MOCK_SURAT: Surat[] = [
  {
    id: 'srt-in-1',
    type: 'masuk',
    nomorSurat: '440/112/DINKES-P3A/V/2026',
    tanggalSurat: '2026-05-18',
    tanggalDiterima: '2026-05-20',
    asalSurat: 'Dinas Kesehatan KB, P3A Kapuas Hulu',
    perihal: 'Instruksi Pelaksanaan BIAS (Bulan Imunisasi Anak Sekolah) Th 2026',
    kategori: 'Undangan',
    sifat: 'Penting',
    ringkasan: 'Melaksanakan program Bulan Imunisasi Anak Sekolah (BIAS) serentak di wilayah Kecamatan Boyan Tanjung mulai awal Juni. Sasaran adalah siswa SD/MI kelas 1, 2, dan 5.',
    fileUrgent: true,
    status: 'Disposisi',
    disposisiCatatan: 'Segera koordinasikan dengan Korwil Pendidikan Kecamatan dan jadwalkan kunjungan ke seluruh SD di Boyan Tanjung.',
    disposisiPenerima: 'Koordinator Imunisasi (Bdn. Haryati)',
    fileAttachment: {
      name: 'surat_instruksi_bias_2026.pdf',
      size: '1.2 MB',
      type: 'application/pdf'
    },
    isEncrypted: false,
    createdAt: '2026-05-20T08:30:00Z',
    updatedAt: '2026-05-20T10:15:00Z',
    createdBy: 'Fitriani, S.E'
  },
  {
    id: 'srt-in-2',
    type: 'masuk',
    nomorSurat: '005/73/KEC-BT/VI/2026',
    tanggalSurat: '2026-06-08',
    tanggalDiterima: '2026-06-10',
    asalSurat: 'Kantor Camat Boyan Tanjung',
    perihal: 'Undangan Rapat Koordinasi Lintas Sektoral Penurunan Stunting',
    kategori: 'Undangan',
    sifat: 'Penting',
    ringkasan: 'Undangan rapat koordinasi lintas sectoral tingkat Kecamatan Boyan Tanjung terkait percepatan penurunan angka stunting di Desa Mujan, Desa Nanga Boyan, dan Desa Pemutus.',
    fileUrgent: false,
    status: 'Selesai',
    disposisiCatatan: 'Kepala Puskesmas dan Pemegang Program Gizi wajib hadir bersama membawa data stunting terbaru.',
    disposisiPenerima: 'Koordinator Gizi (Nutrisionis Fitri)',
    fileAttachment: {
      name: 'undangan_lakor_stunting.pdf',
      size: '890 KB',
      type: 'application/pdf'
    },
    isEncrypted: false,
    createdAt: '2026-06-10T11:45:00Z',
    updatedAt: '2026-06-11T09:00:00Z',
    createdBy: 'Fitriani, S.E'
  },
  {
    id: 'srt-in-3',
    type: 'masuk',
    nomorSurat: '1410/VII-11/0626',
    tanggalSurat: '2026-06-11',
    tanggalDiterima: '2026-06-12',
    asalSurat: 'BPJS Kesehatan Kantor Sintang',
    perihal: 'Evaluasi KBKP (Kapitasi Berbasis Komitmen Pelayanan) Triwulan I',
    kategori: 'Laporan',
    sifat: 'Biasa',
    ringkasan: 'Laporan hasil evaluasi target KBKP Puskesmas Boyan Tanjung Triwulan I Tahun 2026 yang menunjukkan angka rujukan non-spesialis masih di atas batas aman 5%. Dimohon perbaikan pelayanan.',
    fileUrgent: false,
    status: 'Diterima',
    disposisiCatatan: 'Pelajari indikator angka rujukan non-spesialis. Lakukan audit medis internal.',
    disposisiPenerima: 'Koordinator Pelayanan Klinis (dr. Maria)',
    fileAttachment: {
      name: 'evaluasi_kbkp_triwulan1.pdf',
      size: '2.1 MB',
      type: 'application/pdf'
    },
    isEncrypted: false,
    createdAt: '2026-06-12T15:20:00Z',
    updatedAt: '2026-06-12T15:20:00Z',
    createdBy: 'Sabnah, A.Md. Keb.'
  },
  {
    id: 'srt-in-4',
    type: 'masuk',
    nomorSurat: '140/09/KPB/VI/2026',
    tanggalSurat: '2026-06-20',
    tanggalDiterima: '2026-06-21',
    asalSurat: 'Pemerintah Desa Nanga Boyan',
    perihal: 'Permohonan Tindakan Fogging dan Penyuluhan DBD di RT 03 Dusun Baru',
    kategori: 'Disposisi',
    sifat: 'Sangat Segera',
    ringkasan: 'Melaporkan adanya 2 warga (anak-anak) yang positif dirawat karena DBD. Memohon dibantu fogging fokus serta pembagian bubuk larvasida (abate) untuk warga Dusun Baru.',
    fileUrgent: true,
    status: 'Diterima',
    disposisiCatatan: 'Lakukan Penyelidikan Epidemiologi (PE) besok pagi. Jika memenuhi kriteria, lakukan fogging fokus segera!',
    disposisiPenerima: 'Koordinator Kesehatan Lingkungan / Kesling',
    fileAttachment: {
      name: 'permohonan_fogging_desaboyan.pdf',
      size: '650 KB',
      type: 'application/pdf'
    },
    isEncrypted: false,
    createdAt: '2026-06-21T09:10:00Z',
    updatedAt: '2026-06-21T09:12:00Z',
    createdBy: 'Sabnah, A.Md. Keb.'
  },
  {
    id: 'srt-in-5',
    type: 'masuk',
    nomorSurat: 'SURAT-RAHASIA-DINKES-PROV-IMS-2026',
    tanggalSurat: '2026-06-01',
    tanggalDiterima: '2026-06-03',
    asalSurat: 'Dinas Kesehatan Provinsi Kalimantan Barat',
    perihal: encryptText('Laporan Hasil Swab Khusus dan Kewaspadaan Epidemiologis IMS wilayah Perbatasan', secureKey),
    kategori: 'Laporan',
    sifat: 'Rahasia',
    ringkasan: encryptText('Surat pengantar hasil screening reaktif infeksi menular seksual (IMS) pada wilayah pertambangan rakyat Boyan Tanjung. Diminta tim Puskesmas melakukan konseling, tracking, serta pengobatan tertutup dan rahasia guna mencegah penyebaran beruntun.', secureKey),
    fileUrgent: true,
    status: 'Selesai',
    disposisiCatatan: encryptText('Tangani kasus ini dengan kerahasiaan medis yang sangat ketat. Jangan sampai ada kebocoran identitas pasien.', secureKey),
    disposisiPenerima: 'Koordinator Program HIV/IMS Puskesmas',
    fileAttachment: {
      name: 'laporan_ims_rahasia_prov.pdf',
      size: '512 KB',
      type: 'application/pdf'
    },
    isEncrypted: true,
    createdAt: '2026-06-03T10:00:00Z',
    updatedAt: '2026-06-04T08:30:00Z',
    createdBy: 'Sabnah, A.Md. Keb.'
  },
  
  // OUTGOING LETTERS (SURAT KELUAR)
  {
    id: 'srt-out-1',
    type: 'keluar',
    nomorSurat: '445/211/PKM-BT/V/2026',
    tanggalSurat: '2026-05-25',
    tanggalDikirim: '2026-05-26',
    tujuanSurat: 'Dinas Kesehatan Kab. Kapuas Hulu cq. Bidang Kesmas',
    perihal: 'Laporan Bulanan Pencapaian Program Kesehatan Ibu dan Anak (KIA) Mei',
    kategori: 'Laporan',
    sifat: 'Biasa',
    ringkasan: 'Mengirimkan dokumen fisik dan softcopy laporan capaian K1, K4, persalinan nakes, serta rujukan risiko tinggi di wilayah Puskesmas Boyan Tanjung selama bulan Mei 2026.',
    fileUrgent: false,
    status: 'Dikirim',
    fileAttachment: {
      name: 'laporan_kia_pkm_mei2026.pdf',
      size: '1.8 MB',
      type: 'application/pdf'
    },
    isEncrypted: false,
    createdAt: '2026-05-25T11:00:00Z',
    updatedAt: '2026-05-26T09:00:00Z',
    createdBy: 'Sabnah, A.Md. Keb.'
  },
  {
    id: 'srt-out-2',
    type: 'keluar',
    nomorSurat: '445/219/PKM-BT/VI/2026',
    tanggalSurat: '2026-06-05',
    tanggalDikirim: '2026-06-06',
    tujuanSurat: 'Kepala Kantor Wilayah BPJS Kesehatan Kapuas Hulu',
    perihal: 'Jawaban Klarifikasi Rujukan Kasus Gigi dan Mulut Non-Spesialis',
    kategori: 'Pemberitahuan',
    sifat: 'Biasa',
    ringkasan: 'Surat penjelasan teknis mengenai rujukan dental yang terpaksa dirujuk ke faskes sekunder karena kerusakan kompresor dental unit di Puskesmas Boyan Tanjung sejak 2 minggu lalu.',
    fileUrgent: false,
    status: 'Dikirim',
    fileAttachment: {
      name: 'surat_balasan_bpjs_gigi.pdf',
      size: '420 KB',
      type: 'application/pdf'
    },
    isEncrypted: false,
    createdAt: '2026-06-05T08:50:00Z',
    updatedAt: '2026-06-06T10:11:00Z',
    createdBy: 'Fitriani, S.E'
  },
  {
    id: 'srt-out-3',
    type: 'keluar',
    nomorSurat: '005/225/PKM-BT/Konsep/2026',
    tanggalSurat: '2026-06-19',
    tujuanSurat: 'Para Bidan Desa se-Kecamatan Boyan Tanjung',
    perihal: 'Undangan Refreshing Kader Posyandu & Pengisian Aplikasi ASIK',
    kategori: 'Undangan',
    sifat: 'Biasa',
    ringkasan: 'Undangan pendampingan kader posyandu dalam melakukan input data tumbuh kembang anak secara digital di aplikasi Sehat Indonesiaku (ASIK) bertempat di Aula Puskesmas pada 25 Juni.',
    fileUrgent: false,
    status: 'Konsep',
    fileAttachment: null,
    isEncrypted: false,
    createdAt: '2026-06-19T14:00:00Z',
    updatedAt: '2026-06-19T14:00:00Z',
    createdBy: 'Fitriani, S.E'
  },
  {
    id: 'srt-out-4',
    type: 'keluar',
    nomorSurat: '445/230/PKM-BT/VI/2026',
    tanggalSurat: '2026-06-15',
    tanggalDikirim: '2026-06-18',
    tujuanSurat: 'Kepala Gudang Farmasi Kabupaten Sanggau / Kapuas Hulu',
    perihal: 'Pengajuan Kebutuhan Vaksin BCG, Polio, dan MR Mendesak Th 2026',
    kategori: 'Lain-lain',
    sifat: 'Sangat Segera',
    ringkasan: encryptText('Mengajukan penambahan 100 vial vaksin campak/MR dan 50 vial vaksin polio sehubungan tingginya tingkat pendatang musiman di perkebunan wilayah kerja Puskesmas Boyan Tanjung.', secureKey),
    fileUrgent: true,
    status: 'Selesai',
    fileAttachment: {
      name: 'surat_pengajuan_vaksin_mendesak.pdf',
      size: '720 KB',
      type: 'application/pdf'
    },
    isEncrypted: true,
    createdAt: '2026-06-15T09:30:00Z',
    updatedAt: '2026-06-18T10:00:00Z',
    createdBy: 'Sabnah, A.Md. Keb.'
  }
];
