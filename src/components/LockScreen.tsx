import React, { useState } from 'react';
import { Lock, KeyRound, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { BrandingLogo } from './BrandingLogo';

interface LockScreenProps {
  onUnlock: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() === 'myg2026') {
      setError('');
      onUnlock();
    } else {
      setError('Contraseña incorrecta. Por favor intente de nuevo.');
    }
  };

  return (
    <div
      id="lock-screen-container"
      className="relative min-h-screen w-full flex items-center justify-center p-4 bg-slate-950 overflow-hidden font-sans select-none"
    >
      {/* Background Graphic matching the uploaded image */}
      <div className="absolute inset-0 z-0 opacity-25 pointer-events-none flex items-center justify-center overflow-hidden">
        <div className="transform scale-150 -rotate-6 filter blur-[0.5px]">
          <BrandingLogo size="hero" showText={false} />
        </div>
      </div>

      {/* Ambient gradient lighting */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-slate-700/20 rounded-full blur-3xl pointer-events-none" />

      {/* Main Material 3 Card Container */}
      <div
        id="login-card"
        className="relative z-10 w-full max-w-md bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/80"
      >
        {/* Header Branding */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="mb-3 transform hover:scale-105 transition-transform duration-300">
            <BrandingLogo size="lg" showText={false} />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide uppercase">
            Control de Mantenimiento <span className="text-red-500">MYG</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xs">
            Sistema Oficial de Gestión Vehicular, Flotas y Control de Servicios
          </p>
        </div>

        {/* Security Box */}
        <form onSubmit={handleSubmit} className="space-y-5" id="login-form">
          <div className="space-y-2">
            <label
              htmlFor="access-password-input"
              className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-red-400" />
                Contraseña de Acceso
              </span>
              <button
                type="button"
                onClick={() => setShowHint(!showHint)}
                className="text-[11px] text-red-400 hover:text-red-300 underline font-normal cursor-pointer"
              >
                {showHint ? 'Ocultar clave' : 'Ver clave de acceso'}
              </button>
            </label>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <KeyRound className="w-4 h-4" />
              </div>
              <input
                id="access-password-input"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Ingrese contraseña..."
                autoFocus
                className="w-full bg-slate-950/80 border border-slate-700/80 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 text-white rounded-xl pl-10 pr-4 py-3 text-sm placeholder-slate-500 transition-all outline-none"
              />
            </div>

            {showHint && (
              <div className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-lg text-xs text-slate-300 flex items-center justify-between">
                <span>Contraseña del sistema:</span>
                <button
                  type="button"
                  onClick={() => setPassword('myg2026')}
                  className="font-mono bg-red-950/80 text-red-300 px-2 py-0.5 rounded border border-red-800/50 hover:bg-red-900"
                >
                  myg2026 (Autocompletar)
                </button>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-950/40 border border-rose-900/50 p-2.5 rounded-lg animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <button
            id="btn-login-submit"
            type="submit"
            className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-red-900/40 flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] cursor-pointer"
          >
            <span>Ingresar al Sistema</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Security badge footer */}
        <div className="mt-8 pt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Acceso Seguro Local & Offline
          </span>
          <span>Versión 2026.1</span>
        </div>
      </div>
    </div>
  );
};
