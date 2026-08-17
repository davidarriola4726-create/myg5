import React, { useState } from 'react';
import {
  Truck,
  Plus,
  Search,
  Filter,
  ArrowRight,
  Edit2,
  Trash2,
  Car,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Gauge,
  User,
  Hash,
} from 'lucide-react';
import { AppData, Vehicle } from '../types';
import { calculateServiceAlert } from '../utils/alertUtils';

interface VehiclesViewProps {
  data: AppData;
  onSelectVehicle: (plate: string) => void;
  onSaveVehicle: (vehicle: Vehicle) => void;
  onDeleteVehicle: (plate: string) => void;
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
}

export const VehiclesView: React.FC<VehiclesViewProps> = ({
  data,
  onSelectVehicle,
  onSaveVehicle,
  onDeleteVehicle,
  isAddModalOpen,
  setIsAddModalOpen,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Vehicle>>({
    plate: '',
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    currentKm: 0,
    vehicleType: 'Camión',
    color: '',
    engineNumber: '',
    vin: '',
    driverAssigned: '',
    status: 'Activo',
    notes: '',
  });

  const handleOpenAddModal = (vehicleToEdit?: Vehicle) => {
    if (vehicleToEdit) {
      setEditingVehicle(vehicleToEdit);
      setFormData({ ...vehicleToEdit });
    } else {
      setEditingVehicle(null);
      setFormData({
        plate: '',
        brand: '',
        model: '',
        year: new Date().getFullYear(),
        currentKm: 0,
        vehicleType: 'Camión',
        color: '',
        engineNumber: '',
        vin: '',
        driverAssigned: '',
        status: 'Activo',
        notes: '',
      });
    }
    setIsAddModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.plate?.trim() || !formData.brand?.trim() || !formData.model?.trim()) {
      alert('Por favor complete los campos obligatorios: Placa, Marca y Modelo.');
      return;
    }

    const plateFormatted = formData.plate.trim().toUpperCase();

    // Check duplicate if new
    if (!editingVehicle && data.vehicles.some((v) => v.plate === plateFormatted)) {
      alert(`La placa ${plateFormatted} ya se encuentra registrada en el sistema.`);
      return;
    }

    const vehicleToSave: Vehicle = {
      plate: plateFormatted,
      brand: formData.brand.trim(),
      model: formData.model.trim(),
      year: Number(formData.year) || new Date().getFullYear(),
      currentKm: Number(formData.currentKm) || 0,
      vehicleType: (formData.vehicleType as any) || 'Camión',
      color: formData.color?.trim() || '',
      engineNumber: formData.engineNumber?.trim() || '',
      vin: formData.vin?.trim() || '',
      driverAssigned: formData.driverAssigned?.trim() || '',
      status: (formData.status as any) || 'Activo',
      notes: formData.notes?.trim() || '',
      createdAt: editingVehicle ? editingVehicle.createdAt : new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    onSaveVehicle(vehicleToSave);
    setIsAddModalOpen(false);
  };

  const filteredVehicles = data.vehicles.filter((v) => {
    const matchesSearch =
      v.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (v.driverAssigned && v.driverAssigned.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType = filterType === 'all' || v.vehicleType === filterType;
    const matchesStatus = filterStatus === 'all' || v.status === filterStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-6" id="vehicles-view-root">
      {/* Header with Title and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Truck className="w-6 h-6 text-red-500" />
            Gestión de Vehículos por Placa Única
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Cada vehículo cuenta con su subcarpeta de historial de reparaciones, cambios y mantenimientos.
          </p>
        </div>

        <button
          id="btn-add-new-vehicle-main"
          onClick={() => handleOpenAddModal()}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-red-900/30 transition-all active:scale-95 cursor-pointer text-xs sm:text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Nuevo Vehículo</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por placa, marca, modelo o chofer..."
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg pl-9 pr-4 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300">
            <Filter className="w-3.5 h-3.5 text-red-400" />
            <span>Tipo:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-transparent text-white text-xs outline-none cursor-pointer"
            >
              <option value="all">Todos los Tipos</option>
              <option value="Cabezal">Cabezal</option>
              <option value="Camión">Camión</option>
              <option value="Pickup">Pickup</option>
              <option value="Sedán">Sedán</option>
              <option value="Van">Van</option>
              <option value="Motocicleta">Motocicleta</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300">
            <span>Estado:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-transparent text-white text-xs outline-none cursor-pointer"
            >
              <option value="all">Todos los Estados</option>
              <option value="Activo">Activo</option>
              <option value="En Taller">En Taller</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </div>
        </div>
      </div>

      {/* Vehicles Grid */}
      {filteredVehicles.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
          <Car className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-base font-semibold text-white">No se encontraron vehículos</p>
          <p className="text-xs mt-1">Pruebe ajustando los filtros o registre un nuevo vehículo en la flota.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="vehicles-card-grid">
          {filteredVehicles.map((vehicle) => {
            const vehicleServices = data.scheduledServices.filter((s) => s.plate === vehicle.plate);
            const redServices = vehicleServices.filter((s) => calculateServiceAlert(s, vehicle).status === 'red');
            const yellowServices = vehicleServices.filter((s) => calculateServiceAlert(s, vehicle).status === 'yellow');

            const vehicleRepairs = data.repairs.filter((r) => r.plate === vehicle.plate);
            const vehicleChanges = data.componentChanges.filter((c) => c.plate === vehicle.plate);
            const vehicleMaintenances = data.maintenances.filter((m) => m.plate === vehicle.plate);

            return (
              <div
                key={vehicle.plate}
                id={`vehicle-card-${vehicle.plate}`}
                className="bg-slate-900 border border-slate-800 hover:border-red-500/60 rounded-2xl p-5 transition-all shadow-md hover:shadow-xl flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar: Plate Badge & Status */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-black px-3 py-1 rounded-lg bg-red-600 text-white tracking-widest shadow-md">
                        {vehicle.plate}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                          vehicle.status === 'Activo'
                            ? 'bg-emerald-950/70 text-emerald-400 border-emerald-800/60'
                            : vehicle.status === 'En Taller'
                            ? 'bg-amber-950/70 text-amber-400 border-amber-800/60'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {vehicle.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        title="Editar Datos"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenAddModal(vehicle);
                        }}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        title="Eliminar Vehículo"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (
                            confirm(
                              `¿Está seguro de eliminar el vehículo ${vehicle.plate}? Se borrará también su historial.`
                            )
                          ) {
                            onDeleteVehicle(vehicle.plate);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-md transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Vehicle Identity */}
                  <div className="space-y-1 mb-4">
                    <h3 className="text-base font-bold text-white group-hover:text-red-400 transition-colors">
                      {vehicle.brand} {vehicle.model} ({vehicle.year})
                    </h3>
                    <div className="text-xs text-slate-400 flex items-center gap-2">
                      <span className="bg-slate-800/80 px-2 py-0.5 rounded text-slate-300 font-medium">
                        {vehicle.vehicleType}
                      </span>
                      {vehicle.color && <span>Color: {vehicle.color}</span>}
                    </div>
                  </div>

                  {/* Key Stats Bar */}
                  <div className="grid grid-cols-2 gap-2 p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 text-xs mb-4">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Kilometraje Actual</span>
                      <span className="font-mono font-bold text-white text-sm flex items-center gap-1">
                        <Gauge className="w-3.5 h-3.5 text-red-400" />
                        {vehicle.currentKm.toLocaleString()} km
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[10px]">Chofer Asignado</span>
                      <span className="font-medium text-slate-200 truncate block text-xs flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-400 shrink-0" />
                        {vehicle.driverAssigned || 'Sin asignar'}
                      </span>
                    </div>
                  </div>

                  {/* Summary of histories */}
                  <div className="text-[11px] text-slate-400 space-y-1 border-t border-slate-800/80 pt-3 mb-4">
                    <div className="flex justify-between">
                      <span>Mantenimientos e Historial:</span>
                      <span className="text-slate-200 font-semibold">
                        {vehicleMaintenances.length + vehicleRepairs.length + vehicleChanges.length} registros
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Alertas de Servicios:</span>
                      <div className="flex items-center gap-2 font-semibold">
                        {redServices.length > 0 && (
                          <span className="text-rose-400 flex items-center gap-0.5">
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                            {redServices.length} Vencidos
                          </span>
                        )}
                        {yellowServices.length > 0 && (
                          <span className="text-amber-400 flex items-center gap-0.5">
                            <span className="w-2 h-2 rounded-full bg-amber-400" />
                            {yellowServices.length} Próximos
                          </span>
                        )}
                        {redServices.length === 0 && yellowServices.length === 0 && (
                          <span className="text-emerald-400 flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" /> Al Día
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Open Subfolder Button */}
                <button
                  id={`btn-open-dossier-${vehicle.plate}`}
                  onClick={() => onSelectVehicle(vehicle.plate)}
                  className="w-full bg-slate-800 hover:bg-red-600 text-slate-200 hover:text-white font-bold py-2.5 px-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 text-xs cursor-pointer shadow-sm"
                >
                  <span>Abrir Ficha / Subcarpeta de {vehicle.plate}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Vehicle Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Truck className="w-5 h-5 text-red-500" />
                {editingVehicle ? `Editar Vehículo ${editingVehicle.plate}` : 'Registrar Nuevo Vehículo'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4" id="vehicle-form-modal">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Placa */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Placa Única (ID) *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!!editingVehicle}
                    value={formData.plate}
                    onChange={(e) => setFormData({ ...formData, plate: e.target.value.toUpperCase() })}
                    placeholder="Ej: C-104BXZ, P-890KLT"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white uppercase focus:border-red-500 outline-none disabled:opacity-50 font-mono font-bold"
                  />
                </div>

                {/* Tipo de Vehículo */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Tipo de Vehículo
                  </label>
                  <select
                    value={formData.vehicleType}
                    onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-red-500 outline-none"
                  >
                    <option value="Cabezal">Cabezal (Tractocamión)</option>
                    <option value="Camión">Camión</option>
                    <option value="Pickup">Pickup</option>
                    <option value="Sedán">Sedán</option>
                    <option value="Van">Van / Microbús</option>
                    <option value="Motocicleta">Motocicleta</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                {/* Marca */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Marca *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    placeholder="Ej: Freightliner, Hino, Toyota, Isuzu"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-red-500 outline-none"
                  />
                </div>

                {/* Modelo */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Modelo *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    placeholder="Ej: Cascadia, 500 Series, Hilux"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-red-500 outline-none"
                  />
                </div>

                {/* Año */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Año</label>
                  <input
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                    placeholder="2022"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-red-500 outline-none"
                  />
                </div>

                {/* Kilometraje Actual */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Kilometraje Actual (km) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.currentKm}
                    onChange={(e) => setFormData({ ...formData, currentKm: Number(e.target.value) })}
                    placeholder="Ej: 145000"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-red-500 outline-none font-mono"
                  />
                </div>

                {/* Chofer Asignado */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Chofer / Operador Asignado
                  </label>
                  <input
                    type="text"
                    value={formData.driverAssigned}
                    onChange={(e) => setFormData({ ...formData, driverAssigned: e.target.value })}
                    placeholder="Nombre del chofer"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-red-500 outline-none"
                  />
                </div>

                {/* Estado */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Estado</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-red-500 outline-none"
                  >
                    <option value="Activo">Activo</option>
                    <option value="En Taller">En Taller</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>

                {/* Color */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Color</label>
                  <input
                    type="text"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    placeholder="Ej: Blanco, Rojo"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-red-500 outline-none"
                  />
                </div>

                {/* Número de Motor / VIN */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    No. Motor / VIN (Opcional)
                  </label>
                  <input
                    type="text"
                    value={formData.engineNumber}
                    onChange={(e) => setFormData({ ...formData, engineNumber: e.target.value })}
                    placeholder="No. Motor o Chasis"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-red-500 outline-none"
                  />
                </div>
              </div>

              {/* Notas */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Observaciones / Ruta
                </label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Detalles sobre rutas habituales, condiciones o accesorios..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-red-500 outline-none"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-red-900/30"
                >
                  {editingVehicle ? 'Actualizar Vehículo' : 'Guardar Vehículo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
