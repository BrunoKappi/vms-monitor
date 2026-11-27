import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store';
import type { CameraUI } from '../types/Dashboard.Types';
import {
  fetchConfig,
  fetchStoredCameras,
  discoverCameras,
  addCamera,
  updateCamera,
  reconnectCamera,
  connectCamera,
  disconnectCamera,
  deleteCamera,
  reorderCameras,
  setSearchQuery,
  setGridLayout,
  startStream,
  stopStream,
  setTab,
  updateCamerasLocal,
  toggleEcoMode,
  selectFilteredCameras
} from '../store/Dashboard.Slice';

export const useDashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  
  const { cameras, activeStreams, isDiscovering, searchQuery, gridLayout, error, activeTab, ecoMode, defaultConfig } = useSelector(
    (state: RootState) => state.dashboard
  );

  const filteredCameras = useSelector((state: RootState) => selectFilteredCameras(state));

  // Automatically load saved cameras and default config on startup
  useEffect(() => {
    dispatch(fetchStoredCameras());
    dispatch(fetchConfig());
  }, [dispatch]);

  const handleDiscover = () => {
    dispatch(discoverCameras());
  };

  const handleAddCamera = (payload: {
    ip: string;
    port: number;
    user: string;
    pass: string;
    name: string;
  }) => {
    return dispatch(addCamera(payload)).unwrap();
  };

  const handleUpdateCamera = (id: string, payload: {
    name?: string;
    ip?: string;
    port?: number;
    user?: string;
    pass?: string;
  }) => {
    return dispatch(updateCamera({ id, payload })).unwrap();
  };

  const handleReconnectCamera = (id: string, payload?: {
    name?: string;
    ip?: string;
    port?: number;
    user?: string;
    pass?: string;
  }) => {
    return dispatch(reconnectCamera({ id, payload })).unwrap();
  };

  const handleDeleteCamera = (id: string) => {
    dispatch(deleteCamera(id));
  };

  const handleSearch = (query: string) => {
    dispatch(setSearchQuery(query));
  };

  const handleSetGridLayout = (layout: 'grid_2x2' | 'grid_3x3' | 'grid_4x4' | 'destaque_3x3' | 'destaque_4x4') => {
    dispatch(setGridLayout(layout));
  };

  const handleStartStream = (cameraId: string) => {
    dispatch(startStream(cameraId));
    dispatch(connectCamera(cameraId));
  };

  const handleStopStream = (cameraId: string) => {
    dispatch(stopStream(cameraId));
    dispatch(disconnectCamera(cameraId));
  };

  const handleSetTab = (tab: 'live' | 'manage' | 'resources') => {
    dispatch(setTab(tab));
  };

  const handleToggleEcoMode = () => {
    dispatch(toggleEcoMode());
  };

  const handleReorderCameras = (reorderedCameras: CameraUI[]) => {
    // 1. Immediately update local state for ultra-snappy responsiveness
    dispatch(updateCamerasLocal(reorderedCameras));
    
    // 2. Persist the layout-specific camera sequence in localStorage!
    const ids = reorderedCameras.map(c => c.id);
    localStorage.setItem(`vms_order_${gridLayout}`, JSON.stringify(ids));
    
    // 3. Persist the new sequence in the backend database
    dispatch(reorderCameras(ids));
  };

  return {
    cameras,
    filteredCameras,
    activeStreams,
    isDiscovering,
    searchQuery,
    gridLayout,
    error,
    activeTab,
    ecoMode,
    defaultConfig,
    handleDiscover,
    handleAddCamera,
    handleUpdateCamera,
    handleReconnectCamera,
    handleDeleteCamera,
    handleSearch,
    handleSetGridLayout,
    handleStartStream,
    handleStopStream,
    handleSetTab,
    handleToggleEcoMode,
    handleReorderCameras
  };
};
