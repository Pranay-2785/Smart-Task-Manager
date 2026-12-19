const express = require('express');
const {
  getTaskStats,
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const {
  createTaskRules,
  updateTaskRules,
  updateStatusRules,
  taskIdRules,
  listTasksRules,
} = require('../validators/taskValidator');

const router = express.Router();

// All task endpoints require authentication
router.use(protect);

// Keep /stats before /:id so Express does not match "stats" as a task ID
router.get('/stats', getTaskStats);

router.route('/').get(listTasksRules, getTasks).post(createTaskRules, createTask);

router
  .route('/:id')
  .get(taskIdRules, getTaskById)
  .put(updateTaskRules, updateTask)
  .delete(taskIdRules, deleteTask);

router.patch('/:id/status', updateStatusRules, updateTaskStatus);

module.exports = router;
