// Generic validator helper
const validateRegister = (req, res, next) => {
  const { name, email, password, confirmPassword, college, department } = req.body;
  const errors = [];

  if (!name || name.trim().length < 2) {
    errors.push('Full name must be at least 2 characters long.');
  }

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!email || !emailRegex.test(email)) {
    errors.push('A valid email address is required.');
  }

  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  }

  if (confirmPassword && password !== confirmPassword) {
    errors.push('Passwords do not match.');
  }

  if (!college || college.trim().length < 2) {
    errors.push('College name is required.');
  }

  if (!department || department.trim().length < 2) {
    errors.push('Department or branch is required.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide both email and password.',
    });
  }
  next();
};

const validateResource = (req, res, next) => {
  const { title, description, category, type, condition } = req.body;
  const errors = [];

  if (!title || title.trim().length < 3) {
    errors.push('Title must be at least 3 characters long.');
  }

  if (!description || description.trim().length < 10) {
    errors.push('Description must be at least 10 characters long.');
  }

  const validCategories = ['Books', 'Notes', 'Electronics', 'Stationery', 'Lab Equipment', 'Other'];
  if (category && !validCategories.includes(category)) {
    errors.push(`Invalid category. Allowed: ${validCategories.join(', ')}`);
  }

  const validTypes = ['Borrow', 'Exchange', 'Donate'];
  if (type && !validTypes.includes(type)) {
    errors.push(`Invalid type. Allowed: ${validTypes.join(', ')}`);
  }

  const validConditions = ['New', 'Like New', 'Good', 'Fair'];
  if (condition && !validConditions.includes(condition)) {
    errors.push(`Invalid condition. Allowed: ${validConditions.join(', ')}`);
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateResource,
};
