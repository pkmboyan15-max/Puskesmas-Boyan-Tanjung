/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Lock, Shield, Key, Save, Building, CheckCircle2, User, 
  Sliders, Database, Eye, EyeOff, AlertTriangle, KeyRound
} from 'lucide-react';
import { User as UserType } from '../types';

interface SettingsProps {
  currentUser: UserType;
  passwords: Record<string, string>;
  onUpdatePasswords: (newPasswords: Record<string, string>) => void;
  encryptionKey: string;
  onUpdateKey: (newKey: string) => void;
  puskesmasProfile: {
    name: string;
    address: string;
    postalCode: string;
    phone: string;
    headName: string;
  };
  onUpdateProfile: (newProfile: {
    name: string;
    address: string;
    postalCode: string;
    phone: string;
    headName: string;
  }) => void;
  onResetApp: () => void;
}

export default function Settings({
  currentUser,
  passwords,
  onUpdatePasswords,
  encryptionKey,
  onUpdateKey,
  puskesmasProfile,
  onUpdateProfile,
  onResetApp
}: SettingsProps) {
  // Tab within settings
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'password' | 'security'>('password');

  // Password fields state
  const [selectedRole, setSelectedRole] = useState<string>(currentUser.role);
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  
  // Feedback states
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwError, setPwError] = useState('');

  // Profile fields state
  const [pkmName, setPkmName] = useState(puskesmasProfile.name);
  const [pkmAddress, setPkmAddress] = useState(puskesmasProfile.address);
  const [pkmPostalCode, setPkmPostalCode] = useState(puskesmasProfile.postalCode);
  const [pkmPhone, setPkmPhone] = useState(puskesmasProfile.phone);
  const [pkmHeadName, setPkmHeadName] = useState(puskesmasProfile.headName);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Cryptography key state
  const [cryptKey, setCryptKey] = useState(encryptionKey);
  const [cryptSuccess, setCryptSuccess] = useState(false);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');

    // Verification
    // Non-admin can only change their own password, admin can change any
    const targetRole = currentUser.role === 'admin' ? selectedRole : currentUser.role;
    
    // For safety, require verifying current logged in user's password to make changes (unless admin is forcing a change for others)
    if (currentUser.role !== 'admin' || targetRole === 'admin') {
      const savedCurrentPw = passwords[currentUser.role];
      if (currentPasswordInput !== savedCurrentPw) {
        setPwError('Kata sandi saat ini tidak cocok.');
        return;
      }
    }

    if (newPassword.length < 6) {
      setPwError('Kata sandi baru minimal harus 6 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwError('Konfirmasi kata sandi baru tidak sesuai.');
      return;
    }

    // Save
    const updated = { ...passwords, [targetRole]: newPassword };
    onUpdatePasswords(updated);
    setPwSuccess(`Kata sandi untuk peran ${targetRole.toUpperCase()} berhasil diperbarui!`);
    
    // Clear fields
    setCurrentPasswordInput('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: pkmName,
      address: pkmAddress,
      postalCode: pkmPostalCode,
      phone: pkmPhone,
      headName: pkmHeadName
    });
    setProfileSuccess(true);
    setTimeout(() => setProfileSuccess(false), 2000);
  };

  const handleKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cryptKey.trim()) return;
    onUpdateKey(cryptKey);
    setCryptSuccess(true);
    setTimeout(() => setCryptSuccess(false), 2000);
  };

  return (
    <div id="settings-component" className="space-y-6">
      
      {/* Settings Navigation Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Sliders size={22} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Pengaturan Sistem SIPAS</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Kelola kredensial akun peran, profil UPT Puskesmas, serta kebijakan privasi enkripsi berkas.
            </p>
          </div>
        </div>

        {/* Sub Navigation Tabs */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl self-start md:self-auto">
          <button
            onClick={() => setActiveSubTab('password')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeSubTab === 'password'
                ? 'bg-white text-blue-600 shadow-2xs'
                : 'text-slate-500 hover:text-slate-950'
            }`}
          >
            <Lock size={13} />
            Kata Sandi Role
          </button>
          <button
            onClick={() => setActiveSubTab('profile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeSubTab === 'profile'
                ? 'bg-white text-blue-600 shadow-2xs'
                : 'text-slate-500 hover:text-slate-950'
            }`}
          >
            <Building size={13} />
            Profil Puskesmas
          </button>
          <button
            onClick={() => setActiveSubTab('security')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeSubTab === 'security'
                ? 'bg-white text-blue-600 shadow-2xs'
                : 'text-slate-500 hover:text-slate-950'
            }`}
          >
            <Shield size={13} />
            Keamanan & Cloud
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main Setting Content Panels */}
        <div className="lg:col-span-8">
          {activeSubTab === 'password' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-6"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <KeyRound size={16} className="text-blue-600" />
                  Ganti Kata Sandi Akun Peran (Role)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Ubah kata sandi untuk masing-masing akses peran demi memperkuat pengamanan arsip internal Puskesmas.
                </p>
              </div>

              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                {pwSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-xs flex items-center gap-2">
                    <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
                    <span>{pwSuccess}</span>
                  </div>
                )}

                {pwError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs flex items-center gap-2">
                    <AlertTriangle size={16} className="shrink-0 text-rose-600" />
                    <span>{pwError}</span>
                  </div>
                )}

                {/* Target Role Selector - Only visible for admin, others can only change themselves */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Pilih Akun yang Akan Diubah
                  </label>
                  {currentUser.role === 'admin' ? (
                    <div className="grid grid-cols-3 gap-2">
                      {['admin', 'kepala', 'staff'].map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => {
                            setSelectedRole(role);
                            setPwError('');
                            setPwSuccess('');
                          }}
                          className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all text-center uppercase ${
                            selectedRole === role
                              ? 'border-blue-600 bg-blue-50 text-blue-700'
                              : 'border-slate-200 text-slate-650 hover:bg-slate-50'
                          }`}
                        >
                          {role === 'admin' ? 'Superuser (Admin)' : role === 'kepala' ? 'Kepala Unit' : 'Staff/Ajudan'}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs flex justify-between items-center">
                      <div>
                        <span className="font-bold text-slate-700 block">Akun Anda Aktif</span>
                        <span className="text-slate-400">Ganti kata sandi khusus untuk akun logged-in</span>
                      </div>
                      <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                        {currentUser.role}
                      </span>
                    </div>
                  )}
                </div>

                {/* Verification of current password (Required unless admin is changing kepala or staff's passwords) */}
                {(currentUser.role !== 'admin' || selectedRole === 'admin') && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Kata Sandi Saat Ini (Verifikasi)
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrentPw ? 'text' : 'password'}
                        required
                        value={currentPasswordInput}
                        onChange={(e) => setCurrentPasswordInput(e.target.value)}
                        placeholder="Ketik kata sandi saat ini"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-205 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPw(!showCurrentPw)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                      >
                        {showCurrentPw ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                )}

                {/* New Password */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Kata Sandi Baru
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPw ? 'text' : 'password'}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimal 6 karakter"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-205 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPw(!showNewPw)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                      >
                        {showNewPw ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Konfirmasi Kata Sandi Baru
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPw ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Ketik ulang kata sandi baru"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-205 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPw(!showConfirmPw)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                      >
                        {showConfirmPw ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all active:scale-[0.99] shadow-xs"
                >
                  <Save size={13} />
                  Simpan Kata Sandi Baru
                </button>
              </form>

              {/* Security Hint */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] leading-relaxed text-slate-500 font-sans space-y-1">
                <span className="font-bold text-slate-700 block uppercase tracking-wider text-[10px]">Pemberitahuan Sistem Keamanan</span>
                <p>Kredensial tersimpan dalam media penyimpanan <code>localStorage</code> browser yang terenkripsi lokal. Mengosongkan data penjelajah akan mengembalikan kata sandi ke status default sistem (admin123, kepala123, staff123).</p>
              </div>
            </motion.div>
          )}

          {activeSubTab === 'profile' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-6"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Building size={16} className="text-blue-600" />
                  Ubah Profil Unit Puskesmas
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Ubah data instansi UPT Puskesmas Boyan Tanjung untuk keperluan kop surat laporan dan cetak dokumen ekspor PDF.
                </p>
              </div>

              <form onSubmit={handleProfileSubmit} className="space-y-4">
                {profileSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-xs flex items-center gap-2">
                    <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
                    <span>Profil Puskesmas berhasil disimpan!</span>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Nama Puskesmas</label>
                    <input
                      type="text"
                      required
                      value={pkmName}
                      onChange={(e) => setPkmName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Alamat Instansi</label>
                    <input
                      type="text"
                      required
                      value={pkmAddress}
                      onChange={(e) => setPkmAddress(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Kode Pos</label>
                      <input
                        type="text"
                        required
                        value={pkmPostalCode}
                        onChange={(e) => setPkmPostalCode(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Nomor Telepon/Kontak</label>
                      <input
                        type="text"
                        required
                        value={pkmPhone}
                        onChange={(e) => setPkmPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Nama Kepala Puskesmas</label>
                      <input
                        type="text"
                        required
                        value={pkmHeadName}
                        onChange={(e) => setPkmHeadName(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs"
                >
                  <Save size={13} />
                  Simpan Profil Instansi
                </button>
              </form>
            </motion.div>
          )}

          {activeSubTab === 'security' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-6"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Shield size={16} className="text-blue-600" />
                  Keamanan, Cloud & Enkripsi Kunci
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Ubah kunci simetris rahasia di bawah untuk menyesuaikan sandi pengaman enkripsi berkas di server cloud.
                </p>
              </div>

              <form onSubmit={handleKeySubmit} className="space-y-4">
                {cryptSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-xs flex items-center gap-2">
                    <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
                    <span>Kunci Kriptografi Utama berhasil diperbarui!</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Master Key (Symmetric Cryptography)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      disabled={currentUser.role !== 'admin'}
                      value={cryptKey}
                      onChange={(e) => setCryptKey(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={currentUser.role !== 'admin'}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white hover:border-transparent font-bold rounded-lg text-xs disabled:opacity-50"
                    >
                      Terapkan
                    </button>
                  </div>
                  {currentUser.role !== 'admin' && (
                    <span className="text-[10px] text-amber-600 block mt-1 font-medium">
                      * Hanya Administrator (Sabnah) yang berwenang mengubah kunci enkripsi cloud global.
                    </span>
                  )}
                </div>
              </form>

              {/* DB Maintenance & Simulation Resetter */}
              <div className="pt-6 border-t border-slate-100 space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Database size={14} className="text-rose-600" />
                    Pemeliharaan Basis Data
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Operasi pemeliharaan darurat untuk membersihkan atau mengembalikan database ke konfigurasi benih default.
                  </p>
                </div>

                <div className="p-4 border border-rose-100 bg-rose-50/50 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-rose-800 block">Reset Seluruh Sesi & Konten</span>
                    <span className="text-[11px] text-rose-655 block leading-normal">
                      Mengembalikan seluruh file surat, logs notifikasi, sandi, dan profil kembali ke keadaan semula (data bawaan).
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm('PERINGATAN: Seluruh perubahan surat masuk, keluar, notifikasi, serta sandi yang baru diganti akan diclear secara permanen. Lanjutkan?')) {
                        onResetApp();
                      }
                    }}
                    className="py-2 px-3 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-sm transition-all active:scale-95 text-center shrink-0"
                  >
                    Atur Ulang Sekarang
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Informative Side Card on the Right (Helpful documentation) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-5">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
            Kredensial Sesi Role
          </h3>
          <div className="space-y-3.5">
            <p className="text-[11px] text-slate-500 leading-relaxed">
              SIPAS Online memetakan hak akses spesifik per peran untuk menjaga integritas data klinis dan ketatausahaan:
            </p>

            <div className="space-y-2.5">
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px]">
                <div className="flex items-center justify-between font-bold text-slate-850">
                  <span>Administrasi (Sabnah)</span>
                  <span className="bg-blue-100 text-blue-700 text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded">ADMIN</span>
                </div>
                <p className="text-slate-400 text-[10px] mt-1 leading-normal">Akses penuh pengelolaan surat, penyandian kriptografi, ganti sandi seluruh peran, serta pengaturan database.</p>
              </div>

              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px]">
                <div className="flex items-center justify-between font-bold text-slate-850">
                  <span>Kepala Unit (Ahmad Yadi)</span>
                  <span className="bg-slate-200 text-slate-700 text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded">KEPALA</span>
                </div>
                <p className="text-slate-400 text-[10px] mt-1 leading-normal">Melakukan disposisi surat masuk, memverifikasi dokumen rujukan rahasia, serta mengganti sandi sendiri.</p>
              </div>

              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px]">
                <div className="flex items-center justify-between font-bold text-slate-850">
                  <span>Ajudan/Staff (Fitriani)</span>
                  <span className="bg-slate-200 text-slate-700 text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded">STAFF</span>
                </div>
                <p className="text-slate-400 text-[10px] mt-1 leading-normal">Mencatat, mengarsipkan, dan mengunggah berkas lampiran PDF surat masuk & keluar, serta mengganti sandi sendiri.</p>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
