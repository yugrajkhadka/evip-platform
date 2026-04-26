const { stringify } = require('csv-stringify/sync');

const generateCSV = (data) => {
  let records = [];
  let columns = [];

  if (data.type.includes('Vendor')) {
    columns = ['ID', 'Name', 'Category', 'Contact Name', 'Contact Email', 'Rating', 'Bookings', 'Available', 'Base Price'];
    records = data.items.map(v => [
      v.id, v.name, v.category, v.contactName, v.contactEmail,
      v.rating, v.vendorBookings?.length || 0, v.availability ? 'Yes' : 'No',
      v.pricing?.base || 0,
    ]);
  } else {
    columns = ['ID', 'Title', 'Type', 'Client', 'Date', 'Status', 'Location', 'Budget', 'Total Cost', 'Variance', 'Vendors'];
    records = data.items.map(e => [
      e.id, e.title, e.type, e.clientName, e.date, e.status, e.location,
      parseFloat(e.budget), parseFloat(e.totalCost),
      parseFloat(e.budget) - parseFloat(e.totalCost),
      e.vendors?.map(v => `${v.name}($${v.EventVendor?.cost || 0})`).join('; ') || '',
    ]);
  }

  return stringify([columns, ...records]);
};

module.exports = { generateCSV };
