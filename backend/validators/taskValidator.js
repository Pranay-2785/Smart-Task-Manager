const { body, param, query } = require('express-validator');
const { PRIORITIES, STATUSES, CATEGORIES } = require('../models/Task');
const { handleValidationErrors } = require('./authValidator');

const createTaskRules = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ min: 2, max: 120 })
    .withMessage('Task title must be between 2 and 120 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('priority')
    .optional()
    .isIn(PRIORITIES)
    .withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  body('status')
    .optional()
    .isIn(STATUSES)
    .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('category')
    .optional()
    .isIn(CATEGORIES)
    .withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('dueDate')
    .notEmpty()
    .withMessage('Due date is required')
    .isISO8601()
    .withMessage('Due date must be a valid date'),
  handleValidationErrors,
];

const updateTaskRules = [
  param('id').isMongoId().withMessage('Invalid task ID format'),
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty')
    .isLength({ min: 2, max: 120 })
    .withMessage('Task title must be between 2 and 120 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('priority')
    .optional()
    .isIn(PRIORITIES)
    .withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  body('status')
    .optional()
    .isIn(STATUSES)
    .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('category')
    .optional()
    .isIn(CATEGORIES)
    .withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Due date must be a valid date'),
  handleValidationErrors,
];

const updateStatusRules = [
  param('id').isMongoId().withMessage('Invalid task ID format'),
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(STATUSES)
    .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  handleValidationErrors,
];

const taskIdRules = [
  param('id').isMongoId().withMessage('Invalid task ID format'),
  handleValidationErrors,
];

const listTasksRules = [
  query('status')
    .optional({ values: 'falsy' })
    .isIn(STATUSES)
    .withMessage(`Status filter must be one of: ${STATUSES.join(', ')}`),
  query('priority')
    .optional({ values: 'falsy' })
    .isIn(PRIORITIES)
    .withMessage(`Priority filter must be one of: ${PRIORITIES.join(', ')}`),
  query('category')
    .optional({ values: 'falsy' })
    .isIn(CATEGORIES)
    .withMessage(`Category filter must be one of: ${CATEGORIES.join(', ')}`),
  query('page')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  handleValidationErrors,
];

module.exports = {
  createTaskRules,
  updateTaskRules,
  updateStatusRules,
  taskIdRules,
  listTasksRules,
};
