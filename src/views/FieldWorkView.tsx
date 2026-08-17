import React, { useState } from 'react';
import {
  FileSignature,
  Printer,
  FileDown,
  Save,
  Trash2,
  Plus,
  Truck,
  User,
  Wrench,
  CheckCircle2,
} from 'lucide-react';
import { AppData, FieldWorkSheet, MaintenanceType } from '../types';
import { formatQuetzales } from '../utils/alertUtils';
import { SignaturePad } from '../components/SignaturePad';
import { exportFieldWorkSheetPDF } from '../utils/pdfGenerator';
import { BrandingLogo } from '../components/BrandingLogo';

interface FieldWorkViewProps {
  data: AppData;
  onSaveFieldWorkSheet: (sheet: FieldWorkSheet) => void;
  onDeleteFieldWorkSheet: (id: string) => void;
  onSelectVehicle: (plate: string) => void;
}

export const FieldWorkView: React.FC<FieldWorkViewProps> = ({
  data,
  onSaveFieldWorkSheet,
  onDeleteFieldWorkSheet,
  onSelectVehicle,
}) => {
  const initialPlate = data.vehicles[0]?.plate || '';
  const initialVehicle = data.vehicles[0];

  // Form State
  const [sheetNumber, setSheetNumber] = useState<string>(
    `TC-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`
  );
  const [plate, setPlate] = useState<string>(initialPlate);
  const [driverName, setDriverName] = useState<string>(initialVehicle?.driverAssigned || 'Carlos Mendoza');
  const [technicianName, setTechnicianName] = useState<string>('Edgar Villagrán (Técnico MYG)');
  const [maintenanceType, setMaintenanceType] = useState<any>('Preventivo');
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [odometerKm, setOdometerKm] = useState<number>(initialVehicle?.currentKm || 0);
  const [location, setLocation] = useState<string>('Predio Central MYG / Zona 12');
  const [workDone, setWorkDone] = useState<string>(
    'Inspección de 30 puntos de seguridad, revisión de niveles de refrigerante y aceite, calibración de presión de llantas, purga de tanques neumáticos y engrase general de crucetas.'
  );
  const [partsUsed, setPartsUsed] = useState<string>('1 Galón de refrigerante, 2 abrazaderas, 1 filtro.');
  const [totalCostQ, setTotalCostQ] = useState<number>(750.0);

  // Digital Signatures from Canvas
  const [driverSignature, setDriverSignature] = useState<string>('');
  const [technicianSignature, setTechnicianSignature] = useState<string>('');
  const [savedSuccessMsg, setSavedSuccessMsg] = useState('');

  const handlePlateChange = (newPlate: string) => {
    setPlate(newPlate);
    const v = data.vehicles.find((x) => x.plate === newPlate);
    if (v) {
      if (v.driverAssigned) setDriverName(v.driverAssigned);
      setOdometerKm(v.currentKm);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate || !driverName || !technicianName) {
      alert('Por favor complete los campos obligatorios: Placa, Chofer y Técnico.');
      return;
    }

    const sheet: FieldWorkSheet = {
      id: 'field-' + Date.now(),
      sheetNumber,
      plate,
      driverName,
      technicianName,
      maintenanceType,
      date,
      odometerKm: Number(odometerKm) || 0,
      location,
      workDone,
      partsUsed,
      totalCostQ: Number(totalCostQ) || 0,
      driverSignatureUrl: driverSignature,
      technicianSignatureUrl: technicianSignature,
      createdAt: new Date().toISOString(),
    };

    onSaveFieldWorkSheet(sheet);
    setSavedSuccessMsg(`¡Hoja de trabajo de campo ${sheet.sheetNumber} guardada exitosamente!`);
    setTimeout(() => setSavedSuccessMsg(''), 4000);

    // Generate new sheet number for next entry
    setSheetNumber(`TC-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
  };

  const handleExportPDF = () => {
    const currentSheet: FieldWorkSheet = {
      id: 'preview-' + Date.now(),
      sheetNumber,
      plate,
      driverName,
      technicianName,
      maintenanceType,
      date,
      odometerKm: Number(odometerKm) || 0,
      location,
      workDone,
      partsUsed,
      totalCostQ: Number(totalCostQ) || 0,
      driverSignatureUrl: driverSignature,
      technicianSignatureUrl: technicianSignature,
      createdAt: new Date().toISOString(),
    };

    const vehicle = data.vehicles.find((v) => v.plate === plate);
    exportFieldWorkSheetPDF(currentSheet, vehicle);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6" id="field-work-view-root">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <FileSignature className="w-6 h-6 text-red-500" />
            Hoja de Trabajo de Campo & Orden de Servicio
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Formulario con firma táctil digital del chofer y del técnico, vinculación al vehículo e impresión.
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
        </div>
      </div>

      {savedSuccessMsg && (
        <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs font-semibold flex items-center justify-between animate-fadeIn">
          <span>✓ {savedSuccessMsg}</span>
          <button onClick={() => setSavedSuccessMsg('')} className="text-emerald-400">✕</button>
        </div>
      )}

      {/* Main Form Sheet with Material 3 styling */}
      <form onSubmit={handleSave} className="space-y-6" id="field-work-main-form">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          {/* Header section of sheet */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <BrandingLogo size="sm" showText={false} />
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wide">
                  ORDEN DE SERVICIO Y TRABAJO DE CAMPO
                </h3>
                <span className="text-xs text-slate-400">
                  Control de Mantenimiento MYG • Control de Calidad
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-semibold">No. Hoja:</span>
              <input
                type="text"
                value={sheetNumber}
                onChange={(e) => setSheetNumber(e.target.value)}
                className="bg-slate-950 border border-red-500/80 rounded-lg px-3 py-1 text-xs font-mono font-black text-red-400 text-center w-36 outline-none"
              />
            </div>
          </div>

          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {/* Placa de la unidad */}
            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                1. Placa de la Unidad *
              </label>
              <select
                required
                value={plate}
                onChange={(e) => handlePlateChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold outline-none focus:border-red-500"
              >
                {data.vehicles.map((v) => (
                  <option key={v.plate} value={v.plate}>
                    {v.plate} — {v.brand} {v.model} ({v.currentKm.toLocaleString()} km)
                  </option>
                ))}
              </select>
            </div>

            {/* Nombre del Chofer */}
            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                2. Nombre del Chofer *
              </label>
              <input
                type="text"
                required
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                placeholder="Nombre y apellido del piloto"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>

            {/* Nombre del Técnico */}
            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                3. Nombre del Técnico / Mecánico *
              </label>
              <input
                type="text"
                required
                value={technicianName}
                onChange={(e) => setTechnicianName(e.target.value)}
                placeholder="Nombre del técnico responsable"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white outline-none focus:border-red-500 font-medium"
              />
            </div>

            {/* Tipo de Mantenimiento */}
            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                4. Tipo de Mantenimiento Realizado
              </label>
              <select
                value={maintenanceType}
                onChange={(e) => setMaintenanceType(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white outline-none focus:border-red-500"
              >
                <option value="Preventivo">Preventivo (Programado / Rutina)</option>
                <option value="Correctivo">Correctivo (Reparación de falla)</option>
                <option value="Predictivo">Predictivo (Análisis / Inspección)</option>
                <option value="Emergencia en Ruta">Emergencia en Ruta (Auxilio vial)</option>
                <option value="Servicio Rápido">Servicio Rápido de Campo</option>
              </select>
            </div>

            {/* Fecha de Mantenimiento */}
            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                5. Fecha de Mantenimiento *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white outline-none focus:border-red-500"
              />
            </div>

            {/* Kilometraje de la unidad */}
            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                6. Kilometraje Actual (km) *
              </label>
              <input
                type="number"
                required
                value={odometerKm}
                onChange={(e) => setOdometerKm(Number(e.target.value))}
                placeholder="184500"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono outline-none focus:border-red-500"
              />
            </div>

            {/* Ubicación / Predio */}
            <div className="sm:col-span-2">
              <label className="text-slate-300 font-semibold block mb-1">
                7. Lugar / Ubicación del Servicio
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ej: Predio Central, Km 85 Ruta al Atlántico, Taller Auxiliar..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white outline-none focus:border-red-500"
              />
            </div>

            {/* Costo Total en Q */}
            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                8. Costo Total del Servicio (Quetzales Q) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={totalCostQ || ''}
                onChange={(e) => setTotalCostQ(Number(e.target.value))}
                placeholder="0.00"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-emerald-400 font-mono font-bold text-sm outline-none focus:border-red-500"
              />
            </div>
          </div>

          {/* Description of Work Done */}
          <div>
            <label className="text-slate-300 font-semibold text-xs block mb-1">
              9. Detalle de Trabajos Realizados *
            </label>
            <textarea
              rows={3}
              required
              value={workDone}
              onChange={(e) => setWorkDone(e.target.value)}
              placeholder="Describa punto por punto el mantenimiento efectuado..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs text-white outline-none focus:border-red-500"
            />
          </div>

          {/* Parts Used */}
          <div>
            <label className="text-slate-300 font-semibold text-xs block mb-1">
              10. Repuestos y Materiales Utilizados
            </label>
            <input
              type="text"
              value={partsUsed}
              onChange={(e) => setPartsUsed(e.target.value)}
              placeholder="Ej: 1 Filtro de combustible Donaldson, 40 cuartos de 15W40, 2 abrazaderas..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-white outline-none focus:border-red-500"
            />
          </div>

          {/* FIRMAS DIGITALES TÁCTILES (Chofer y Técnico) */}
          <div className="border-t border-slate-800 pt-5">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <FileSignature className="w-4 h-4 text-red-500" />
              Firmas de Conformidad y Recepción Técnica
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Firma del Chofer */}
              <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                <SignaturePad
                  id="driver-signature"
                  label={`Firma del Chofer (${driverName || 'Piloto'})`}
                  subLabel="Firme aquí (pantalla táctil o ratón)"
                  initialSignatureUrl={driverSignature}
                  onSaveSignature={(dataUrl) => setDriverSignature(dataUrl)}
                />
              </div>

              {/* Firma del Técnico */}
              <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                <SignaturePad
                  id="technician-signature"
                  label={`Firma del Técnico (${technicianName || 'Mecánico'})`}
                  subLabel="Firme aquí (pantalla táctil o ratón)"
                  initialSignatureUrl={technicianSignature}
                  onSaveSignature={(dataUrl) => setTechnicianSignature(dataUrl)}
                />
              </div>
            </div>
          </div>

          {/* Save Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
            <div className="text-xs text-slate-400">
              * Los datos se guardan vinculados a la placa <strong className="text-white font-mono">{plate}</strong>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-red-900/30 transition-all cursor-pointer text-xs"
              >
                <Save className="w-4 h-4" />
                <span>Guardar Hoja de Campo</span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Historial de Hojas de Campo Realizadas */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <FileSignature className="w-5 h-5 text-red-500" />
            Historial de Hojas de Campo Guardadas ({data.fieldWorkSheets.length})
          </h3>
          <span className="text-xs text-slate-400 font-mono">Registro oficial MYG</span>
        </div>

        {data.fieldWorkSheets.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            No hay hojas de campo registradas aún. Guarde una nueva arriba.
          </div>
        ) : (
          <div className="space-y-3">
            {data.fieldWorkSheets.map((sheet) => {
              const vehicle = data.vehicles.find((v) => v.plate === sheet.plate);

              return (
                <div
                  key={sheet.id}
                  className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2 font-bold">
                      <span className="font-mono text-red-400">{sheet.sheetNumber}</span>
                      <button
                        onClick={() => onSelectVehicle(sheet.plate)}
                        className="font-mono bg-slate-800 px-2 py-0.5 rounded text-white text-[11px] hover:bg-red-600"
                      >
                        {sheet.plate}
                      </button>
                      <span className="text-slate-300 font-semibold">
                        {sheet.maintenanceType} — {vehicle?.brand} {vehicle?.model}
                      </span>
                    </div>

                    <p className="text-slate-300 leading-relaxed">{sheet.workDone}</p>

                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-400 pt-1">
                      <span>Fecha: <strong className="text-slate-200">{sheet.date}</strong></span>
                      <span>Chofer: <strong className="text-slate-200">{sheet.driverName}</strong></span>
                      <span>Técnico: <strong className="text-slate-200">{sheet.technicianName}</strong></span>
                      <span>Km: <strong className="text-slate-200 font-mono">{sheet.odometerKm.toLocaleString()} km</strong></span>
                      <span>Ubicación: <strong className="text-slate-200">{sheet.location}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:flex-col md:items-end gap-2 shrink-0 border-t md:border-t-0 pt-2 md:pt-0 border-slate-800">
                    <div className="font-mono font-black text-sm text-emerald-400">
                      {formatQuetzales(sheet.totalCostQ)}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => exportFieldWorkSheetPDF(sheet, vehicle)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-semibold flex items-center gap-1"
                        title="Exportar PDF"
                      >
                        <FileDown className="w-3 h-3 text-red-400" />
                        <span>PDF</span>
                      </button>

                      <button
                        onClick={() => onDeleteFieldWorkSheet(sheet.id)}
                        className="text-slate-400 hover:text-rose-400 p-1"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
