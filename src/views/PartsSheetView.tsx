import React, { useState } from 'react';
import {
  Calculator,
  Plus,
  Trash2,
  Printer,
  FileDown,
  Save,
  Truck,
  RotateCcw,
  Layers,
  Sparkles,
} from 'lucide-react';
import { AppData, PartItem, PartsSheet } from '../types';
import { formatQuetzales } from '../utils/alertUtils';
import { exportPartsSheetPDF } from '../utils/pdfGenerator';
import { BrandingLogo } from '../components/BrandingLogo';

interface PartsSheetViewProps {
  data: AppData;
  onSavePartsSheet: (sheet: PartsSheet) => void;
  onDeletePartsSheet: (id: string) => void;
  onSelectVehicle: (plate: string) => void;
}

export const PartsSheetView: React.FC<PartsSheetViewProps> = ({
  data,
  onSavePartsSheet,
  onDeletePartsSheet,
  onSelectVehicle,
}) => {
  const [selectedPlate, setSelectedPlate] = useState<string>(data.vehicles[0]?.plate || '');
  const [sheetTitle, setSheetTitle] = useState<string>('Cotización y Hoja de Repuestos');
  const [provider, setProvider] = useState<string>('Distribuidora Repuestos Central');
  const [notes, setNotes] = useState<string>('Precios en Quetzales. Validez de oferta: 15 días.');

  // Spreadsheet table rows (2 mandatory columns: Nombre, Precio Q, with quantity & subtotal)
  const [rows, setRows] = useState<Array<{ id: string; name: string; quantity: number; unitPriceQ: number }>>([
    { id: '1', name: 'Filtro de Aceite Primario Heavy Duty', quantity: 1, unitPriceQ: 450.0 },
    { id: '2', name: 'Galón de Aceite Sintético 15W-40', quantity: 4, unitPriceQ: 320.0 },
    { id: '3', name: 'Juego de Pastillas de Freno Delanteras', quantity: 1, unitPriceQ: 780.0 },
    { id: '4', name: 'Filtro de Combustible Trampa de Agua', quantity: 1, unitPriceQ: 350.0 },
    { id: '5', name: 'Faja Serpentina del Alternador', quantity: 1, unitPriceQ: 290.0 },
  ]);

  const [savedSuccessMsg, setSavedSuccessMsg] = useState('');

  // Row operations
  const handleAddRow = () => {
    setRows([
      ...rows,
      {
        id: String(Date.now()),
        name: '',
        quantity: 1,
        unitPriceQ: 0,
      },
    ]);
  };

  const handleUpdateRow = (id: string, field: 'name' | 'quantity' | 'unitPriceQ', value: any) => {
    setRows(
      rows.map((row) => {
        if (row.id === id) {
          return {
            ...row,
            [field]: field === 'name' ? value : Number(value) || 0,
          };
        }
        return row;
      })
    );
  };

  const handleRemoveRow = (id: string) => {
    if (rows.length === 1) {
      alert('Debe conservar al menos una fila en la hoja de cálculo.');
      return;
    }
    setRows(rows.filter((r) => r.id !== id));
  };

  // Automatic Calculation of Total Sum in Quetzales
  const totalSumQ = rows.reduce((sum, r) => sum + (r.quantity || 1) * (r.unitPriceQ || 0), 0);

  const handleSaveToVehicle = () => {
    if (!selectedPlate) {
      alert('Por favor seleccione una placa vehicular para vincular esta hoja de repuestos.');
      return;
    }

    const partItems: PartItem[] = rows.map((r, i) => ({
      id: `p-${i + 1}`,
      name: r.name || 'Repuesto sin especificar',
      quantity: r.quantity || 1,
      unitPriceQ: r.unitPriceQ || 0,
      subtotalQ: (r.quantity || 1) * (r.unitPriceQ || 0),
    }));

    const sheet: PartsSheet = {
      id: 'parts-' + Date.now(),
      sheetNumber: `REP-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      plate: selectedPlate,
      title: sheetTitle || 'Hoja de Repuestos',
      date: new Date().toISOString().slice(0, 10),
      items: partItems,
      totalCostQ: totalSumQ,
      provider,
      notes,
      createdAt: new Date().toISOString(),
    };

    onSavePartsSheet(sheet);
    setSavedSuccessMsg(`¡Hoja de repuestos ${sheet.sheetNumber} guardada y vinculada a ${selectedPlate}!`);
    setTimeout(() => setSavedSuccessMsg(''), 4000);
  };

  const handleExportPDF = () => {
    const partItems: PartItem[] = rows.map((r, i) => ({
      id: `p-${i + 1}`,
      name: r.name || 'Repuesto sin especificar',
      quantity: r.quantity || 1,
      unitPriceQ: r.unitPriceQ || 0,
      subtotalQ: (r.quantity || 1) * (r.unitPriceQ || 0),
    }));

    const tempSheet: PartsSheet = {
      id: 'temp-' + Date.now(),
      sheetNumber: `REP-${new Date().getFullYear()}-COT`,
      plate: selectedPlate,
      title: sheetTitle,
      date: new Date().toISOString().slice(0, 10),
      items: partItems,
      totalCostQ: totalSumQ,
      provider,
      notes,
      createdAt: new Date().toISOString(),
    };

    const vehicle = data.vehicles.find((v) => v.plate === selectedPlate);
    exportPartsSheetPDF(tempSheet, vehicle);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6" id="parts-sheet-view-root">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Calculator className="w-6 h-6 text-red-500" />
            Hoja de Cálculo — Repuestos
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Tabla interactiva con cálculo automático de suma total en Quetzales (Q), vinculación por placa y exportación.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
          >
            <FileDown className="w-4 h-4 text-red-400" />
            <span>Exportar PDF</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-blue-400" />
            <span>Imprimir</span>
          </button>
          <button
            onClick={handleSaveToVehicle}
            className="flex items-center gap-1.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-red-900/30 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Guardar Vinculado a Placa</span>
          </button>
        </div>
      </div>

      {savedSuccessMsg && (
        <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs font-semibold flex items-center justify-between animate-fadeIn">
          <span>✓ {savedSuccessMsg}</span>
          <button onClick={() => setSavedSuccessMsg('')} className="text-emerald-400">✕</button>
        </div>
      )}

      {/* Spreadsheet Main Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        {/* Header Metadata Form */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 text-xs">
          <div>
            <label className="text-slate-400 font-semibold block mb-1">Vincular a Vehículo (Placa) *</label>
            <select
              value={selectedPlate}
              onChange={(e) => setSelectedPlate(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold outline-none focus:border-red-500"
            >
              {data.vehicles.map((v) => (
                <option key={v.plate} value={v.plate}>
                  {v.plate} — {v.brand} {v.model}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-400 font-semibold block mb-1">Título de la Hoja / Cotización</label>
            <input
              type="text"
              value={sheetTitle}
              onChange={(e) => setSheetTitle(e.target.value)}
              placeholder="Ej: Cotización Repuestos Mantenimiento Mayor"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-red-500 font-semibold"
            />
          </div>

          <div>
            <label className="text-slate-400 font-semibold block mb-1">Proveedor / Casa de Repuestos</label>
            <input
              type="text"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              placeholder="Ej: Distribuidora Automotriz Central"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white outline-none focus:border-red-500"
            />
          </div>
        </div>

        {/* The 2-Column Core Spreadsheet Table (Nombre del repuesto | Precio Quetzales Q) */}
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
          <table className="w-full text-xs text-left" id="parts-spreadsheet-table">
            <thead className="bg-slate-900 text-slate-300 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-3 w-12 text-center">#</th>
                <th className="p-3">1. Nombre del Repuesto</th>
                <th className="p-3 w-28 text-center">Cantidad</th>
                <th className="p-3 w-40 text-right">2. Precio Unitario (Q)</th>
                <th className="p-3 w-40 text-right">Subtotal (Q)</th>
                <th className="p-3 w-16 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {rows.map((row, index) => {
                const subtotal = (row.quantity || 1) * (row.unitPriceQ || 0);

                return (
                  <tr key={row.id} className="hover:bg-slate-900/50 transition-colors">
                    {/* Row index */}
                    <td className="p-2.5 text-center text-slate-500 font-mono text-[11px]">
                      {index + 1}
                    </td>

                    {/* Column 1: Nombre del repuesto */}
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) => handleUpdateRow(row.id, 'name', e.target.value)}
                        placeholder="Escriba nombre del repuesto o pieza..."
                        className="w-full bg-slate-900/80 border border-slate-700/80 hover:border-slate-600 focus:border-red-500 rounded px-2.5 py-1.5 text-xs text-white outline-none"
                      />
                    </td>

                    {/* Cantidad */}
                    <td className="p-2 text-center">
                      <input
                        type="number"
                        min="1"
                        value={row.quantity}
                        onChange={(e) => handleUpdateRow(row.id, 'quantity', e.target.value)}
                        className="w-20 bg-slate-900/80 border border-slate-700/80 focus:border-red-500 rounded px-2 py-1.5 text-xs text-center text-white outline-none font-mono"
                      />
                    </td>

                    {/* Column 2: Precio (Quetzales Q) */}
                    <td className="p-2 text-right">
                      <div className="relative inline-block w-full">
                        <span className="absolute left-2.5 top-1.5 text-slate-400 font-mono text-xs">Q</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={row.unitPriceQ || ''}
                          onChange={(e) => handleUpdateRow(row.id, 'unitPriceQ', e.target.value)}
                          placeholder="0.00"
                          className="w-full bg-slate-900/80 border border-slate-700/80 focus:border-red-500 rounded pl-7 pr-2 py-1.5 text-xs text-right text-emerald-400 font-mono font-bold outline-none"
                        />
                      </div>
                    </td>

                    {/* Subtotal */}
                    <td className="p-2 text-right font-mono font-bold text-white text-xs whitespace-nowrap">
                      {formatQuetzales(subtotal)}
                    </td>

                    {/* Delete row */}
                    <td className="p-2 text-center">
                      <button
                        onClick={() => handleRemoveRow(row.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 rounded hover:bg-slate-800 transition-colors"
                        title="Eliminar fila"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {/* Automatic Sum Total Footer Row */}
            <tfoot className="bg-slate-900/90 border-t-2 border-slate-700 font-bold">
              <tr>
                <td colSpan={3} className="p-4 text-left">
                  <button
                    onClick={handleAddRow}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-red-400" />
                    <span>Añadir Fila de Repuesto</span>
                  </button>
                </td>
                <td className="p-4 text-right text-xs uppercase tracking-wider text-slate-300">
                  SUMA TOTAL AUTOMÁTICA:
                </td>
                <td className="p-4 text-right font-mono text-base font-black text-emerald-400">
                  {formatQuetzales(totalSumQ)}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Notes */}
        <div>
          <label className="text-slate-400 font-semibold text-xs block mb-1">
            Condiciones de la Cotización / Garantía / Observaciones
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 outline-none focus:border-red-500"
          />
        </div>
      </div>

      {/* Saved Parts Sheets in Fleet History */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-red-500" />
          Hojas de Repuestos Guardadas en el Sistema ({data.partsSheets.length})
        </h3>

        {data.partsSheets.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            No hay hojas de repuestos guardadas en el historial. Guarde una nueva hoja arriba.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.partsSheets.map((ps) => {
              const vehicle = data.vehicles.find((v) => v.plate === ps.plate);

              return (
                <div
                  key={ps.id}
                  className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3 text-xs hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-red-400 text-xs">{ps.sheetNumber}</span>
                        <button
                          onClick={() => onSelectVehicle(ps.plate)}
                          className="font-mono font-bold bg-slate-800 px-2 py-0.5 rounded text-white text-[10px] hover:bg-red-600"
                        >
                          {ps.plate}
                        </button>
                      </div>
                      <h4 className="font-bold text-white text-sm mt-1">{ps.title}</h4>
                      <span className="text-[11px] text-slate-400">
                        {vehicle?.brand} {vehicle?.model} • {ps.date}
                      </span>
                    </div>

                    <div className="text-right">
                      <div className="font-mono font-black text-emerald-400 text-sm">
                        {formatQuetzales(ps.totalCostQ)}
                      </div>
                      <button
                        onClick={() => onDeletePartsSheet(ps.id)}
                        className="text-slate-500 hover:text-rose-400 p-1 mt-1"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-300">
                    <span className="text-slate-400">{ps.items.length} artículos incluidos: </span>
                    {ps.items.map((i) => i.name).slice(0, 3).join(', ')}
                    {ps.items.length > 3 && '...'}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                    <button
                      onClick={() => exportPartsSheetPDF(ps, vehicle)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-semibold flex items-center gap-1"
                    >
                      <FileDown className="w-3 h-3 text-red-400" />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
