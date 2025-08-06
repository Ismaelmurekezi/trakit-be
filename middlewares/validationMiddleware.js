import Joi from "joi";

// Validation schemas
export const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.email": "Please provide a valid email address",
    "any.required": "Email is required",
  }),
  password: Joi.string().min(6).required().messages({
    "string.min": "Password must be at least 6 characters long",
    "any.required": "Password is required",
  }),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.email": "Please provide a valid email address",
    "any.required": "Email is required",
  }),
  password: Joi.string().required().messages({
    "any.required": "Password is required",
  }),
});

export const expenseSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required().messages({
    "number.positive": "Amount must be a positive number",
    "any.required": "Amount is required",
  }),
  category: Joi.string()
    .valid("Food", "Transport", "Entertainment", "Health", "Other")
    .required()
    .messages({
      "any.only":
        "Category must be one of: Food, Transport, Entertainment, Health, Other",
      "any.required": "Category is required",
    }),
  description: Joi.string().max(200).allow("").optional().messages({
    "string.max": "Description cannot exceed 200 characters",
  }),
});

export const weeklyLimitSchema = Joi.object({
  weeklyLimit: Joi.number().min(0).precision(2).required().messages({
    "number.min": "Weekly limit cannot be negative",
    "any.required": "Weekly limit is required",
  }),
});

// Generic validation middleware for request body
export const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // Return all validation errors
      stripUnknown: true, // Remove unknown fields
    });

    if (error) {
      const errorDetails = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return res.status(400).json({
        error: "Validation Error",
        details: errorDetails,
      });
    }

    // Replace req.body with validated and sanitized data
    req.body = value;
    next();
  };
};

// Validate query parameters
export const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorDetails = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return res.status(400).json({
        error: "Query Validation Error",
        details: errorDetails,
      });
    }

    req.query = value;
    next();
  };
};

// Validate URL parameters - Fixed implementation
export const validateParams = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.params, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorDetails = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return res.status(400).json({
        error: "Parameter Validation Error",
        details: errorDetails,
      });
    }

    req.params = value;
    next();
  };
};
