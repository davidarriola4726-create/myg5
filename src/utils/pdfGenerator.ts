import { jsPDF } from 'jspdf';
import { AppData, FieldWorkSheet, PartsSheet, Vehicle } from '../types';
import { formatQuetzales } from './alertUtils';

export function exportVehicleDossierPDF(vehicle: Vehicle, data: AppData): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 35, 'F');

  // Red accent line
  doc.setFillColor(220, 38, 38); // red-600
  doc.rect(0, 35, pageWidth, 3, 'F');

  // Header Typography
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('CONTROL DE MANTENIMIENTO MYG', 14, 16);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text(`FICHA TÉCNICA E HISTORIAL INTEGRAL DE UNIDAD: ${vehicle.plate}`, 14, 25);
  doc.text(`Fecha de emisión: ${new Date().toLocaleDateString('es-GT')}`, pageWidth - 14, 25, { align: 'right' });

  let y = 48;

  // 1. Vehicle Technical Specs Table
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('1. DATOS TÉCNICOS DEL VEHÍCULO', 14, y);
  y += 6;

  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, pageWidth - 28, 28, 'F');
  doc.rect(14, y, pageWidth - 28, 28, 'S');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);

  doc.text(`Placa: ${vehicle.plate}`, 18, y + 7);
  doc.text(`Marca / Modelo: ${vehicle.brand} ${vehicle.model}`, 18, y + 14);
  doc.text(`Año: ${vehicle.year}`, 18, y + 21);

  doc.text(`Tipo: ${vehicle.vehicleType}`, 85, y + 7);
  doc.text(`Kilometraje Actual: ${vehicle.currentKm.toLocaleString()} km`, 85, y + 14);
  doc.text(`Estado: ${vehicle.status}`, 85, y + 21);

  doc.text(`Chofer Asignado: ${vehicle.driverAssigned || 'N/A'}`, 140, y + 7);
  doc.text(`Color: ${vehicle.color || 'N/A'}`, 140, y + 14);
  doc.text(`Motor/VIN: ${vehicle.engineNumber || vehicle.vin || 'N/A'}`, 140, y + 21);

  y += 36;

  // 2. Maintenances Section
  const mnts = data.maintenances.filter((m) => m.plate === vehicle.plate);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`2. MANTENIMIENTOS REALIZADOS (${mnts.length})`, 14, y);
  y += 5;

  if (mnts.length === 0) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text('Sin registros de mantenimientos preventivos/correctivos.', 14, y + 4);
    y += 10;
  } else {
    doc.setFontSize(8);
    mnts.forEach((m) => {
      doc.setFont('helvetica', 'bold');
      doc.text(`${m.date} - ${m.title} (${m.type})`, 14, y);
      doc.setFont('helvetica', 'normal');
      doc.text(`Costo: ${formatQuetzales(m.costQ)} | Km: ${m.odometerKm.toLocaleString()} km | Taller: ${m.workshop}`, 14, y + 4);
      doc.text(`Detalle: ${m.description.slice(0, 110)}...`, 14, y + 8);
      y += 14;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });
  }

  y += 4;

  // 3. Repairs Section
  const reps = data.repairs.filter((r) => r.plate === vehicle.plate);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`3. HISTORIAL DE REPARACIONES (${reps.length})`, 14, y);
  y += 5;

  if (reps.length === 0) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text('Sin registros de reparaciones.', 14, y + 4);
    y += 10;
  } else {
    doc.setFontSize(8);
    reps.forEach((r) => {
      doc.setFont('helvetica', 'bold');
      doc.text(`${r.date} - ${r.description.slice(0, 75)}`, 14, y);
      doc.setFont('helvetica', 'normal');
      doc.text(`Costo: ${formatQuetzales(r.costQ)} | Km: ${r.odometerKm.toLocaleString()} km | ${r.workshop}`, 14, y + 4);
      y += 10;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });
  }

  // 4. Fuel & Totals Summary Box
  const fuels = data.fuelLogs.filter((f) => f.plate === vehicle.plate);
  const totalFuelQ = fuels.reduce((s, f) => s + f.amountQ, 0);
  const totalRepairsQ = reps.reduce((s, r) => s + r.costQ, 0);
  const totalMntsQ = mnts.reduce((s, m) => s + m.costQ, 0);
  const grandTotal = totalFuelQ + totalRepairsQ + totalMntsQ;

  if (y > 240) {
    doc.addPage();
    y = 20;
  }

  y += 6;
  doc.setFillColor(248, 250, 252);
  doc.rect(14, y, pageWidth - 28, 24, 'F');
  doc.setDrawColor(220, 38, 38);
  doc.rect(14, y, pageWidth - 28, 24, 'S');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('RESUMEN DE COSTOS ACUMULADOS:', 18, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.text(`Mantenimientos: ${formatQuetzales(totalMntsQ)}`, 18, y + 14);
  doc.text(`Reparaciones: ${formatQuetzales(totalRepairsQ)}`, 80, y + 14);
  doc.text(`Combustible: ${formatQuetzales(totalFuelQ)}`, 140, y + 14);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(220, 38, 38);
  doc.text(`TOTAL INVERSIÓN: ${formatQuetzales(grandTotal)}`, 18, y + 20);

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Control de Mantenimiento MYG • Documento de Control Operativo Oficial', pageWidth / 2, 290, {
    align: 'center',
  });

  doc.save(`MYG_Ficha_${vehicle.plate}_${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportPartsSheetPDF(sheet: PartsSheet, vehicle?: Vehicle): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 35, 'F');
  doc.setFillColor(220, 38, 38);
  doc.rect(0, 35, pageWidth, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('CONTROL DE MANTENIMIENTO MYG', 14, 16);

  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225);
  doc.text(`HOJA DE CÁLCULO DE REPUESTOS - ${sheet.sheetNumber}`, 14, 25);
  doc.text(`Fecha: ${sheet.date}`, pageWidth - 14, 25, { align: 'right' });

  let y = 48;

  // Metadata Box
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, pageWidth - 28, 22, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, y, pageWidth - 28, 22, 'S');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`Título: ${sheet.title}`, 18, y + 6);
  doc.text(`Placa Vinculada: ${sheet.plate} ${vehicle ? `(${vehicle.brand} ${vehicle.model})` : ''}`, 18, y + 13);
  doc.text(`Proveedor: ${sheet.provider || 'N/A'}`, 120, y + 13);
  doc.text(`Notas: ${sheet.notes || 'Ninguna'}`, 18, y + 19);

  y += 30;

  // Table Headers
  doc.setFillColor(30, 41, 59);
  doc.rect(14, y, pageWidth - 28, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('#', 18, y + 5.5);
  doc.text('1. Nombre del Repuesto', 28, y + 5.5);
  doc.text('Cant.', 120, y + 5.5);
  doc.text('2. Precio Unit. (Q)', 142, y + 5.5);
  doc.text('Subtotal (Q)', pageWidth - 18, y + 5.5, { align: 'right' });

  y += 8;

  // Table Rows
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);

  sheet.items.forEach((item, index) => {
    const isEven = index % 2 === 0;
    if (isEven) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y, pageWidth - 28, 7.5, 'F');
    }

    doc.text(String(index + 1), 18, y + 5);
    doc.text(item.name, 28, y + 5);
    doc.text(String(item.quantity), 122, y + 5);
    doc.text(formatQuetzales(item.unitPriceQ), 142, y + 5);
    doc.setFont('helvetica', 'bold');
    doc.text(formatQuetzales(item.subtotalQ), pageWidth - 18, y + 5, { align: 'right' });
    doc.setFont('helvetica', 'normal');

    y += 7.5;
  });

  // Table Total Row
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, pageWidth - 28, 10, 'F');
  doc.setDrawColor(220, 38, 38);
  doc.line(14, y, pageWidth - 14, y);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('SUMA TOTAL AUTOMÁTICA:', 80, y + 7);
  doc.setTextColor(220, 38, 38);
  doc.text(formatQuetzales(sheet.totalCostQ), pageWidth - 18, y + 7, { align: 'right' });

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Control de Mantenimiento MYG • Hoja de Presupuesto y Cotización Oficial', pageWidth / 2, 290, {
    align: 'center',
  });

  doc.save(`${sheet.sheetNumber}_${sheet.plate}.pdf`);
}

export function exportFieldWorkSheetPDF(sheet: FieldWorkSheet, vehicle?: Vehicle): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 35, 'F');
  doc.setFillColor(220, 38, 38);
  doc.rect(0, 35, pageWidth, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('CONTROL DE MANTENIMIENTO MYG', 14, 16);

  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(`HOJA DE TRABAJO DE CAMPO - ORDEN DE SERVICIO: ${sheet.sheetNumber}`, 14, 25);
  doc.text(`Fecha: ${sheet.date}`, pageWidth - 14, 25, { align: 'right' });

  let y = 48;

  // Metadata Grid
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, pageWidth - 28, 32, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, y, pageWidth - 28, 32, 'S');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`Placa de la Unidad: ${sheet.plate}`, 18, y + 7);
  doc.text(`Chofer: ${sheet.driverName}`, 18, y + 15);
  doc.text(`Técnico / Mecánico: ${sheet.technicianName}`, 18, y + 23);

  doc.text(`Tipo de Mantenimiento: ${sheet.maintenanceType}`, 105, y + 7);
  doc.text(`Kilometraje: ${sheet.odometerKm.toLocaleString()} km`, 105, y + 15);
  doc.text(`Ubicación: ${sheet.location}`, 105, y + 23);

  y += 40;

  // Work Details
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('DETALLE DE TRABAJOS REALIZADOS:', 14, y);
  y += 5;

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  const splitWork = doc.splitTextToSize(sheet.workDone, pageWidth - 28);
  doc.text(splitWork, 14, y);
  y += splitWork.length * 4.5 + 5;

  // Parts Used
  if (sheet.partsUsed) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('REPUESTOS Y MATERIALES UTILIZADOS:', 14, y);
    y += 5;

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const splitParts = doc.splitTextToSize(sheet.partsUsed, pageWidth - 28);
    doc.text(splitParts, 14, y);
    y += splitParts.length * 4.5 + 8;
  }

  // Cost total banner
  doc.setFillColor(248, 250, 252);
  doc.rect(14, y, pageWidth - 28, 10, 'F');
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('COSTO TOTAL DEL SERVICIO:', 18, y + 7);
  doc.setTextColor(220, 38, 38);
  doc.text(formatQuetzales(sheet.totalCostQ), pageWidth - 18, y + 7, { align: 'right' });

  y += 24;

  // Signatures Section
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('FIRMAS DE CONFORMIDAD Y ENTREGA:', 14, y);
  y += 8;

  // Signature Boxes
  const sigBoxW = (pageWidth - 36) / 2;

  // Driver signature box
  doc.rect(14, y, sigBoxW, 35, 'S');
  if (sheet.driverSignatureUrl) {
    try {
      doc.addImage(sheet.driverSignatureUrl, 'PNG', 16, y + 2, sigBoxW - 4, 25);
    } catch {
      // fallback
    }
  }
  doc.line(18, y + 28, 14 + sigBoxW - 4, y + 28);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text(`Firma del Chofer: ${sheet.driverName}`, 14 + sigBoxW / 2, y + 32, { align: 'center' });

  // Technician signature box
  const techX = 14 + sigBoxW + 8;
  doc.rect(techX, y, sigBoxW, 35, 'S');
  if (sheet.technicianSignatureUrl) {
    try {
      doc.addImage(sheet.technicianSignatureUrl, 'PNG', techX + 2, y + 2, sigBoxW - 4, 25);
    } catch {
      // fallback
    }
  }
  doc.line(techX + 4, y + 28, techX + sigBoxW - 4, y + 28);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text(`Firma del Técnico: ${sheet.technicianName}`, techX + sigBoxW / 2, y + 32, { align: 'center' });

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Control de Mantenimiento MYG • Orden Oficial de Trabajo de Campo', pageWidth / 2, 290, {
    align: 'center',
  });

  doc.save(`${sheet.sheetNumber}_${sheet.plate}.pdf`);
}

export function exportDateRangeReportPDF(
  startDate: string,
  endDate: string,
  data: AppData
): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 35, 'F');
  doc.setFillColor(220, 38, 38);
  doc.rect(0, 35, pageWidth, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('CONTROL DE MANTENIMIENTO MYG', 14, 16);

  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(`INFORME EJECUTIVO DE ACTIVIDADES POR RANGO DE FECHAS`, 14, 25);
  doc.text(`Periodo: ${startDate || 'Inicio'} al ${endDate || 'Hoy'}`, pageWidth - 14, 25, { align: 'right' });

  let y = 48;

  // Filter records within range
  const repairs = data.repairs.filter((r) => (!startDate || r.date >= startDate) && (!endDate || r.date <= endDate));
  const maintenances = data.maintenances.filter((m) => (!startDate || m.date >= startDate) && (!endDate || m.date <= endDate));
  const fuel = data.fuelLogs.filter((f) => (!startDate || f.date >= startDate) && (!endDate || f.date <= endDate));

  const totalFuelQ = fuel.reduce((s, f) => s + f.amountQ, 0);
  const totalRepairsQ = repairs.reduce((s, r) => s + r.costQ, 0);
  const totalMntsQ = maintenances.reduce((s, m) => s + m.costQ, 0);
  const totalExpenseQ = totalFuelQ + totalRepairsQ + totalMntsQ;

  // Summary Cards Box
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, pageWidth - 28, 22, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, y, pageWidth - 28, 22, 'S');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text(`Mantenimientos: ${formatQuetzales(totalMntsQ)} (${maintenances.length})`, 18, y + 8);
  doc.text(`Reparaciones: ${formatQuetzales(totalRepairsQ)} (${repairs.length})`, 80, y + 8);
  doc.text(`Combustible: ${formatQuetzales(totalFuelQ)} (${fuel.length})`, 140, y + 8);

  doc.setTextColor(220, 38, 38);
  doc.text(`TOTAL GASTOS OPERATIVOS DEL PERIODO: ${formatQuetzales(totalExpenseQ)}`, 18, y + 16);

  y += 30;

  // Detail Table
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('DESGLOSE DE ACTIVIDADES REGISTRADAS:', 14, y);
  y += 6;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);

  [...maintenances.map((m) => ({ date: m.date, plate: m.plate, desc: `Mantenimiento: ${m.title}`, cost: m.costQ })),
   ...repairs.map((r) => ({ date: r.date, plate: r.plate, desc: `Reparación: ${r.description}`, cost: r.costQ })),
   ...fuel.map((f) => ({ date: f.date, plate: f.plate, desc: `Combustible ${f.gasStation || ''}`, cost: f.amountQ }))
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .forEach((item) => {
      doc.setFont('helvetica', 'bold');
      doc.text(`${item.date} | [${item.plate}]`, 14, y);
      doc.setFont('helvetica', 'normal');
      doc.text(item.desc.slice(0, 80), 55, y);
      doc.setFont('helvetica', 'bold');
      doc.text(formatQuetzales(item.cost), pageWidth - 14, y, { align: 'right' });
      y += 6;

      if (y > 275) {
        doc.addPage();
        y = 20;
      }
    });

  doc.save(`MYG_Reporte_${startDate || 'Inicio'}_${endDate || 'Fin'}.pdf`);
}
