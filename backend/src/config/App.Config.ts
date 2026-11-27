import dotenv from 'dotenv';
import path from 'path';

// Load env variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

export interface AppConfig {
  port: number;
  wsStreamPort: number;
  frontendPort: number;
  cameraDefaultUser: string;
  cameraDefaultPass: string;
  cameraDefaultIps: string[];
  dbFilePath: string;
  streamResolution: string;
  streamFps: string;
  streamBitrate: string;
  streamQuality: string;
  ecoResolution: string;
  ecoBitrate: string;
}

export const CONFIG: AppConfig = {
  port: parseInt(process.env.PORT || '42200', 10),
  wsStreamPort: parseInt(process.env.WS_STREAM_PORT || '42300', 10),
  frontendPort: parseInt(process.env.FRONTEND_PORT || '42100', 10),
  cameraDefaultUser: process.env.CAMERA_DEFAULT_USER || 'admin',
  cameraDefaultPass: process.env.CAMERA_DEFAULT_PASS || '',
  cameraDefaultIps: (process.env.CAMERA_DEFAULT_IPS || '')
    .split(',')
    .map(ip => ip.trim())
    .filter(Boolean),
  dbFilePath: path.join(__dirname, '../../data/cameras.json'),
  streamResolution: process.env.STREAM_RESOLUTION || '1280x720',
  streamFps: process.env.STREAM_FPS || '25',
  streamBitrate: process.env.STREAM_BITRATE || '3000k',
  streamQuality: process.env.STREAM_QUALITY || '3',
  ecoResolution: process.env.ECO_RESOLUTION || '854x480',
  ecoBitrate: process.env.ECO_BITRATE || '900k'
};
