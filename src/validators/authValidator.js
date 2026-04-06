const Joi = require('joi');

const registerSchema = Joi.object({
    email: Joi.string().email().required().messages({
        "string.email": "Please provide a valid format for email.",
        "any.required": "Email is required to register."
    }),
    password: Joi.string().min(6).required().messages({
        "string.min": "Password must be at least 6 characters long.",
        "any.required": "Password is required."
    }),
    name: Joi.string().optional()
});

const validateRegistration = (req, res, next) =>
{
    const { error } = registerSchema.validate(req.body, { abortEarly: false });
    
    if (error)
    {
        const errorMessages = error.details.map(detail => detail.message);
        return res.status(400).json({ 
            error: "Validation Failed", 
            details: errorMessages 
        });
    }
    
    next();
};

module.exports = { validateRegistration };
