import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { DashboardState, CameraUI } from '../types/Dashboard.Types';
import { DashboardService } from '../services/Dashboard.Service';

const applyLayoutOrdering = (cameras: CameraUI[], layout: string): CameraUI[] => {
  const savedOrderJson = localStorage.getItem(`vms_order_${layout}`);
  if (!savedOrderJson) return cameras;
  try {
    const savedIds: string[] = JSON.parse(savedOrderJson);
    return [...cameras].sort((a, b) => {
      const idxA = savedIds.indexOf(a.id);
      const idxB = savedIds.indexOf(b.id);
      if (idxA === -1 && idxB === -1) return 0;
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
  } catch (e) {
    console.error('Error parsing layout ordering:', e);
    return cameras;
  }
};

const initialState: DashboardState = {
  cameras: [],
  activeStreams: [],
  isDiscovering: false,
  searchQuery: '',
  gridLayout: (localStorage.getItem('vms_grid_layout') as any) || 'destaque_4x4',
  error: null,
  activeTab: 'live',
  ecoMode: localStorage.getItem('vms_eco_mode') === 'true',
  defaultConfig: null,
};

// Async Thunks
export const fetchConfig = createAsyncThunk(
  'dashboard/fetchConfig',
  async (_, { rejectWithValue }) => {
    try {
      return await DashboardService.fetchConfig();
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch default config.');
    }
  }
);

export const fetchStoredCameras = createAsyncThunk(
  'dashboard/fetchStoredCameras',
  async (_, { rejectWithValue }) => {
    try {
      return await DashboardService.fetchStoredCameras();
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch cameras.');
    }
  }
);

export const discoverCameras = createAsyncThunk(
  'dashboard/discoverCameras',
  async (_, { rejectWithValue }) => {
    try {
      return await DashboardService.discoverCameras();
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Network discovery failed.');
    }
  }
);

export const addCamera = createAsyncThunk(
  'dashboard/addCamera',
  async (
    payload: { ip: string; port: number; user: string; pass: string; name: string },
    { rejectWithValue }
  ) => {
    try {
      return await DashboardService.addCamera(payload);
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to add camera.');
    }
  }
);

export const connectCamera = createAsyncThunk(
  'dashboard/connectCamera',
  async (id: string, { rejectWithValue }) => {
    try {
      await DashboardService.connectCamera(id);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to connect camera.');
    }
  }
);

export const disconnectCamera = createAsyncThunk(
  'dashboard/disconnectCamera',
  async (id: string, { rejectWithValue }) => {
    try {
      await DashboardService.disconnectCamera(id);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to disconnect camera.');
    }
  }
);

export const deleteCamera = createAsyncThunk(
  'dashboard/deleteCamera',
  async (id: string, { rejectWithValue }) => {
    try {
      await DashboardService.deleteCamera(id);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete camera.');
    }
  }
);

export const reorderCameras = createAsyncThunk(
  'dashboard/reorderCameras',
  async (ids: string[], { rejectWithValue }) => {
    try {
      return await DashboardService.reorderCameras(ids);
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to save camera order.');
    }
  }
);

export const updateCamera = createAsyncThunk(
  'dashboard/updateCamera',
  async (
    { id, payload }: { id: string; payload: { name?: string; ip?: string; port?: number; user?: string; pass?: string } },
    { rejectWithValue }
  ) => {
    try {
      return await DashboardService.updateCamera(id, payload);
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update camera.');
    }
  }
);

export const reconnectCamera = createAsyncThunk(
  'dashboard/reconnectCamera',
  async (
    { id, payload }: { id: string; payload?: { name?: string; ip?: string; port?: number; user?: string; pass?: string } },
    { rejectWithValue }
  ) => {
    try {
      const res = await DashboardService.reconnectCamera(id, payload);
      return res;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to reconnect camera.');
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setGridLayout: (state, action: PayloadAction<'grid_2x2' | 'grid_3x3' | 'grid_4x4' | 'destaque_3x3' | 'destaque_4x4'>) => {
      state.gridLayout = action.payload;
      localStorage.setItem('vms_grid_layout', action.payload);
      state.cameras = applyLayoutOrdering(state.cameras, action.payload);
    },
    startStream: (state, action: PayloadAction<string>) => {
      if (!state.activeStreams.includes(action.payload)) {
        state.activeStreams.push(action.payload);
      }
      const cam = state.cameras.find(c => c.id === action.payload);
      if (cam) cam.enabled = true;
      localStorage.setItem('vms_active_streams', JSON.stringify(state.activeStreams));
    },
    stopStream: (state, action: PayloadAction<string>) => {
      state.activeStreams = state.activeStreams.filter(id => id !== action.payload);
      const cam = state.cameras.find(c => c.id === action.payload);
      if (cam) cam.enabled = false;
      localStorage.setItem('vms_active_streams', JSON.stringify(state.activeStreams));
    },
    setTab: (state, action: PayloadAction<'live' | 'manage' | 'resources'>) => {
      state.activeTab = action.payload;
    },
    updateCamerasLocal: (state, action: PayloadAction<CameraUI[]>) => {
      state.cameras = action.payload;
    },
    toggleEcoMode: (state) => {
      const newValue = !state.ecoMode;
      state.ecoMode = newValue;
      localStorage.setItem('vms_eco_mode', String(newValue));
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch stored cameras
      .addCase(fetchStoredCameras.fulfilled, (state, action: PayloadAction<CameraUI[]>) => {
        const ordered = applyLayoutOrdering(action.payload, state.gridLayout);
        state.cameras = ordered;
        // Restore active streams: only start online cameras that were NOT explicitly disconnected (enabled !== false)
        const savedActiveJson = localStorage.getItem('vms_active_streams');
        let activeList: string[] = [];
        if (savedActiveJson) {
          try {
            const parsed: string[] = JSON.parse(savedActiveJson);
            activeList = ordered
              .filter(c => c.status === 'online' && c.enabled !== false && parsed.includes(c.id))
              .map(c => c.id);
          } catch (e) {
            activeList = ordered
              .filter(c => c.status === 'online' && c.enabled !== false)
              .map(c => c.id);
          }
        } else {
          activeList = ordered
            .filter(c => c.status === 'online' && c.enabled !== false)
            .map(c => c.id);
        }
        state.activeStreams = activeList;
        localStorage.setItem('vms_active_streams', JSON.stringify(activeList));
        state.error = null;
      })
      .addCase(fetchStoredCameras.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Discover cameras
      .addCase(discoverCameras.pending, (state) => {
        state.isDiscovering = true;
        state.error = null;
      })
      .addCase(discoverCameras.fulfilled, (state, action: PayloadAction<CameraUI[]>) => {
        state.isDiscovering = false;
        const ordered = applyLayoutOrdering(action.payload, state.gridLayout);
        state.cameras = ordered;
        // Keep active streams consistent with enabled states
        const savedActiveJson = localStorage.getItem('vms_active_streams');
        let activeList: string[] = [];
        if (savedActiveJson) {
          try {
            const parsed: string[] = JSON.parse(savedActiveJson);
            activeList = ordered
              .filter(c => c.status === 'online' && c.enabled !== false && parsed.includes(c.id))
              .map(c => c.id);
          } catch (e) {
            activeList = ordered
              .filter(c => c.status === 'online' && c.enabled !== false)
              .map(c => c.id);
          }
        } else {
          activeList = ordered
            .filter(c => c.status === 'online' && c.enabled !== false)
            .map(c => c.id);
        }
        state.activeStreams = activeList;
        localStorage.setItem('vms_active_streams', JSON.stringify(activeList));
      })
      .addCase(discoverCameras.rejected, (state, action) => {
        state.isDiscovering = false;
        state.error = action.payload as string;
      })
      // Add camera
      .addCase(addCamera.fulfilled, (state, action: PayloadAction<CameraUI>) => {
        const index = state.cameras.findIndex(c => c.ip === action.payload.ip);
        if (index >= 0) {
          state.cameras[index] = action.payload;
        } else {
          state.cameras.push(action.payload);
        }
        // Preserve VMS camera ordering after adding a new camera
        state.cameras = applyLayoutOrdering(state.cameras, state.gridLayout);
        // Auto start stream for newly added online camera!
        if (action.payload.status === 'online' && action.payload.enabled !== false && !state.activeStreams.includes(action.payload.id)) {
          state.activeStreams.push(action.payload.id);
          localStorage.setItem('vms_active_streams', JSON.stringify(state.activeStreams));
        }
        state.error = null;
      })
      .addCase(addCamera.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Delete camera
      .addCase(deleteCamera.fulfilled, (state, action: PayloadAction<string>) => {
        state.cameras = state.cameras.filter(c => c.id !== action.payload);
        state.activeStreams = state.activeStreams.filter(id => id !== action.payload);
        localStorage.setItem('vms_active_streams', JSON.stringify(state.activeStreams));
        state.error = null;
      })
      .addCase(deleteCamera.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Connect camera
      .addCase(connectCamera.fulfilled, (state, action: PayloadAction<string>) => {
        if (!state.activeStreams.includes(action.payload)) {
          state.activeStreams.push(action.payload);
        }
        const cam = state.cameras.find(c => c.id === action.payload);
        if (cam) cam.enabled = true;
        localStorage.setItem('vms_active_streams', JSON.stringify(state.activeStreams));
      })
      // Disconnect camera
      .addCase(disconnectCamera.fulfilled, (state, action: PayloadAction<string>) => {
        state.activeStreams = state.activeStreams.filter(id => id !== action.payload);
        const cam = state.cameras.find(c => c.id === action.payload);
        if (cam) cam.enabled = false;
        localStorage.setItem('vms_active_streams', JSON.stringify(state.activeStreams));
      })
      // Reorder cameras
      .addCase(reorderCameras.fulfilled, (state, action: PayloadAction<CameraUI[]>) => {
        state.cameras = action.payload;
        state.error = null;
      })
      .addCase(reorderCameras.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Fetch default config
      .addCase(fetchConfig.fulfilled, (state, action) => {
        state.defaultConfig = action.payload;
      })
      // Update camera
      .addCase(updateCamera.fulfilled, (state, action: PayloadAction<CameraUI>) => {
        const index = state.cameras.findIndex(c => c.id === action.payload.id || c.ip === action.payload.ip);
        if (index >= 0) {
          state.cameras[index] = action.payload;
        } else {
          state.cameras.push(action.payload);
        }
        state.cameras = applyLayoutOrdering(state.cameras, state.gridLayout);
        state.error = null;
      })
      .addCase(updateCamera.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Reconnect camera
      .addCase(reconnectCamera.fulfilled, (state, action: PayloadAction<{ success: boolean; message: string; data: CameraUI }>) => {
        const camera = action.payload.data;
        if (!camera) return;
        const index = state.cameras.findIndex(c => c.id === camera.id || c.ip === camera.ip);
        if (index >= 0) {
          state.cameras[index] = camera;
        } else {
          state.cameras.push(camera);
        }
        state.cameras = applyLayoutOrdering(state.cameras, state.gridLayout);
        if (camera.status === 'online' && !state.activeStreams.includes(camera.id)) {
          state.activeStreams.push(camera.id);
        }
        state.error = null;
      })
      .addCase(reconnectCamera.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { setSearchQuery, setGridLayout, startStream, stopStream, setTab, updateCamerasLocal, toggleEcoMode } = dashboardSlice.actions;
export const dashboardReducer = dashboardSlice.reducer;
export const selectDashboard = (state: { dashboard: DashboardState }) => state.dashboard;
export const selectFilteredCameras = (state: { dashboard: DashboardState }) => {
  const { cameras, searchQuery } = state.dashboard;
  const q = searchQuery.toLowerCase().trim();
  if (!q) return cameras;
  return cameras.filter(
    c =>
      c.name.toLowerCase().includes(q) ||
      c.ip.includes(q) ||
      (c.manufacturer && c.manufacturer.toLowerCase().includes(q)) ||
      (c.model && c.model.toLowerCase().includes(q))
  );
};
