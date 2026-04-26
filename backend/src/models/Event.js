module.exports = (sequelize, DataTypes) => {
  const Event = sequelize.define('Event', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: { notEmpty: true },
    },
    type: {
      type: DataTypes.ENUM(
        'wedding', 'corporate', 'birthday', 'baby_shower',
        'anniversary', 'graduation', 'conference', 'other'
      ),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('planning', 'confirmed', 'in_progress', 'completed', 'cancelled'),
      defaultValue: 'planning',
    },
    clientName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    clientEmail: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: { isEmail: true },
    },
    clientPhone: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    endDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    budget: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: { min: 0 },
    },
    totalCost: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },
    guestCount: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    attachments: {
      type: DataTypes.ARRAY(DataTypes.TEXT),
      defaultValue: [],
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' },
    },
  }, {
    tableName: 'events',
    timestamps: true,
    indexes: [
      { fields: ['type'] },
      { fields: ['status'] },
      { fields: ['date'] },
      { fields: ['createdBy'] },
    ],
  });

  return Event;
};
