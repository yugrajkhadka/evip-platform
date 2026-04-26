module.exports = (sequelize, DataTypes) => {
  const Vendor = sequelize.define('Vendor', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: { notEmpty: true },
    },
    category: {
      type: DataTypes.ENUM(
        'photography', 'videography', 'catering', 'decoration',
        'music', 'venue', 'florist', 'cake', 'transport',
        'makeup', 'attire', 'lighting', 'other'
      ),
      allowNull: false,
    },
    contactName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    contactEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: { isEmail: true },
    },
    contactPhone: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
    pricing: {
      type: DataTypes.JSONB,
      defaultValue: {},
      comment: '{ base: number, hourly: number, packages: [{name, price}] }',
    },
    rating: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
      validate: { min: 0, max: 5 },
    },
    ratingCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    portfolio: {
      type: DataTypes.ARRAY(DataTypes.TEXT),
      defaultValue: [],
    },
    availability: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    website: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: { isUrl: true },
    },
    tags: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  }, {
    tableName: 'vendors',
    timestamps: true,
    indexes: [
      { fields: ['category'] },
      { fields: ['rating'] },
      { fields: ['availability'] },
    ],
  });

  return Vendor;
};
