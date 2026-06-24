/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building, LayoutDashboard, FileText, Send, 
  Bell, Key, Users, Menu, X, ShieldAlert, CheckCircle2, AlertTriangle, PlusCircle, LogOut, Sliders
} from 'lucide-react';

import { User, Surat, Notifikasi, UserRole } from './types';
import { MOCK_USERS, MOCK_SURAT, MOCK_NOTIFIKASI } from './data';
import Dashboard from './components/Dashboard';
import DocumentList from './components/DocumentList';
import DocumentFormModal from './components/DocumentFormModal';
import NotificationCenter from './components/NotificationCenter';
import CloudConsole from './components/CloudConsole';
import Login from './components/Login';
import PuskesmasLogo from './components/PuskesmasLogo';
import Settings from './components/Settings';

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'dashboard' | 'masuk' | 'keluar' | 'notifications' | 'cloud' | 'settings'>('dashboard');
  
  // Auth simulation: switchable users
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('pkm_is_logged_in') === 'true';
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const savedUsr = localStorage.getItem('pkm_current_user');
    if (savedUsr) {
      try {
        const parsed = JSON.parse(savedUsr);
        const freshUser = MOCK_USERS.find(u => u.id === parsed.id);
        if (freshUser) return freshUser;
      } catch (e) {}
    }
    return MOCK_USERS[0]; // defaults to admin Sabnah
  });

  // Passwords list state
  const [passwords, setPasswords] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('pkm_passwords');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      admin: 'admin123',
      kepala: 'kepala123',
      staff: 'staff123'
    };
  });

  // Puskesmas Profile state
  const [puskesmasProfile, setPuskesmasProfile] = useState(() => {
    const saved = localStorage.getItem('pkm_profile');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      name: 'UPT Puskesmas Boyan Tanjung',
      address: 'Jalan Puskesmas No. 1, Desa Boyan Tanjung, Kec. Boyan Tanjung',
      postalCode: '78758',
      phone: '0812-3456-7890',
      headName: 'Ahmad Yadi, S.K.M.'
    };
  });

  // State holding letters list
  const [suratList, setSuratList] = useState<Surat[]>(() => {
    const savedLetters = localStorage.getItem('pkm_surat_list');
    return savedLetters ? JSON.parse(savedLetters) : MOCK_SURAT;
  });

  // State holding notifications list
  const [notifications, setNotifications] = useState<Notifikasi[]>(() => {
    const savedNotifs = localStorage.getItem('pkm_notifications_list');
    return savedNotifs ? JSON.parse(savedNotifs) : MOCK_NOTIFIKASI;
  });

  // Master encryption key simulation
  const [encryptionKey, setEncryptionKey] = useState<string>(() => {
    return localStorage.getItem('pkm_encryption_key') || 'PKM_BOYAN_TANJUNG_SECRET';
  });

  // Modal control States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDocument, setEditingDocument] = useState<Surat | null>(null);

  // Mobile sidebar navigation drawer
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Persist state to LocalStorage
  useEffect(() => {
    localStorage.setItem('pkm_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('pkm_surat_list', JSON.stringify(suratList));
  }, [suratList]);

  useEffect(() => {
    localStorage.setItem('pkm_notifications_list', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('pkm_encryption_key', encryptionKey);
  }, [encryptionKey]);

  useEffect(() => {
    localStorage.setItem('pkm_passwords', JSON.stringify(passwords));
  }, [passwords]);

  useEffect(() => {
    localStorage.setItem('pkm_profile', JSON.stringify(puskesmasProfile));
  }, [puskesmasProfile]);

  // Handle logging out of current session
  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('pkm_is_logged_in');
  };

  const handleResetApp = () => {
    localStorage.clear();
    setPasswords({
      admin: 'admin123',
      kepala: 'kepala123',
      staff: 'staff123'
    });
    setPuskesmasProfile({
      name: 'UPT Puskesmas Boyan Tanjung',
      address: 'Jalan Puskesmas No. 1, Desa Boyan Tanjung, Kec. Boyan Tanjung',
      postalCode: '78758',
      phone: '0812-3456-7890',
      headName: 'Ahmad Yadi, S.K.M.'
    });
    setSuratList(MOCK_SURAT);
    setNotifications(MOCK_NOTIFIKASI);
    setEncryptionKey('PKM_BOYAN_TANJUNG_SECRET');
    setActiveTab('dashboard');
    setIsLoggedIn(false);
    
    const resetNotif: Notifikasi = {
      id: `notif-${Date.now()}`,
      title: 'Sistem Diatur Ulang',
      message: 'Seluruh database, sandi akun, dan profil puskesmas berhasil dikembalikan ke status awal.',
      type: 'warning',
      isRead: false,
      createdAt: new Date().toISOString()
    };
    setNotifications([resetNotif]);
  };

  // Helper code to inject a notification
  const addNotification = (title: string, message: string, type: Notifikasi['type'], relatedId?: string) => {
    const newNotif: Notifikasi = {
      id: `notif-${Date.now()}`,
      title,
      message,
      type,
      isRead: false,
      createdAt: new Date().toISOString(),
      relatedSuratId: relatedId
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // Mark single notification read
  const handleMarkRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
  };

  // Clean all notifications
  const handleClearAllNotifications = () => {
    setNotifications([]);
  };

  // Trigger Creation Modal
  const handleOpenCreation = (typeChoice: 'masuk' | 'keluar') => {
    setEditingDocument(null);
    setIsFormOpen(true);
  };

  // Save creation or editing
  const handleSaveDocument = (payload: Partial<Surat>) => {
    if (editingDocument) {
      // EDIT MODE
      setSuratList(prev => 
        prev.map(s => s.id === editingDocument.id ? { ...s, ...payload } as Surat : s)
      );
      addNotification(
        'Arsip Diperbarui',
        `Petugas berhasil mengedit arsip surat No: ${payload.nomorSurat || editingDocument.nomorSurat}`,
        'info',
        editingDocument.id
      );
    } else {
      // CREATE MODE
      const newId = `srt-${payload.type === 'masuk' ? 'in' : 'out'}-${suratList.length + 1}`;
      const newDoc: Surat = {
        id: newId,
        type: payload.type as 'masuk' | 'keluar',
        nomorSurat: payload.nomorSurat || '',
        tanggalSurat: payload.tanggalSurat || '',
        tanggalDiterima: payload.tanggalDiterima,
        tanggalDikirim: payload.tanggalDikirim,
        asalSurat: payload.asalSurat,
        tujuanSurat: payload.tujuanSurat,
        perihal: payload.perihal || '',
        kategori: payload.kategori || 'Undangan',
        sifat: payload.sifat || 'Biasa',
        ringkasan: payload.ringkasan || '',
        fileUrgent: payload.fileUrgent || false,
        status: payload.status || 'Diterima',
        fileAttachment: payload.fileAttachment,
        isEncrypted: payload.isEncrypted || false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: currentUser.name
      };

      setSuratList(prev => [newDoc, ...prev]);
      
      // Determine urgency notifications
      if (newDoc.fileUrgent) {
        addNotification(
          '⚠️ SURAT MENDESAK BARU',
          `Surat Masuk No: ${newDoc.nomorSurat} perihal "${newDoc.perihal}" ditandai BERBAHAYA/URGENT!`,
          'urgent',
          newId
        );
      } else {
        addNotification(
          'Surat Berhasil Diarsipkan',
          `Surat Baru No. ${newDoc.nomorSurat} telah dimasukkan ke dalam arsip cloud Puskesmas.`,
          'success',
          newId
        );
      }
    }

    setIsFormOpen(false);
    setEditingDocument(null);
  };

  // Edit action
  const handleEditAction = (doc: Surat) => {
    setEditingDocument(doc);
    setIsFormOpen(true);
  };

  // Delete action
  const handleDeleteAction = (id: string) => {
    const docToDelete = suratList.find(s => s.id === id);
    if (!docToDelete) return;

    if (confirm(`Apakah Anda yakin ingin menghapus arsip surat No: ${docToDelete.nomorSurat} secara permanen dari server cloud?`)) {
      setSuratList(prev => prev.filter(s => s.id !== id));
      addNotification(
        'Penghapusan Arsip',
        `Aktivitas: Petugas ${currentUser.name} menghapus arsip surat No: ${docToDelete.nomorSurat}`,
        'warning'
      );
    }
  };

  // Custom Disposisi writing from Kepala Puskesmas
  const handleSaveDisposisi = (id: string, catatan: string, penerima: string) => {
    setSuratList(prev => 
      prev.map(s => s.id === id ? {
        ...s,
        disposisiCatatan: catatan,
        disposisiPenerima: penerima,
        status: 'Disposisi'
      } : s)
    );

    const docTarget = suratList.find(s => s.id === id);
    addNotification(
      'Disposisi Baru',
      `Ahmad Yadi, S.K.M. melimpahkan arahan untuk surat No: ${docTarget?.nomorSurat} menuju "${penerima}"`,
      'success',
      id
    );
  };

  // Notification counts
  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (!isLoggedIn) {
    return (
      <Login
        passwords={passwords}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setIsLoggedIn(true);
          localStorage.setItem('pkm_is_logged_in', 'true');
          // Dispatch a success notification
          const welcomeNotif: Notifikasi = {
            id: `notif-${Date.now()}`,
            title: 'Sesi Masuk Berhasil',
            message: `Selamat datang kembali, ${user.name}. Anda terautentikasi dengan hak akses ${user.role.toUpperCase() === 'ADMIN' ? 'Superuser' : user.role}.`,
            type: 'success',
            isRead: false,
            createdAt: new Date().toISOString()
          };
          setNotifications(prev => [welcomeNotif, ...prev]);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex text-slate-800">
      
      {/* 1. SIDEBAR NAVIGATION - Desktop */}
      <aside className="hidden lg:flex w-72 bg-slate-900 border-r border-slate-800 flex-col shrink-0 text-white select-none">
        {/* Ministry Letterhead emblem concept */}
        <div className="p-6 border-b border-slate-700 bg-slate-950/20">
          <div className="flex items-center gap-3">
            <PuskesmasLogo size={36} className="shrink-0 filter drop-shadow-sm" />
            <div>
              <h1 className="text-sm font-bold leading-tight tracking-tight text-white uppercase">Sipas Online</h1>
              <p className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">PUSKESMAS BOYAN TANJUNG</p>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'dashboard' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <LayoutDashboard size={18} />
            Dasbor Statistik
          </button>

          <button
            onClick={() => { setActiveTab('masuk'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'masuk' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <FileText size={18} />
            Surat Masuk
          </button>

          <button
            onClick={() => { setActiveTab('keluar'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'keluar' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Send size={18} />
            Surat Keluar
          </button>

          <button
            onClick={() => { setActiveTab('notifications'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'notifications' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <span className="flex items-center gap-3.5">
              <Bell size={18} />
              Notifikasi Digital
            </span>
            {unreadCount > 0 && (
              <span className="bg-rose-600 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveTab('cloud'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'cloud' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Key size={18} />
            Konsol Enkripsi Cloud
          </button>

          <button
            onClick={() => { setActiveTab('settings'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'settings' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Sliders size={18} />
            Pengaturan
          </button>
        </nav>

        {/* Bottom logged-in user display */}
        <div className="p-4 border-t border-slate-700 bg-slate-800/50 mt-auto text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center text-xs font-bold text-white shadow-xs">
              {currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase()}
            </div>
            <div className="truncate flex-1">
              <span className="text-xs font-semibold text-white block truncate leading-tight">{currentUser.name}</span>
              <span className="text-[10px] text-blue-400 font-mono block truncate uppercase">Akses: {currentUser.role === 'admin' ? 'Superuser' : currentUser.role}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE NAV SIDEBAR DRAWER PANEL */}
      <AnimatePresence>
        {isSidebarOpen && (
          <div className="fixed inset-0 bg-slate-905/70 backdrop-blur-xs z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)}>
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              onClick={(e) => e.stopPropagation()}
              className="w-72 h-full bg-slate-900 text-white p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-slate-800 mb-6">
                  <div className="flex items-center gap-2.5">
                    <PuskesmasLogo size={28} className="shrink-0" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-blue-400">PUSKESMAS BOYAN TANJUNG</h2>
                  </div>
                  <button onClick={() => setIsSidebarOpen(false)} className="p-1 font-bold text-slate-400 hover:text-white">
                    <X size={18} />
                  </button>
                </div>

                <nav className="space-y-1">
                  <button
                    onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold ${
                      activeTab === 'dashboard' ? 'bg-blue-700 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <LayoutDashboard size={16} />
                    Dasbor Statistik
                  </button>
                  <button
                    onClick={() => { setActiveTab('masuk'); setIsSidebarOpen(false); }}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold ${
                      activeTab === 'masuk' ? 'bg-blue-700 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <FileText size={16} />
                    Surat Masuk
                  </button>
                  <button
                    onClick={() => { setActiveTab('keluar'); setIsSidebarOpen(false); }}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold ${
                      activeTab === 'keluar' ? 'bg-blue-700 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Send size={16} />
                    Surat Keluar
                  </button>
                  <button
                    onClick={() => { setActiveTab('notifications'); setIsSidebarOpen(false); }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold ${
                      activeTab === 'notifications' ? 'bg-blue-700 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3.5">
                      <Bell size={16} />
                      Notifikasi
                    </span>
                    {unreadCount > 0 && (
                      <span className="bg-rose-600 text-white font-mono text-[9px] px-1.5 py-0.5 rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => { setActiveTab('cloud'); setIsSidebarOpen(false); }}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold ${
                      activeTab === 'cloud' ? 'bg-blue-700 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Key size={16} />
                    Konsol Enkripsi Cloud
                  </button>
                  <button
                    onClick={() => { setActiveTab('settings'); setIsSidebarOpen(false); }}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold ${
                      activeTab === 'settings' ? 'bg-blue-700 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Sliders size={16} />
                    Pengaturan
                  </button>
                </nav>
              </div>

              {/* Mobile User Profile details */}
              <div className="border-t border-slate-800 pt-4 text-xs space-y-2">
                <span className="text-[10px] text-slate-500 font-mono block">OPERATOR AKTIF</span>
                <span className="font-bold text-white block">{currentUser.name}</span>
                <span className="text-[10px] text-blue-400 uppercase font-semibold block">{currentUser.role}</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. CORE ACTION VIEW AREA */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* SYSTEM APP BAR HEADER */}
        <header className="h-16 px-6 sm:px-8 bg-white border-b border-slate-200 flex items-center justify-between select-none shrink-0 shadow-xs">
          
          {/* Brand toggle / Mobile Burger trigger */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-1.5 focus:bg-slate-100 rounded-lg text-slate-500"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-[10px] font-extrabold uppercase hidden md:inline-block">OFFICIAL</span>
              <h1 className="text-sm font-extrabold text-slate-800 sm:text-base tracking-tight font-sans">
                {activeTab === 'dashboard' && 'Dashboard Analisis'}
                {activeTab === 'masuk' && 'Manajemen Surat Masuk'}
                {activeTab === 'keluar' && 'Manajemen Surat Keluar'}
                {activeTab === 'notifications' && 'Notifikasi Sistem'}
                {activeTab === 'cloud' && 'Enkripsi & Server Cloud'}
                {activeTab === 'settings' && 'Pengaturan Sistem'}
              </h1>
            </div>
          </div>

          {/* Action Tools: New documents + Interactive Multiuser simulation controls */}
          <div className="flex items-center gap-3">
            
            {/* Quick Create buttons accessible for Admin and Staff roles */}
            {(currentUser.role === 'admin' || currentUser.role === 'staff') && (activeTab === 'masuk' || activeTab === 'keluar') && (
              <button
                onClick={() => handleOpenCreation(activeTab === 'masuk' ? 'masuk' : 'keluar')}
                className={`py-2 px-3 text-xs font-bold text-white rounded-xl shadow-xs active:scale-95 transition-all flex items-center gap-1.5 ${
                  activeTab === 'masuk' ? 'bg-blue-700 hover:bg-blue-800' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                <PlusCircle size={14} />
                <span className="hidden sm:inline">Unggah Arsip</span>
              </button>
            )}

            {/* Interactive User Switcher (Pre-selected session display - triggers logout for credentials verification) */}
            <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 shadow-3xs">
              <span className="text-[9px] font-bold text-slate-400 font-mono uppercase hidden md:inline px-1">AKSES AKTIF:</span>
              <select
                value={currentUser.id}
                onChange={() => {
                  handleLogout();
                }}
                className="bg-transparent border-none text-xs font-semibold focus:outline-none focus:ring-0 max-w-[125px] sm:max-w-none text-slate-700 cursor-pointer"
                title="Pilih opsi untuk beralih sesi dengan kata sandi"
              >
                <option value="usr-1">Administrasi (Sabnah)</option>
                <option value="usr-2">Kepala Puskesmas (Ahmad Yadi)</option>
                <option value="usr-3">Ajudan/Staff (Fitriani)</option>
              </select>
            </div>

            {/* Logout Shortcut button */}
            <button
              onClick={handleLogout}
              className="p-2 text-rose-600 hover:text-white hover:bg-rose-600 border border-rose-250 hover:border-transparent rounded-xl transition-all shadow-3xs active:scale-95 flex items-center justify-center"
              title="Keluar Sesi"
            >
              <LogOut size={14} />
            </button>
          </div>
        </header>

        {/* ACTIVE MODULE CONTAINER VIEWPORT */}
        <div className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.18 }}
              className="h-full"
            >
              {activeTab === 'dashboard' && (
                <Dashboard 
                  suratList={suratList} 
                  onNavigateToTab={(tab) => setActiveTab(tab)} 
                />
              )}

              {(activeTab === 'masuk' || activeTab === 'keluar') && (
                <DocumentList
                  type={activeTab}
                  suratList={suratList}
                  currentUser={currentUser}
                  onEdit={handleEditAction}
                  onDelete={handleDeleteAction}
                  onSaveDisposisi={handleSaveDisposisi}
                  encryptionKey={encryptionKey}
                />
              )}

              {activeTab === 'notifications' && (
                <NotificationCenter
                  notifications={notifications}
                  onMarkRead={handleMarkRead}
                  onClearAll={handleClearAllNotifications}
                  onAddSimulatedNotification={(title, msg, type) => addNotification(title, msg, type)}
                />
              )}

              {activeTab === 'cloud' && (
                <CloudConsole
                  suratList={suratList}
                  encryptionKey={encryptionKey}
                  onUpdateKey={(newK) => setEncryptionKey(newK)}
                  currentUser={currentUser}
                />
              )}

              {activeTab === 'settings' && (
                <Settings
                  currentUser={currentUser}
                  passwords={passwords}
                  onUpdatePasswords={(newPws) => setPasswords(newPws)}
                  encryptionKey={encryptionKey}
                  onUpdateKey={(newKey) => setEncryptionKey(newKey)}
                  puskesmasProfile={puskesmasProfile}
                  onUpdateProfile={(newProfile) => setPuskesmasProfile(newProfile)}
                  onResetApp={handleResetApp}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* 3. DYNAMIC ARSIVAL DOCUMENT FORM MODAL */}
      <DocumentFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveDocument}
        currentUser={currentUser}
        editingDocument={editingDocument}
        encryptionKey={encryptionKey}
      />

    </div>
  );
}
