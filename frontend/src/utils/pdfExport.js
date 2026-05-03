import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

export const exportShiftsToPDF = (shifts, userName, dateRange) => {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(22);
  doc.setTextColor(239, 68, 68);
  doc.text('ShiftFlow', 14, 20);

  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.text(`Shift Report`, 14, 30);

  doc.setFontSize(10);
  doc.text(`Employee: ${userName}`, 14, 40);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 46);
  if (dateRange) {
    doc.text(`Period: ${dateRange}`, 14, 52);
  }

  // Summary box
  const totalHours = shifts.reduce((sum, s) => sum + (s.durationHours || 0), 0);
  const totalEarnings = shifts.reduce((sum, s) => sum + (s.totalEarnings || 0), 0);
  const paidCount = shifts.filter(s => s.status === 'paid').length;
  const unpaidCount = shifts.filter(s => s.status === 'unpaid').length;

  doc.setFillColor(254, 242, 242);
  doc.roundedRect(14, 58, 180, 30, 3, 3, 'F');
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text(`Total Hours: ${totalHours.toFixed(2)}`, 20, 70);
  doc.text(`Total Earnings: $${totalEarnings.toFixed(2)}`, 80, 70);
  doc.text(`Paid: ${paidCount} | Unpaid: ${unpaidCount}`, 140, 70);

  // Table
  const tableData = shifts.map(shift => [
    new Date(shift.startTime).toLocaleDateString(),
    new Date(shift.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
    shift.endTime ? new Date(shift.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Active',
    shift.durationHours ? shift.durationHours.toFixed(2) : '-',
    `$${(shift.totalEarnings || 0).toFixed(2)}`,
    shift.status.toUpperCase()
  ]);

  doc.autoTable({
    startY: 95,
    head: [['Date', 'Start', 'End', 'Hours', 'Earnings', 'Status']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [239, 68, 68],
      textColor: 255,
      fontSize: 10,
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 9,
      textColor: 60
    },
    alternateRowStyles: {
      fillColor: [255, 248, 248]
    },
    styles: {
      cellPadding: 3,
      lineColor: [230, 200, 200]
    }
  });

  // Signature line
  const finalY = doc.lastAutoTable.finalY + 20;
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Authorized Signature:', 14, finalY);
  doc.line(60, finalY, 150, finalY);

  doc.save(`shift-report-${new Date().toISOString().split('T')[0]}.pdf`);
};

export default exportShiftsToPDF;
