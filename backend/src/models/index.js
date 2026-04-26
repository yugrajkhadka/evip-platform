const { Sequelize } = require('sequelize');
const dbConfig = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const config = dbConfig[env];

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  config
);

const User = require('./User')(sequelize, Sequelize.DataTypes);
const Vendor = require('./Vendor')(sequelize, Sequelize.DataTypes);
const Event = require('./Event')(sequelize, Sequelize.DataTypes);
const EventVendor = require('./EventVendor')(sequelize, Sequelize.DataTypes);

// Associations
User.hasMany(Event, { foreignKey: 'createdBy', as: 'createdEvents' });
Event.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

Event.belongsToMany(Vendor, {
  through: EventVendor,
  foreignKey: 'eventId',
  otherKey: 'vendorId',
  as: 'vendors',
});
Vendor.belongsToMany(Event, {
  through: EventVendor,
  foreignKey: 'vendorId',
  otherKey: 'eventId',
  as: 'events',
});

Event.hasMany(EventVendor, { foreignKey: 'eventId', as: 'eventVendors' });
EventVendor.belongsTo(Event, { foreignKey: 'eventId' });

Vendor.hasMany(EventVendor, { foreignKey: 'vendorId', as: 'vendorBookings' });
EventVendor.belongsTo(Vendor, { foreignKey: 'vendorId' });

module.exports = { sequelize, Sequelize, User, Vendor, Event, EventVendor };
