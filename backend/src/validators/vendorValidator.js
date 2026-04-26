const Joi = require('joi');

const vendorSchema = Joi.object({
  name: Joi.string().min(2).max(150).required(),
  category: Joi.string().valid(
    'photography', 'videography', 'catering', 'decoration',
    'music', 'venue', 'florist', 'cake', 'transport',
    'makeup', 'attire', 'lighting', 'other'
  ).required(),
  contactName: Joi.string().max(100).required(),
  contactEmail: Joi.string().email().required(),
  contactPhone: Joi.string().max(30).optional().allow(''),
  pricing: Joi.object({
    base: Joi.number().min(0).optional(),
    hourly: Joi.number().min(0).optional(),
    packages: Joi.array().items(Joi.object({
      name: Joi.string().required(),
      price: Joi.number().min(0).required(),
      description: Joi.string().optional(),
    })).optional(),
  }).optional().default({}),
  availability: Joi.boolean().default(true),
  description: Joi.string().max(2000).optional().allow(''),
  address: Joi.string().max(255).optional().allow(''),
  website: Joi.string().uri().optional().allow(''),
  tags: Joi.array().items(Joi.string()).optional().default([]),
  notes: Joi.string().max(2000).optional().allow(''),
});

const updateVendorSchema = vendorSchema.fork(
  ['name', 'category', 'contactName', 'contactEmail'],
  field => field.optional()
);

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(d => ({ field: d.path.join('.'), message: d.message })),
    });
  }
  req.validatedBody = value;
  next();
};

module.exports = {
  validateVendor: validate(vendorSchema),
  validateUpdateVendor: validate(updateVendorSchema),
};
