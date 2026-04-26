const { Op, fn, col } = require('sequelize');
const { Event, Vendor, EventVendor } = require('../models');
const { generatePDF } = require('../services/pdfService');
const { generateCSV } = require('../services/csvService');

const getVendorPerformance = async (req, res, next) => {
  try {
    const { startDate, endDate, category } = req.query;
    const eventWhere = {};
    if (startDate) eventWhere.date = { [Op.gte]: startDate };
    if (endDate) eventWhere.date = { ...(eventWhere.date || {}), [Op.lte]: endDate };

    const vendorWhere = {};
    if (category) vendorWhere.category = category;

    const vendors = await Vendor.findAll({
      where: vendorWhere,
      include: [{
        model: EventVendor,
        as: 'vendorBookings',
        include: [{
          model: Event,
          where: Object.keys(eventWhere).length ? eventWhere : undefined,
          attributes: ['id', 'title', 'type', 'date', 'status'],
          required: Object.keys(eventWhere).length > 0,
        }],
        required: false,
      }],
    });

    const report = vendors.map(vendor => {
      const bookings = vendor.vendorBookings || [];
      const completedBookings = bookings.filter(b => b.Event?.status === 'completed');
      const totalRevenue = bookings.reduce((sum, b) => sum + parseFloat(b.cost || 0), 0);

      return {
        id: vendor.id,
        name: vendor.name,
        category: vendor.category,
        rating: vendor.rating,
        totalBookings: bookings.length,
        completedBookings: completedBookings.length,
        cancellationRate: bookings.length > 0
          ? Math.round((bookings.filter(b => b.status === 'cancelled').length / bookings.length) * 100) : 0,
        totalRevenue,
        avgRevenuePerEvent: bookings.length > 0 ? totalRevenue / bookings.length : 0,
        availability: vendor.availability,
      };
    });

    res.json({ report, generatedAt: new Date().toISOString() });
  } catch (error) {
    next(error);
  }
};

const getEventCostBreakdown = async (req, res, next) => {
  try {
    const { startDate, endDate, type, status } = req.query;
    const where = {};
    if (type) where.type = type;
    if (status) where.status = status;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = startDate;
      if (endDate) where.date[Op.lte] = endDate;
    }

    const events = await Event.findAll({
      where,
      include: [{
        model: Vendor,
        as: 'vendors',
        through: { attributes: ['cost', 'status', 'serviceDescription'] },
        attributes: ['id', 'name', 'category'],
      }],
      order: [['date', 'DESC']],
    });

    const breakdown = events.map(event => ({
      id: event.id,
      title: event.title,
      type: event.type,
      date: event.date,
      status: event.status,
      clientName: event.clientName,
      budget: parseFloat(event.budget),
      totalCost: parseFloat(event.totalCost),
      variance: parseFloat(event.budget) - parseFloat(event.totalCost),
      variancePercent: event.budget > 0
        ? Math.round(((parseFloat(event.budget) - parseFloat(event.totalCost)) / parseFloat(event.budget)) * 100) : 0,
      vendors: event.vendors.map(v => ({
        name: v.name,
        category: v.category,
        cost: parseFloat(v.EventVendor?.cost || 0),
        status: v.EventVendor?.status,
      })),
    }));

    const summary = {
      totalEvents: events.length,
      totalBudget: breakdown.reduce((s, e) => s + e.budget, 0),
      totalCost: breakdown.reduce((s, e) => s + e.totalCost, 0),
      totalVariance: breakdown.reduce((s, e) => s + e.variance, 0),
      overBudgetCount: breakdown.filter(e => e.variance < 0).length,
      underBudgetCount: breakdown.filter(e => e.variance >= 0).length,
    };

    res.json({ summary, breakdown, generatedAt: new Date().toISOString() });
  } catch (error) {
    next(error);
  }
};

const getProfitLoss = async (req, res, next) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    const startDate = `${year}-01-01`;
    const endDate = `${year}-12-31`;

    const events = await Event.findAll({
      where: {
        date: { [Op.between]: [startDate, endDate] },
        status: { [Op.ne]: 'cancelled' },
      },
      attributes: ['id', 'title', 'type', 'date', 'budget', 'totalCost', 'status'],
      order: [['date', 'ASC']],
    });

    const monthly = {};
    for (let m = 1; m <= 12; m++) {
      monthly[m] = { month: m, revenue: 0, cost: 0, profit: 0, eventCount: 0 };
    }

    events.forEach(event => {
      const month = new Date(event.date).getMonth() + 1;
      monthly[month].revenue += parseFloat(event.budget);
      monthly[month].cost += parseFloat(event.totalCost);
      monthly[month].profit += parseFloat(event.budget) - parseFloat(event.totalCost);
      monthly[month].eventCount++;
    });

    const monthlyData = Object.values(monthly);
    const annual = {
      totalRevenue: monthlyData.reduce((s, m) => s + m.revenue, 0),
      totalCost: monthlyData.reduce((s, m) => s + m.cost, 0),
      totalProfit: monthlyData.reduce((s, m) => s + m.profit, 0),
      totalEvents: events.length,
    };

    res.json({ year: parseInt(year), monthly: monthlyData, annual, generatedAt: new Date().toISOString() });
  } catch (error) {
    next(error);
  }
};

const exportReport = async (req, res, next) => {
  try {
    const { type, format = 'pdf', startDate, endDate } = req.query;

    let data;
    const where = {};
    if (startDate) where.date = { [Op.gte]: startDate };
    if (endDate) where.date = { ...(where.date || {}), [Op.lte]: endDate };

    if (type === 'vendors') {
      const vendors = await Vendor.findAll({
        include: [{ model: EventVendor, as: 'vendorBookings', required: false }],
      });
      data = { type: 'Vendor Performance Report', items: vendors };
    } else {
      const events = await Event.findAll({
        where,
        include: [{ model: Vendor, as: 'vendors', through: { attributes: ['cost'] } }],
        order: [['date', 'DESC']],
      });
      data = { type: 'Event Cost Report', items: events };
    }

    if (format === 'csv') {
      const csv = await generateCSV(data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="evip-report-${Date.now()}.csv"`);
      return res.send(csv);
    }

    const pdf = await generatePDF(data);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="evip-report-${Date.now()}.pdf"`);
    pdf.pipe(res);
    pdf.end();
  } catch (error) {
    next(error);
  }
};

module.exports = { getVendorPerformance, getEventCostBreakdown, getProfitLoss, exportReport };
