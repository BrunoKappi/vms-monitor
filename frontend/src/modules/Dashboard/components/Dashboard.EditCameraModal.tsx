import React, { useState, useEffect } from 'react';
import { X, Save, RefreshCw, AlertCircle, CheckCircle, Eye, EyeOff, Video, Globe } from 'lucide-react';
import type { CameraUI } from '../types/Dashboard.Types';

interface EditCameraModalProps {
  isOpen: boolean;
  camera: CameraUI | null;
  onClose: () => void;
  onUpdate: (id: string, payload: {
    name: string;
    ip: string;
    port: number;
    user: string;
    pass: string;
  }) => Promise<any>;
  onReconnect: (id: string, payload: {
    name: string;
    ip: string;
    port: number;
    user: string;
    pass: string;
  }) => Promise<{ success: boolean; message: string; data: CameraUI }>;
}

export const EditCameraModal: React.FC<EditCameraModalProps> = ({
  isOpen,
  camera,
  onClose,
  onUpdate,
  onReconnect,
}) => {
  const [name, setName] = useState('');
  const [ip, setIp] = useState('');
  const [port, setPort] = useState(80);
  const [user, setUser] = useState('admin');
  const [pass, setPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<'online' | 'offline'>('offline');

  const [isSaving, setIsSaving] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Sync state whenever camera changes or modal opens
  useEffect(() => {
    if (camera && isOpen) {
      setName(camera.name || '');
      setIp(camera.ip || '');
      setPort(camera.port || 80);
      setUser(camera.user || 'admin');
      setPass(camera.pass || '');
      setCurrentStatus(camera.status);
      setFeedback(null);
      setShowPass(false);
    }
  }, [camera, isOpen]);

  if (!isOpen || !camera) return null;

  const handleReconnect = async () => {
    if (!ip.trim()) {
      setFeedback({ type: 'error', message: 'O endereço IP é obrigatório para reconexão.' });
      return;
    }

    setFeedback(null);
    setIsReconnecting(true);

    try {
      const result = await onReconnect(camera.id, {
        name: name.trim() || camera.name,
        ip: ip.trim(),
        port: Number(port) || 80,
        user: user.trim() || 'admin',
        pass: pass.trim(),
      });

      if (result.success) {
        setCurrentStatus('online');
        setFeedback({
          type: 'success',
          message: result.message || 'Câmera reconectada com sucesso! Dispositivo online.',
        });
      } else {
        setCurrentStatus('offline');
        setFeedback({
          type: 'error',
          message: result.message || 'Falha ao reconectar. Verifique IP, porta ONVIF e senha.',
        });
      }
    } catch (err: any) {
      setCurrentStatus('offline');
      setFeedback({
        type: 'error',
        message: err?.message || 'Erro durante a tentativa de reconexão manual.',
      });
    } finally {
      setIsReconnecting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ip.trim() || !name.trim()) {
      setFeedback({ type: 'error', message: 'Nome da câmera e endereço IP são obrigatórios.' });
      return;
    }

    setFeedback(null);
    setIsSaving(true);

    try {
      await onUpdate(camera.id, {
        name: name.trim(),
        ip: ip.trim(),
        port: Number(port) || 80,
        user: user.trim() || 'admin',
        pass: pass.trim(),
      });
      onClose();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Falha ao salvar alterações da câmera.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-[4px] p-4 animate-fadeIn">
      <div className="glass rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-white/10 animate-scaleUp bg-cardBg/95">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-accentViolet/15 text-accentViolet border border-accentViolet/25">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white/95 leading-tight">
                Editar Câmera
              </h3>
              <p className="text-xs text-mutedText font-mono mt-0.5">
                ID: {camera.id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-mutedText hover:text-white hover:bg-white/5 transition-colors"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSave} className="p-6 space-y-4">
          
          {/* Status & Device Meta Banner */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/5 text-xs">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-mutedText" />
              <span className="text-mutedText">Fabricante:</span>
              <span className="font-semibold text-white/90">{camera.manufacturer || 'Genérico'}</span>
              <span className="text-mutedText/40">•</span>
              <span className="text-mutedText">{camera.model || 'ONVIF IPC'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  currentStatus === 'online' ? 'bg-accentEmerald animate-pulse' : 'bg-red-400'
                }`}
              />
              <span
                className={`font-bold font-mono text-[11px] uppercase ${
                  currentStatus === 'online' ? 'text-accentEmerald' : 'text-red-400'
                }`}
              >
                {currentStatus === 'online' ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>

          {/* Inline Feedback Banner */}
          {feedback && (
            <div
              className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs leading-relaxed animate-fadeIn ${
                feedback.type === 'success'
                  ? 'bg-accentEmerald/10 border-accentEmerald/30 text-emerald-300'
                  : 'bg-red-500/10 border-red-500/30 text-red-300'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle className="w-4 h-4 shrink-0 text-accentEmerald mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
              )}
              <span className="flex-1">{feedback.message}</span>
            </div>
          )}

          {/* Camera Name */}
          <div>
            <label className="block text-xs font-semibold text-mutedText uppercase tracking-wider mb-1.5">
              Nome da Câmera
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-white/95 text-sm focus:outline-none focus:border-accentViolet/50 transition-colors"
              placeholder="Ex: Câmera Portaria"
            />
          </div>

          {/* IP and ONVIF Port */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-mutedText uppercase tracking-wider mb-1.5">
                Endereço IP
              </label>
              <input
                type="text"
                value={ip}
                onChange={(e) => setIp(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-white/95 text-sm font-mono focus:outline-none focus:border-accentViolet/50 transition-colors"
                placeholder="192.168.1.20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-mutedText uppercase tracking-wider mb-1.5">
                Porta ONVIF
              </label>
              <input
                type="number"
                value={port}
                onChange={(e) => setPort(Number(e.target.value))}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-white/95 text-sm font-mono focus:outline-none focus:border-accentViolet/50 transition-colors"
                placeholder="80"
              />
            </div>
          </div>

          {/* Username & Password */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-mutedText uppercase tracking-wider mb-1.5">
                Usuário ONVIF
              </label>
              <input
                type="text"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-white/95 text-sm focus:outline-none focus:border-accentViolet/50 transition-colors"
                placeholder="admin"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-mutedText uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>Senha da Câmera</span>
                <span className="text-[10px] text-mutedText/70 normal-case">Configurada por câmera</span>
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 pr-10 text-white/95 text-sm focus:outline-none focus:border-accentViolet/50 transition-colors font-mono"
                  placeholder="Senha da câmera"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-mutedText hover:text-white transition-colors p-0.5"
                  tabIndex={-1}
                  title={showPass ? 'Ocultar Senha' : 'Ver Senha'}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* RTSP stream preview informative line */}
          {camera.rtspUrl && (
            <div className="text-[11px] text-mutedText/70 font-mono bg-black/30 p-2 rounded-lg truncate border border-white/5">
              <span className="text-mutedText uppercase font-semibold mr-1">RTSP:</span>
              {camera.rtspUrl}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-4 border-t border-white/10">
            {/* Manual Reconnect Button */}
            <button
              type="button"
              disabled={isReconnecting || isSaving}
              onClick={handleReconnect}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/15 hover:border-accentViolet/50 text-white font-semibold text-xs rounded-xl transition-all disabled:opacity-40"
              title="Testar parâmetros e reconectar ao dispositivo ONVIF"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-accentViolet ${isReconnecting ? 'animate-spin' : ''}`} />
              <span>{isReconnecting ? 'Reconectando...' : 'Tentar Reconexão Manual'}</span>
            </button>

            <div className="flex-1 flex gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving || isReconnecting}
                className="flex-1 px-4 py-2.5 border border-white/10 hover:bg-white/5 text-mutedText hover:text-white font-semibold text-xs rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSaving || isReconnecting}
                className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-accentViolet hover:bg-accentViolet/90 disabled:opacity-40 text-white font-semibold text-xs rounded-xl shadow-glowViolet transition-all"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Salvando...' : 'Salvar Alterações'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
