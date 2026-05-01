import express from 'express';
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  getUsers,
} from '../controllers/projectController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(protect, getProjects).post(protect, admin, createProject);
router.route('/users').get(protect, admin, getUsers);
router
  .route('/:id')
  .put(protect, admin, updateProject)
  .delete(protect, admin, deleteProject);

export default router;
