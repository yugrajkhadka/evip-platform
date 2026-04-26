const PDFDocument = require('pdfkit');

const generatePDF = (data) => {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    doc.rect(0, 0, doc.page.width, 80).fill('#1e40af');
    doc.fill('white').fontSize(24).font('Helvetica-Bold')
      .text('EVIP - Event Vendor Intelligence Platform', 50, 25);
    doc.fontSize(12).font('Helvetica')
      .text(data.type, 50, 55);

    doc.fill('black').moveDown(3);
    doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'right' });
    doc.moveDown();

    if (data.type.includes('Vendor')) {
      renderVendorReport(doc, data.items);
    } else {
      renderEventReport(doc, data.items);
    }

    resolve(doc);
  });
};

const renderVendorReport = (doc, vendors) => {
  doc.fontSize(14).font('Helvetica-Bold').text('Vendor Summary', { underline: true });
  doc.moveDown(0.5);

  const headers = ['Name', 'Category', 'Rating', 'Bookings', 'Available'];
  const colWidths = [180, 110, 70, 80, 70];
  let x = 50;

  doc.fontSize(10).font('Helvetica-Bold').fill('#374151');
  headers.forEach((h, i) => {
    doc.text(h, x, doc.y, { width: colWidths[i] });
    x += colWidths[i];
  });

  doc.moveTo(50, doc.y + 2).lineTo(560, doc.y + 2).stroke('#e5e7eb');
  doc.moveDown(0.5);

  vendors.forEach((vendor, idx) => {
    if (doc.y > 720) doc.addPage();
    const y = doc.y;
    if (idx % 2 === 0) {
      doc.rect(50, y - 3, 510, 18).fill('#f9fafb');
    }
    x = 50;
    const row = [
      vendor.name,
      vendor.category,
      `${vendor.rating}/5`,
      `${vendor.vendorBookings?.length || 0}`,
      vendor.availability ? 'Yes' : 'No',
    ];
    doc.fill('#111827').font('Helvetica').fontSize(9);
    row.forEach((cell, i) => {
      doc.text(cell, x, y, { width: colWidths[i] });
      x += colWidths[i];
    });
    doc.moveDown(0.3);
  });
};

const renderEventReport = (doc, events) => {
  doc.fontSize(14).font('Helvetica-Bold').text('Event Cost Breakdown', { underline: true });
  doc.moveDown(0.5);

  const totalBudget = events.reduce((s, e) => s + parseFloat(e.budget || 0), 0);
  const totalCost = events.reduce((s, e) => s + parseFloat(e.totalCost || 0), 0);

  doc.fontSize(11).font('Helvetica-Bold');
  doc.text(`Total Budget: $${totalBudget.toLocaleString('en-US', { minimumFractionDigits: 2 })}`);
  doc.text(`Total Cost: $${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}`);
  doc.text(`Variance: $${(totalBudget - totalCost).toLocaleString('en-US', { minimumFractionDigits: 2 })}`);
  doc.moveDown();

  events.forEach((event, idx) => {
    if (doc.y > 680) doc.addPage();

    doc.rect(50, doc.y - 3, 510, 22).fill('#dbeafe');
    doc.fill('#1e40af').fontSize(11).font('Helvetica-Bold')
      .text(`${event.title} (${event.type})`, 55, doc.y);
    doc.fill('#374151').fontSize(9).font('Helvetica');
    doc.text(`Client: ${event.clientName} | Date: ${event.date} | Status: ${event.status}`);
    doc.text(`Budget: $${parseFloat(event.budget).toLocaleString()} | Cost: $${parseFloat(event.totalCost).toLocaleString()} | Variance: $${(parseFloat(event.budget) - parseFloat(event.totalCost)).toLocaleString()}`);

    if (event.vendors?.length > 0) {
      doc.moveDown(0.3);
      event.vendors.forEach(v => {
        doc.text(`  • ${v.name} (${v.category}): $${parseFloat(v.EventVendor?.cost || 0).toLocaleString()}`, { indent: 20 });
      });
    }
    doc.moveDown();
  });
};

module.exports = { generatePDF };
