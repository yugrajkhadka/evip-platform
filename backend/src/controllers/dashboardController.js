const { Op, fn, col, literal } = require('sequelize');
const { Event, Vendor, EventVendor, User, sequelize } = require('../models');

const getDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [
      totalEvents,
      totalVendors,
      totalUsers,
      activeEvents,
      upcomingEvents,
      recentEvents,
      eventsByType,
      eventsByStatus,
      monthlyRevenue,
      topVendors,
      budgetStats,
    ] = await Promise.all([
      Event.count(),
      Vendor.count(),
      User.count(),
      Event.count({ where: { status: { [Op.in]: ['planning', 'confirmed', 'in_progress'] } } }),
      Event.findAll({
        where: { date: { [Op.gte]: now.toISOString().split('T')[0] }, status: { [Op.ne]: 'cancelled' } },
        order: [['date', 'ASC']],
        limit: 5,
        include: [{ model: Vendor, as: 'vendors', attributes: ['id', 'name', 'category'] }],
      }),
      Event.findAll({
        order: [['createdAt', 'DESC']],
        limit: 5,
        attributes: ['id', 'title', 'type', 'date', 'status', 'budget', 'totalCost', 'clientName'],
      }),
      Event.findAll({
        attributes: ['type', [fn('COUNT', col('id')), 'count']],
        group: ['type'],
        raw: true,
      }),
      Event.findAll({
        attributes: ['status', [fn('COUNT', col('id')), 'count']],
        group: ['status'],
        raw: true,
      }),
      Event.findAll({
        where: { date: { [Op.gte]: startOfYear }, status: { [Op.ne]: 'cancelled' } },
        attributes: [
          [fn('DATE_TRUNC', 'month', col('date')), 'month'],
          [fn('SUM', col('budget')), 'revenue'],
          [fn('SUM', col('totalCost')), 'cost'],
          [fn('COUNT', col('id')), 'eventCount'],
        ],
        group: [fn('DATE_TRUNC', 'month', col('date'))],
        order: [[fn('DATE_TRUNC', 'month', col('date')), 'ASC']],
        raw: true,
      }),
      EventVendor.findAll({
        attributes: ['vendorId', [fn('COUNT', col('EventVendor.id')), 'bookingCount'], [fn('SUM', col('cost')), 'totalRevenue']],
        include: [{ model: Vendor, attributes: ['id', 'name', 'category', 'rating'] }],
        group: ['vendorId', 'Vendor.id'],
        order: [[fn('COUNT', col('EventVendor.id')), 'DESC']],
        limit: 5,
        raw: false,
      }),
      Event.findAll({
        attributes: [
          [fn('SUM', col('budget')), 'totalBudget'],
          [fn('SUM', col('totalCost')), 'totalCost'],
          [fn('AVG', col('budget')), 'avgBudget'],
        ],
        where: { status: { [Op.ne]: 'cancelled' } },
        raw: true,
      }),
    ]);

    const profitLoss = budgetStats[0]
      ? parseFloat(budgetStats[0].totalBudget || 0) - parseFloat(budgetStats[0].totalCost || 0)
      : 0;

    res.json({
      metrics: {
        totalEvents,
        totalVendors,
        totalUsers,
        activeEvents,
        totalBudget: parseFloat(budgetStats[0]?.totalBudget || 0),
        totalCost: parseFloat(budgetStats[0]?.totalCost || 0),
        avgBudget: parseFloat(budgetStats[0]?.avgBudget || 0),
        profitLoss,
      },
      upcomingEvents,
      recentEvents,
      charts: {
        eventsByType,
        eventsByStatus,
        monthlyRevenue,
      },
      topVendors: topVendors.map(ev => ({
        vendor: ev.Vendor,
        bookingCount: parseInt(ev.get('bookingCount')),
        totalRevenue: parseFloat(ev.get('totalRevenue') || 0),
      })),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard };
