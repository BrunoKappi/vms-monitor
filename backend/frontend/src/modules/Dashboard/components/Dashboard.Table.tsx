import React from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Trash2, Video, Globe, Power, Edit3, Plus, Radio, Info } from 'lucide-react';
import type { CameraUI } from '../types/Dashboard.Types';

interface TableProps {
  cameras: CameraUI[];
  activeStreams: string[];
  onStartStream: (id: string) => void;
  onStopStream: (id: string) => void;
  onDeleteCamera: (id: string) => void;
  onEditCamera: (camera: CameraUI) => void;
  onOpenAddModal?: () => void;
  onDiscover?: () => void;
  isDiscovering?: boolean;
}

export const Table: React.FC<TableProps> = ({
  cameras,
  activeStreams,
  onStartStream,
  onStopStream,
  onDeleteCamera,
  onEditCamera,
  onOpenAddModal,
  onDiscover,
  isDiscovering = false,
}) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Management Toolbar */}
      <div className="glass rounded-2xl p-4 px-6 border border-white/5 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-cardBg/90">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-white/95">
              Gerenciamento de Câmeras
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-accentViolet/15 text-accentViolet border border-accentViolet/25">
              {cameras.length} {cameras.length === 1 ? 'dispositivo' : 'dispositivos'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-mutedText mt-1">
            <Info className="w-3.5 h-3.5 text-accentViolet/80 shrink-0" />
            <span>Dê um <strong className="text-white/80">duplo clique</strong> em qualquer linha para editar nome, IP, porta, reconectar e senha.</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          {onDiscover && (
            <button
              onClick={onDiscover}
              disabled={isDiscovering}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                isDiscovering
                  ? 'bg-accentViolet/20 border-accentViolet/40 text-accentViolet animate-pulse'
                  : 'bg-white/5 border-white/10 hover:border-accentViolet/40 hover:bg-accentViolet/10 text-white/90'
              }`}
              title="Escanear e descobrir câmeras na rede local"
            >
              <Radio className={`w-3.5 h-3.5 ${isDiscovering ? 'animate-pulse' : ''}`} />
              <span>{isDiscovering ? 'Descobrindo...' : 'Descobrir na Rede'}</span>
            </button>
          )}

          {onOpenAddModal && (
            <button
              onClick={onOpenAddModal}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 bg-accentViolet hover:bg-accentViolet/90 text-white rounded-xl text-xs font-bold shadow-glowViolet transition-all cursor-pointer"
              title="Cadastrar uma câmera manualmente informando IP, porta e credenciais"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar Câmera</span>
            </button>
          )}
        </div>
      </div>

      {/* Cameras Table Card */}
      <div className="glass rounded-2xl overflow-hidden border border-white/5 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02] text-xs font-semibold text-mutedText uppercase tracking-wider">
                <th className="px-6 py-4">{t('dashboard.camera.info.model')} / Nome</th>
                <th className="px-6 py-4">{t('dashboard.camera.info.ip')}</th>
                <th className="px-6 py-4">{t('dashboard.camera.info.port')}</th>
                <th className="px-6 py-4">{t('dashboard.camera.info.manufacturer')}</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {cameras.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-mutedText">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Video className="w-8 h-8 text-white/20" />
                      <p className="text-sm font-semibold text-white/70">Nenhuma câmera cadastrada ou encontrada</p>
                      <p className="text-xs text-mutedText max-w-sm">
                        Use o botão "Adicionar Câmera" acima para cadastrar manualmente ou clique em "Descobrir na Rede".
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                cameras.map((camera) => {
                  const isActive = activeStreams.includes(camera.id);
                  return (
                    <tr
                      key={camera.id}
                      onDoubleClick={() => onEditCamera(camera)}
                      className="hover:bg-white/[0.03] transition-colors group cursor-pointer select-none"
                      title="Duplo clique para editar esta câmera (Nome, IP, Porta, Senha e Reconexão)"
                    >
                      {/* Name & Model */}
                      <td className="px-6 py-4 flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-accentViolet/10 text-accentViolet border border-accentViolet/15 group-hover:bg-accentViolet/20 transition-colors">
                          <Video className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-white/95 group-hover:text-accentViolet transition-colors flex items-center gap-2">
                            <span>{camera.name}</span>
                            <span className="opacity-0 group-hover:opacity-100 text-[10px] bg-accentViolet/20 text-accentViolet px-1.5 py-0.5 rounded transition-opacity font-mono">
                              Duplo clique para editar
                            </span>
                          </div>
                          <div className="text-[10px] text-mutedText uppercase font-mono mt-0.5">
                            {camera.model || 'Generic IP Camera'}
                          </div>
                        </div>
                      </td>

                      {/* IP Address */}
                      <td className="px-6 py-4 font-mono text-white/80">{camera.ip}</td>

                      {/* Port */}
                      <td className="px-6 py-4 font-mono text-white/80">{camera.port}</td>

                      {/* Manufacturer */}
                      <td className="px-6 py-4 text-white/80">
                        <div className="flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-mutedText" />
                          <span>{camera.manufacturer || 'Generic'}</span>
                        </div>
                      </td>

                      {/* Status Badges */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            camera.status === 'online'
                              ? 'bg-accentEmerald/10 text-accentEmerald border border-accentEmerald/15'
                              : 'bg-red-500/10 text-red-400 border border-red-500/15'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              camera.status === 'online' ? 'bg-accentEmerald' : 'bg-red-400'
                            }`}
                          />
                          {camera.status === 'online' ? t('dashboard.camera.status.online') : t('dashboard.camera.status.offline')}
                        </span>
                      </td>

                      {/* Action Controls */}
                      <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end items-center gap-2">
                          {/* Edit Button */}
                          <button
                            onClick={() => onEditCamera(camera)}
                            className="p-1.5 bg-white/5 hover:bg-accentViolet/20 text-mutedText hover:text-accentViolet border border-white/10 hover:border-accentViolet/30 rounded-lg transition-all"
                            title="Editar câmera e senha"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {/* Stream Start/Stop */}
                          {isActive ? (
                            <button
                              onClick={() => onStopStream(camera.id)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/20 rounded-lg text-xs font-semibold transition-colors"
                            >
                              <Power className="w-3.5 h-3.5" />
                              {t('dashboard.camera.actions.stop')}
                            </button>
                          ) : (
                            <button
                              disabled={camera.status !== 'online'}
                              onClick={() => onStartStream(camera.id)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-accentViolet/10 hover:bg-accentViolet/20 disabled:opacity-30 disabled:cursor-not-allowed text-accentViolet border border-accentViolet/20 rounded-lg text-xs font-semibold transition-colors"
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                              {t('dashboard.camera.actions.stream')}
                            </button>
                          )}

                          {/* Delete Button */}
                          {camera.isCustom && (
                            <button
                              onClick={() => onDeleteCamera(camera.id)}
                              className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400/80 hover:text-red-400 border border-red-500/10 hover:border-red-500/25 rounded-lg transition-all"
                              title={t('dashboard.camera.actions.delete')}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
