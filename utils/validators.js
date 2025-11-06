const { body } = require('express-validator');

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

const registerValidator = [
  body('full_name').trim().notEmpty().withMessage('Full name required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('password').matches(passwordPattern).withMessage('Password must be min 8 chars, include upper, lower, number and special char'),
  body('confirm_password').custom((v, { req }) => v === req.body.password).withMessage('Passwords must match')
];

const loginValidator = [
  body('identifier').notEmpty().withMessage('Username or email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

module.exports = { registerValidator, loginValidator };
