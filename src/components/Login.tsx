/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, User as UserIcon, Shield, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { User } from '../types';
import { MOCK_USERS } from '../data';
import PuskesmasLogo from './PuskesmasLogo';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
  passwords: Record<string, string>;
}

export default function Login({ onLoginSuccess, passwords }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate small networks delay for high fidelity feel
    setTimeout(() => {
      const trimmedUser = username.trim().toLowerCase();
      const matchedUser = MOCK_USERS.find(u => u.username === trimmedUser);

      if (matchedUser) {
        const correctPassword = passwords[trimmedUser];
        if (password === correctPassword) {
          onLoginSuccess(matchedUser);
        } else {
          setError('Sandi rahasia yang Anda masukkan salah.');
          setIsLoading(false);
        }
      } else {
        setError('Nama pengguna (username) tidak terdaftar.');
        setIsLoading(false);
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-60"></div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-6 sm:p-8 relative z-10"
      >
        {/* Header Branding */}
        <div className="text-center space-y-3 mb-8">
          <div className="mx-auto flex justify-center">
            <PuskesmasLogo size={56} className="filter drop-shadow-md" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center justify-center gap-1.5">
              SIPAS <span className="bg-blue-50 text-blue-700 text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded">ONLINE</span>
            </h1>
            <p className="text-sm font-bold text-blue-800 mt-1 uppercase tracking-wide">PUSKESMAS BOYAN TANJUNG</p>
            <p className="text-[10px] text-slate-400 mt-1 font-medium leading-normal max-w-sm mx-auto">
              Jalan Puskesmas No. 1, Desa Boyan Tanjung, Kec. Boyan Tanjung. Kode Pos 78758
            </p>
          </div>
        </div>

        {/* Action Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs flex items-start gap-2"
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Username */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 block uppercase tracking-wider">
              Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <UserIcon size={16} />
              </span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username (cth: admin)"
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-600 block uppercase tracking-wider">
                Kata Sandi (Password)
              </label>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full pl-9 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold shadow-md hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Memverifikasi data...
              </>
            ) : (
              <>
                <Shield size={14} />
                Masuk ke Dasbor
              </>
            )}
          </button>
        </form>

        {/* Credentials Info Panel (Enterprise Guidance) */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <span className="text-[10px] font-bold text-slate-400 font-mono block uppercase tracking-wider mb-3 text-center">
            Petunjuk Akses Sistem (Demo)
          </span>
          <div className="grid grid-cols-1 gap-2.5">
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] flex justify-between items-center">
              <div>
                <span className="font-bold text-slate-800 block text-xs">Administrasi (Sabnah)</span>
                <span className="text-slate-400 font-mono text-[10px]">Akses: Superuser (Edit & Delete)</span>
              </div>
              <div className="text-right font-mono text-[10px] bg-white border border-slate-200 px-2 py-1 rounded">
                <span className="text-blue-600 font-bold block">U: admin</span>
                <span className="text-slate-500 block">P: admin123</span>
              </div>
            </div>

            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] flex justify-between items-center">
              <div>
                <span className="font-bold text-slate-800 block text-xs">Kepala Unit (Ahmad Yadi)</span>
                <span className="text-slate-400 font-mono text-[10px]">Akses: Catat Disposisi</span>
              </div>
              <div className="text-right font-mono text-[10px] bg-white border border-slate-200 px-2 py-1 rounded w-fit">
                <span className="text-slate-700 font-bold block">U: kepala</span>
                <span className="text-slate-500 block">P: kepala123</span>
              </div>
            </div>

            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] flex justify-between items-center">
              <div>
                <span className="font-bold text-slate-800 block text-xs">Ajudan/Staff (Fitriani)</span>
                <span className="text-slate-400 font-mono text-[10px]">Akses: Unggah & Edit</span>
              </div>
              <div className="text-right font-mono text-[10px] bg-white border border-slate-200 px-2 py-1 rounded">
                <span className="text-slate-700 font-bold block">U: staff</span>
                <span className="text-slate-500 block">P: staff123</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
