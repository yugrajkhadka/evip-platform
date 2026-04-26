const Joi = require('joi');

const eventSchema = Joi.object({
  title: Joi.string().min(2).max(200).required(),
  type: Joi.string().valid(
    'wedding', 'corporate', 'birthday', 'baby_shower',
    'anniversary', 'graduation', 'conference', 'other'
  ).required(),
  status: Joi.string().valid('planning', 'confirmed', 'in_progress', 'completed', 'cancelled').default('planning'),
  clientName: Joi.string().max(150).required(),
  clientEmail: Joi.string().email().optional().allow(''),
  clientPhone: Joi.string().max(30).optional().allow(''),
  date: Joi.date().iso().required(),
  endDate: Joi.date().iso().min(Joi.ref('date')).optional().allow(null),
  location: Joi.string().max(255).required(),
  budget: Joi.number().min(0).required(),
  guestCount: Joi.number().integer().min(0).optional().allow(null),
  notes: Joi.string().max(5000).optional().allow(''),
  vendors: Joi.array().items(Joi.object({
    vendorId: Joi.string().uuid().required(),
    cost: Joi.number().min(0).default(0),
    status: Joi.string().valid('pending', 'confirmed', 'cancelled').default('pending'),
    serviceDescription: Joi.string().max(500).optional().allow(''),
    notes: Joi.string().max(1000).optional().allow(''),
  })).optional().default([]),
});

const updateEventSchema = eventSchema.fork(
  ['title', 'type', 'clientName', 'date', 'location', 'budget'],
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
  validateEvent: validate(eventSchema),
  validateUpdateEvent: validate(updateEventSchema),
};
