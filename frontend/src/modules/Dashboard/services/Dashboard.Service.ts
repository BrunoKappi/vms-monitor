import axios from 'axios';
import type { CameraUI } from '../types/Dashboard.Types';
import { DASHBOARD_CONSTANTS } from '../constants/Dashboard.Constants';

const api = axios.create({
  baseURL: DASHBOARD_CONSTANTS.BACKEND_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export class DashboardService {
  public static async fetchStoredCameras(): Promise<CameraUI[]> {
    const response = await api.get('/cameras');
    return response.data.data;
  }

  public static async fetchConfig(): Promise<{ defaultUser: string; defaultPass: string }> {
    const response = await api.get('/cameras/config');
    return response.data.data;
  }

  public static async discoverCameras(): Promise<CameraUI[]> {
    const response = await api.post('/cameras/discover');
    return response.data.data;
  }

  public static async addCamera(payload: {
    ip: string;
    port: number;
    user: string;
    pass: string;
    name: string;
  }): Promise<CameraUI> {
    const response = await api.post('/cameras', payload);
    return response.data.data;
  }

  public static async updateCamera(
    id: string,
    payload: {
      name?: string;
      ip?: string;
      port?: number;
      user?: string;
      pass?: string;
    }
  ): Promise<CameraUI> {
    const response = await api.put(`/cameras/${id}`, payload);
    return response.data.data;
  }

  public static async reconnectCamera(
    id: string,
    payload?: {
      name?: string;
      ip?: string;
      port?: number;
      user?: string;
      pass?: string;
    }
  ): Promise<{ success: boolean; message: string; data: CameraUI }> {
    const response = await api.post(`/cameras/${id}/reconnect`, payload);
    return response.data;
  }

  public static async testConnection(payload: {
    ip: string;
    port?: number;
    user?: string;
    pass?: string;
    name?: string;
  }): Promise<{ success: boolean; message: string; data?: CameraUI }> {
    const response = await api.post('/cameras/test-connection', payload);
    return response.data;
  }

  public static async connectCamera(id: string): Promise<void> {
    await api.post(`/cameras/${id}/connect`);
  }

  public static async disconnectCamera(id: string): Promise<void> {
    await api.post(`/cameras/${id}/disconnect`);
  }

  public static async deleteCamera(id: string): Promise<void> {
    await api.delete(`/cameras/${id}`);
  }

  public static async reorderCameras(ids: string[]): Promise<CameraUI[]> {
    const response = await api.put('/cameras/reorder', { ids });
    return response.data.data;
  }

  public static async controlPtz(id: string, direction: string, speed?: number): Promise<any> {
    const response = await api.post(`/cameras/${id}/ptz`, { direction, speed });
    return response.data;
  }

  public static async shutdownSystem(): Promise<void> {
    await api.post('/system/shutdown');
  }

  public static async fetchSystemMetrics(): Promise<any> {
    const response = await api.get('/system/metrics');
    return response.data.data;
  }
}
