import { Router } from 'express';
import { CameraController } from '../controllers/Camera.Controller';

const router = Router();
const cameraController = new CameraController();

// Define express routes and delegate execution directly to the controller layer
router.get('/', cameraController.getStoredCameras);
router.get('/config', cameraController.getConfig);
router.post('/discover', cameraController.discover);
router.post('/test-connection', cameraController.testConnection);
router.post('/', cameraController.addCamera);
router.put('/reorder', cameraController.reorderCameras);
router.put('/:id', cameraController.updateCamera);
router.post('/:id/reconnect', cameraController.reconnectCamera);
router.post('/:id/connect', cameraController.connectCamera);
router.post('/:id/disconnect', cameraController.disconnectCamera);
router.post('/:id/stop', cameraController.disconnectCamera);
router.delete('/:id', cameraController.deleteCamera);
router.post('/:id/ptz', cameraController.controlPtz);

export default router;
