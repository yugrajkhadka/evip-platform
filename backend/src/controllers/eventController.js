const { Op } = require('sequelize');
const { Event, Vendor, EventVendor, User } = require('../models');

const getEvents = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 20,
      type, status, startDate, endDate,
      search, sortBy = 'date', sortOrder = 'DESC',
    } = req.query;

    const where = {};
    if (type) where.type = type;
    if (status) where.status = status;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = startDate;
      if (endDate) where.date[Op.lte] = endDate;
    }
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { clientName: { [Op.iLike]: `%${search}%` } },
        { location: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Event.findAndCountAll({
      where,
      include: [
        { model: Vendor, as: 'vendors', through: { attributes: ['cost', 'status'] }, attributes: ['id', 'name', 'category'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
      ],
      limit: parseInt(limit),
      offset,
      order: [[sortBy, sortOrder.toUpperCase()]],
      distinct: true,
    });

    res.json({
      events: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit)),
    });
  } catch (error) {
    next(error);
  }
};

const getEvent = async (req, res, next) => {
  try {
    const event = await Event.findByPk(req.params.id, {
      include: [
        {
          model: Vendor,
          as: 'vendors',
          through: { attributes: ['id', 'cost', 'status', 'serviceDescription', 'notes'] },
        },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
      ],
    });
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json({ event });
  } catch (error) {
    next(error);
  }
};

const createEvent = async (req, res, next) => {
  try {
    const { vendors = [], ...eventData } = req.validatedBody;

    const event = await Event.create({
      ...eventData,
      createdBy: req.user.id,
    });

    if (vendors.length > 0) {
      const vendorEntries = vendors.map(v => ({
        eventId: event.id,
        vendorId: v.vendorId,
        cost: v.cost || 0,
        status: v.status || 'pending',
        serviceDescription: v.serviceDescription,
        notes: v.notes,
      }));
      await EventVendor.bulkCreate(vendorEntries);

      const totalCost = vendors.reduce((sum, v) => sum + (v.cost || 0), 0);
      await event.update({ totalCost });
    }

    const created = await Event.findByPk(event.id, {
      include: [{ model: Vendor, as: 'vendors', through: { attributes: ['cost', 'status'] } }],
    });
    res.status(201).json({ event: created });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const { vendors, ...eventData } = req.validatedBody;
    await event.update(eventData);

    if (vendors !== undefined) {
      await EventVendor.destroy({ where: { eventId: event.id } });
      if (vendors.length > 0) {
        const vendorEntries = vendors.map(v => ({
          eventId: event.id,
          vendorId: v.vendorId,
          cost: v.cost || 0,
          status: v.status || 'pending',
          serviceDescription: v.serviceDescription,
          notes: v.notes,
        }));
        await EventVendor.bulkCreate(vendorEntries);
        const totalCost = vendors.reduce((sum, v) => sum + (v.cost || 0), 0);
        await event.update({ totalCost });
      } else {
        await event.update({ totalCost: 0 });
      }
    }

    const updated = await Event.findByPk(event.id, {
      include: [{ model: Vendor, as: 'vendors', through: { attributes: ['cost', 'status'] } }],
    });
    res.json({ event: updated });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    await EventVendor.destroy({ where: { eventId: event.id } });
    await event.destroy();
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const addVendorToEvent = async (req, res, next) => {
  try {
    const { vendorId, cost = 0, status = 'pending', serviceDescription, notes } = req.body;
    const event = await Event.findByPk(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const vendor = await Vendor.findByPk(vendorId);
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

    const existing = await EventVendor.findOne({ where: { eventId: event.id, vendorId } });
    if (existing) return res.status(409).json({ error: 'Vendor already assigned to this event' });

    await EventVendor.create({ eventId: event.id, vendorId, cost, status, serviceDescription, notes });

    const newTotal = parseFloat(event.totalCost) + parseFloat(cost);
    await event.update({ totalCost: newTotal });

    const updated = await Event.findByPk(event.id, {
      include: [{ model: Vendor, as: 'vendors', through: { attributes: ['id', 'cost', 'status'] } }],
    });
    res.json({ event: updated });
  } catch (error) {
    next(error);
  }
};

const removeVendorFromEvent = async (req, res, next) => {
  try {
    const { id: eventId, vendorId } = req.params;
    const ev = await EventVendor.findOne({ where: { eventId, vendorId } });
    if (!ev) return res.status(404).json({ error: 'Vendor not assigned to this event' });

    const event = await Event.findByPk(eventId);
    const newTotal = Math.max(0, parseFloat(event.totalCost) - parseFloat(ev.cost));
    await ev.destroy();
    await event.update({ totalCost: newTotal });

    res.json({ message: 'Vendor removed from event' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEvents, getEvent, createEvent, updateEvent, deleteEvent,
  addVendorToEvent, removeVendorFromEvent,
};
