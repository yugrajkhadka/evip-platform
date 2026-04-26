const { Op } = require('sequelize');
const { Vendor, EventVendor, Event } = require('../models');

const getVendors = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 20,
      category, minRating, maxRating,
      minPrice, maxPrice, availability,
      search, sortBy = 'createdAt', sortOrder = 'DESC',
    } = req.query;

    const where = {};
    if (category) where.category = category;
    if (availability !== undefined) where.availability = availability === 'true';
    if (minRating || maxRating) {
      where.rating = {};
      if (minRating) where.rating[Op.gte] = parseFloat(minRating);
      if (maxRating) where.rating[Op.lte] = parseFloat(maxRating);
    }
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { contactName: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Vendor.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [[sortBy, sortOrder.toUpperCase()]],
    });

    res.json({
      vendors: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit)),
    });
  } catch (error) {
    next(error);
  }
};

const getVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findByPk(req.params.id, {
      include: [{
        model: Event,
        as: 'events',
        through: { attributes: ['cost', 'status', 'serviceDescription'] },
        attributes: ['id', 'title', 'type', 'date', 'status'],
        limit: 10,
        order: [['date', 'DESC']],
      }],
    });
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
    res.json({ vendor });
  } catch (error) {
    next(error);
  }
};

const createVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.create(req.validatedBody);
    res.status(201).json({ vendor });
  } catch (error) {
    next(error);
  }
};

const updateVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findByPk(req.params.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
    await vendor.update(req.validatedBody);
    res.json({ vendor });
  } catch (error) {
    next(error);
  }
};

const deleteVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findByPk(req.params.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

    const bookings = await EventVendor.count({ where: { vendorId: req.params.id } });
    if (bookings > 0) {
      return res.status(409).json({
        error: 'Cannot delete vendor with existing event assignments',
        bookings,
      });
    }

    await vendor.destroy();
    res.json({ message: 'Vendor deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const uploadPortfolio = async (req, res, next) => {
  try {
    const vendor = await Vendor.findByPk(req.params.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const portfolio = [...vendor.portfolio, req.file.path];
    await vendor.update({ portfolio });
    res.json({ vendor, url: req.file.path });
  } catch (error) {
    next(error);
  }
};

const rateVendor = async (req, res, next) => {
  try {
    const { rating } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const vendor = await Vendor.findByPk(req.params.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

    const newCount = vendor.ratingCount + 1;
    const newRating = ((vendor.rating * vendor.ratingCount) + parseFloat(rating)) / newCount;
    await vendor.update({ rating: Math.round(newRating * 10) / 10, ratingCount: newCount });
    res.json({ vendor });
  } catch (error) {
    next(error);
  }
};

module.exports = { getVendors, getVendor, createVendor, updateVendor, deleteVendor, uploadPortfolio, rateVendor };
