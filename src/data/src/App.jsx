import React, { useState, useEffect } from 'react';
import { initialStaff, initialCenters } from './data/initialData';

export default function App() {
  const [currentRole, setCurrentRole] = useState('SUPERVISOR'); // 'SECRETARIA' | 'TENS' | 'TM' | 'SUPERVISOR'
  const [activeTab, setActiveTab] = useState('flujo');

  // Carga con persistencia en LocalStorage
  const [staff, setStaff] = useState(() => {
    const saved = localStorage.getItem('citolab_staff');
    return saved ? JSON.parse(saved) : initialStaff;
  });

  const [centers, setCenters] = useState(() => {
    const saved = localStorage.getItem('citolab_centers');
    return saved ? JSON.parse(saved) : initialCenters;
  });

  const [batches, setBatches] = useState(() => {
    const saved = localStorage.getItem('citolab_batches');
    return saved ? JSON.parse(saved) : [
      {
        id: 'BATCH-2026-001',
        date: '2026-08-31',
        rangeFrom: 17088,
        rangeTo: 17097,
        totalQty: 10,
        assignedTM: 'FJ',
        assignedTENS: 'AV',
        stage: 'ENTREGADO_SECRETARIA',
        negatives: 0,
        positives: 0,
        positiveCodes: '',
        rsQty: 0,
        pathologistId: 'SV',
        miscellaneousCode: 'C26/399'
      }
    ];
  });

  // Guardar cambios automáticamente
  useEffect(() => {
    localStorage.setItem('citolab_staff', JSON.stringify(staff));
  }, [staff]);

  useEffect(() => {
    localStorage.setItem('citolab_centers', JSON.stringify(centers));
  }, [centers]);

  useEffect(() => {
    localStorage.setItem('citolab_batches', JSON.stringify(batches));
  }, [batches]);

  // Formulario nuevo lote Secretaría
  const [newBatch, setNewBatch] = useState({
    rangeFrom: '',
    rangeTo: '',
    assignedTM: 'FJ',
    assignedTENS: 'AV',
    miscellaneousCode: '',
    pathologistId: 'SV'
  });

  // Estado para edición/creación de centros en el panel Autosuficiente
  const [editingCenter, setEditingCenter] = useState(null);
  const [centerForm, setCenterForm] = useState({
    name: '',
    code: '',
    commune: '',
    email: '',
    hasCitations: false
  });

  const handleCreateBatch = (e) => {
    e.preventDefault();
    const from = parseInt(newBatch.rangeFrom, 10);
    const to = parseInt(newBatch.rangeTo, 10);
    if (!from || !to || to < from) return;

    const created = {
      id: `BATCH-${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString().split('T')[0],
      rangeFrom: from,
      rangeTo: to,
      totalQty: to - from + 1,
      assignedTM: newBatch.assignedTM,
      assignedTENS: newBatch.assignedTENS,
      stage: 'ENTREGADO_SECRETARIA',
      negatives: 0,
      positives: 0,
      positiveCodes: '',
      rsQty: 0,
      pathologistId: newBatch.pathologistId,
      miscellaneousCode: newBatch.miscellaneousCode
    };

    setBatches([created, ...batches]);
    setNewBatch({ rangeFrom: '', rangeTo: '', assignedTM: 'FJ', assignedTENS: 'AV', miscellaneousCode: '', pathologistId: 'SV' });
  };

  const updateBatchStage = (id, nextStage) => {
    setBatches(batches.map(b => b.id === id ? { ...b, stage: nextStage } : b));
  };

  const updateBatchResults = (id, negatives, positives, positiveCodes, rsQty) => {
    setBatches(batches.map(b => b.id === id ? {
      ...b,
      negatives: parseInt(negatives, 10) || 0,
      positives: parseInt(positives, 10) || 0,
      positiveCodes,
      rsQty: parseInt(rsQty, 10) || 0,
      stage: parseInt(positives, 10) > 0 ? 'EN_REVISION_PATOLOGO' : 'ESCANEADO'
    } : b));
  };

  const handleSaveCenter = (e) => {
    e.preventDefault();
    if (!centerForm.name || !centerForm.email) return;

    if (editingCenter) {
      setCenters(centers.map(c => c.id === editingCenter.id ? { ...c, ...centerForm } : c));
      setEditingCenter(null);
    } else {
      setCenters([...centers, { ...centerForm, id: Date.now() }]);
    }
    setCenterForm({ name: '', code: '', commune: '', email: '', hasCitations: false });
  };

  const startEditCenter = (center) => {
    setEditingCenter(center);
    setCenterForm({
      name: center.name,
      code: center.code,
      commune: center.commune,
      email: center.email,
      hasCitations: center.hasCitations || false
    });
    setActiveTab('admin');
  };

  const deleteCenter = (id) => {
    if (window.confirm('¿Seguro que deseas eliminar este centro?')) {
      setCenters(centers.filter(c => c.id !== id));
    }
  };

  // Cálculos estadísticos
  const totalPapLeidos = batches.reduce((acc, b) => acc + (b.negatives + b.positives), 0);
  const totalPositivos = batches.reduce((acc, b) => acc + b.positives, 0);
  const totalNegativos = batches.reduce((acc, b) => acc + b.negatives, 0);
  const totalRS = batches.reduce((acc, b) => acc + b.rsQty, 0);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-teal-500 flex items-center justify-center font-black text-slate-950 text-xl shadow-lg">
            C
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-wide">CITOLAB LIS</h1>
            <p className="text-xs text-slate-400">Sistema Operativo de Trazabilidad y Calidad Citológica</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-lg border border-slate-700">
          <span className="text-xs font-semibold px-2 text-slate-400">ROL ACTIVO:</span>
          {['SECRETARIA', 'TENS', 'TM', 'SUPERVISOR'].map((role) => (
            <button
              key={role}
              onClick={() => setCurrentRole(role)}
              className={`px-3 py-1 rounded text-xs font-bold transition-colors ${
                currentRole === role ? 'bg-teal-500 text-slate-950 shadow' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </header>

      {/* Tabs */}
      <nav className="bg-slate-850 border-b border-slate-800 px-6 py-2 flex gap-4 overflow-x-auto text-sm">
        {[
          { id: 'flujo', label: '📊 Flujo de Muestras (Pipeline)' },
          { id: 'centros', label: '✉️ Centros y Envíos' },
          { id: 'estadisticas', label: '📈 Estadísticas / Jefatura' },
          { id: 'admin', label: '⚙️ Configuración y Gestión de Centros' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-2 px-3 border-b-2 font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id ? 'border-teal-400 text-teal-300' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main className="p-6 max-w-7xl mx-auto space-y-6">
        
        {/* TAB 1: FLUJO DE MUESTRAS */}
        {activeTab === 'flujo' && (
          <div className="space-y-6">
            {(currentRole === 'SECRETARIA' || currentRole === 'SUPERVISOR') && (
              <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-lg">
                <h2 className="text-sm font-bold text-teal-400 uppercase tracking-wider mb-4">
                  1. Registro Inicial de Lote (Entrega por Secretaría)
                </h2>
                <form onSubmit={handleCreateBatch} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Rango Inicial</label>
                    <input
                      type="number"
                      placeholder="17088"
                      value={newBatch.rangeFrom}
                      onChange={(e) => setNewBatch({ ...newBatch, rangeFrom: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-teal-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Rango Final</label>
                    <input
                      type="number"
                      placeholder="17097"
                      value={newBatch.rangeTo}
                      onChange={(e) => setNewBatch({ ...newBatch, rangeTo: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-teal-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">TM Asignado</label>
                    <select
                      value={newBatch.assignedTM}
                      onChange={(e) => setNewBatch({ ...newBatch, assignedTM: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-teal-500 focus:outline-none"
                    >
                      {staff.tms.map((tm) => (
                        <option key={tm.id} value={tm.id}>{tm.id} - {tm.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">TENS Receptor</label>
                    <select
                      value={newBatch.assignedTENS}
                      onChange={(e) => setNewBatch({ ...newBatch, assignedTENS: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-teal-500 focus:outline-none"
                    >
                      {staff.tens.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Citología Miscelánea</label>
                    <input
                      type="text"
                      placeholder="C26/399"
                      value={newBatch.miscellaneousCode}
                      onChange={(e) => setNewBatch({ ...newBatch, miscellaneousCode: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-4 py-2 rounded text-sm transition-colors shadow"
                  >
                    + Entregar Lote
                  </button>
                </form>
              </div>
            )}

            {/* Listado de Rutina */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-lg">
              <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center">
                <h3 className="font-bold text-slate-200">Trazabilidad de Muestras en Tiempo Real</h3>
                <span className="text-xs text-slate-400">Total Lotes: {batches.length}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900/60 uppercase text-slate-400 font-semibold border-b border-slate-700">
                    <tr>
                      <th className="p-3">Fecha</th>
                      <th className="p-3">Rango PAP</th>
                      <th className="p-3">Cant.</th>
                      <th className="p-3">TM</th>
                      <th className="p-3">TENS</th>
                      <th className="p-3">Estado Actual</th>
                      <th className="p-3">Resultados TM</th>
                      <th className="p-3">Positivos / Patólogo</th>
                      <th className="p-3 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700">
                    {batches.map((batch) => (
                      <tr key={batch.id} className="hover:bg-slate-750/50">
                        <td className="p-3 font-mono">{batch.date}</td>
                        <td className="p-3 font-mono font-bold text-teal-300">{batch.rangeFrom} - {batch.rangeTo}</td>
                        <td className="p-3 font-bold">{batch.totalQty}</td>
                        <td className="p-3"><span className="bg-slate-700 px-2 py-0.5 rounded font-mono">{batch.assignedTM}</span></td>
                        <td className="p-3"><span className="bg-slate-700 px-2 py-0.5 rounded font-mono">{batch.assignedTENS}</span></td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase ${
                            batch.stage === 'ENTREGADO_SECRETARIA' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                            batch.stage === 'RECIBIDO_TENS' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                            batch.stage === 'EN_LECTURA_TM' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' :
                            batch.stage === 'EN_REVISION_PATOLOGO' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                            batch.stage === 'ESCANEADO' ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30' :
                            'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}>
                            {batch.stage.replaceAll('_', ' ')}
                          </span>
                        </td>
                        <td className="p-3">
                          {batch.stage === 'EN_LECTURA_TM' && (currentRole === 'TM' || currentRole === 'SUPERVISOR') ? (
                            <div className="flex gap-2">
                              <input
                                type="number"
                                placeholder="Neg"
                                className="w-12 bg-slate-900 border border-slate-600 rounded px-1 text-center"
                                defaultValue={batch.negatives || ''}
                                id={`neg-${batch.id}`}
                              />
                              <input
                                type="number"
                                placeholder="Pos"
                                className="w-12 bg-slate-900 border border-slate-600 rounded px-1 text-center"
                                defaultValue={batch.positives || ''}
                                id={`pos-${batch.id}`}
                              />
                              <input
                                type="text"
                                placeholder="Cód Pos (ej: 17084)"
                                className="w-28 bg-slate-900 border border-slate-600 rounded px-1 text-center"
                                defaultValue={batch.positiveCodes || ''}
                                id={`codes-${batch.id}`}
                              />
                              <button
                                onClick={() => {
                                  const neg = document.getElementById(`neg-${batch.id}`).value;
                                  const pos = document.getElementById(`pos-${batch.id}`).value;
                                  const codes = document.getElementById(`codes-${batch.id}`).value;
                                  updateBatchResults(batch.id, neg, pos, codes, 5);
                                }}
                                className="bg-teal-600 hover:bg-teal-500 text-white px-2 py-0.5 rounded font-bold"
                              >
                                Guardar
                              </button>
                            </div>
                          ) : (
                            <span className="font-mono text-slate-300">
                              Neg: {batch.negatives} | Pos: {batch.positives} | RS: {batch.rsQty}
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          {batch.positiveCodes ? (
                            <div className="text-rose-300 font-mono">
                              <p className="font-semibold">{batch.positiveCodes}</p>
                              <span className="text-[10px] text-slate-400">
                                Patólogo: {staff.pathologists.find(p => p.id === batch.pathologistId)?.name || batch.pathologistId}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-500">-</span>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          {batch.stage === 'ENTREGADO_SECRETARIA' && (currentRole === 'TENS' || currentRole === 'SUPERVISOR') && (
                            <button
                              onClick={() => updateBatchStage(batch.id, 'RECIBIDO_TENS')}
                              className="bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded text-xs font-semibold"
                            >
                              Confirmar Recepción
                            </button>
                          )}
                          {batch.stage === 'RECIBIDO_TENS' && (currentRole === 'TM' || currentRole === 'SUPERVISOR') && (
                            <button
                              onClick={() => updateBatchStage(batch.id, 'EN_LECTURA_TM')}
                              className="bg-indigo-600 hover:bg-indigo-500 text-white px-2 py-1 rounded text-xs font-semibold"
                            >
                              Comenzar Lectura
                            </button>
                          )}
                          {batch.stage === 'EN_REVISION_PATOLOGO' && (currentRole === 'SECRETARIA' || currentRole === 'SUPERVISOR') && (
                            <button
                              onClick={() => updateBatchStage(batch.id, 'ESCANEADO')}
                              className="bg-teal-600 hover:bg-teal-500 text-white px-2 py-1 rounded text-xs font-semibold"
                            >
                              Marcar Escaneado
                            </button>
                          )}
                          {batch.stage === 'ESCANEADO' && (currentRole === 'SECRETARIA' || currentRole === 'SUPERVISOR') && (
                            <button
                              onClick={() => updateBatchStage(batch.id, 'DESPACHADO')}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded text-xs font-semibold"
                            >
                              Despachar
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CENTROS Y ENVÍO DE CORREOS */}
        {activeTab === 'centros' && (
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <h2 className="text-lg font-bold text-teal-400">Directorio de Centros y Envío de Informes ({centers.length} Centros)</h2>
                <p className="text-xs text-slate-400">Presiona sobre el botón para abrir tu cliente de correo con los destinatarios ya cargados.</p>
              </div>
              <button
                onClick={() => setActiveTab('admin')}
                className="bg-slate-700 hover:bg-slate-600 text-white text-xs px-3 py-1.5 rounded font-bold transition-colors"
              >
                ⚙️ Modificar Centros / Correos
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 uppercase text-slate-400 border-b border-slate-700">
                  <tr>
                    <th className="p-3">Consultorio / Hospital</th>
                    <th className="p-3">Código</th>
                    <th className="p-3">Comuna</th>
                    <th className="p-3">Correos Registrados</th>
                    <th className="p-3 text-right">Acciones de Envío</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {centers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-750/50">
                      <td className="p-3 font-semibold text-slate-200">{c.name}</td>
                      <td className="p-3 font-mono">{c.code}</td>
                      <td className="p-3 font-mono">{c.commune}</td>
                      <td className="p-3 font-mono text-slate-400 max-w-xs truncate" title={c.email}>{c.email}</td>
                      <td className="p-3 text-right space-x-2 whitespace-nowrap">
                        <a
                          href={`mailto:${c.email}?subject=Entrega de Resultados PAP - ${c.name}&body=Estimados,%0D%0A%0D%0AAdjuntamos nómina e informes de resultados correspondientes a su centro.%0D%0A%0D%0ASaludos cordiales.`}
                          className="inline-block bg-teal-600 hover:bg-teal-500 text-white px-2.5 py-1 rounded font-semibold transition-colors"
                        >
                          📧 Enviar Resultados
                        </a>
                        {c.hasCitations && (
                          <a
                            href={`mailto:${c.email}?subject=CITACIONES PAP - ${c.name}&body=Estimados,%0D%0A%0D%0AAdjuntamos citaciones para seguimiento y control de pacientes.%0D%0A%0D%0ASaludos cordiales.`}
                            className="inline-block bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded font-semibold transition-colors"
                          >
                            📧 Enviar Citaciones
                          </a>
                        )}
                        <button
                          onClick={() => startEditCenter(c)}
                          className="text-slate-400 hover:text-white px-1 py-1"
                          title="Editar Centro"
                        >
                          ✏️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ESTADÍSTICAS */}
        {activeTab === 'estadisticas' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-800 border border-slate-700 p-5 rounded-xl">
                <p className="text-xs text-slate-400 uppercase font-semibold">Total PAP Leídos</p>
                <p className="text-3xl font-extrabold text-teal-400 mt-1">{totalPapLeidos}</p>
              </div>
              <div className="bg-slate-800 border border-slate-700 p-5 rounded-xl">
                <p className="text-xs text-slate-400 uppercase font-semibold">Total Negativos</p>
                <p className="text-3xl font-extrabold text-blue-400 mt-1">{totalNegativos}</p>
              </div>
              <div className="bg-slate-800 border border-slate-700 p-5 rounded-xl">
                <p className="text-xs text-slate-400 uppercase font-semibold">Total Positivos</p>
                <p className="text-3xl font-extrabold text-rose-400 mt-1">{totalPositivos}</p>
              </div>
              <div className="bg-slate-800 border border-slate-700 p-5 rounded-xl">
                <p className="text-xs text-slate-400 uppercase font-semibold">Supervisión / Rescreening</p>
                <p className="text-3xl font-extrabold text-amber-400 mt-1">{totalRS}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3">PAP por Tecnólogo Médico</h3>
                <div className="space-y-2 text-sm">
                  {staff.tms.map((tm) => {
                    const count = batches.filter(b => b.assignedTM === tm.id).reduce((acc, b) => acc + (b.negatives + b.positives), 0);
                    return (
                      <div key={tm.id} className="flex justify-between items-center bg-slate-900/60 p-3 rounded border border-slate-750">
                        <span className="font-semibold text-slate-300">{tm.name} ({tm.id})</span>
                        <span className="font-mono font-bold text-teal-400">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3">Derivaciones por Patólogo</h3>
                <div className="space-y-2 text-sm">
                  {staff.pathologists.map((pat) => {
                    const count = batches.filter(b => b.pathologistId === pat.id).reduce((acc, b) => acc + b.positives, 0);
                    return (
                      <div key={pat.id} className="flex justify-between items-center bg-slate-900/60 p-3 rounded border border-slate-750">
                        <span className="font-semibold text-slate-300">{pat.name} ({pat.id})</span>
                        <span className="font-mono font-bold text-rose-400">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PANEL AUTOSUFICIENTE Y GESTIÓN DE CENTROS */}
        {activeTab === 'admin' && (
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg space-y-6">
            <div>
              <h2 className="text-lg font-bold text-teal-400">Panel Autosuficiente: Centros y Parámetros</h2>
              <p className="text-xs text-slate-400 mt-1">
                Agrega o modifica los correos electrónicos y centros de salud sin necesidad de editar el código en GitHub.
              </p>
            </div>

            {/* Formulario de Alta / Edición de Centro */}
            <div className="bg-slate-900/80 p-4 rounded-lg border border-slate-700">
              <h3 className="text-sm font-bold text-teal-300 mb-3">
                {editingCenter ? `✏️ Modificar Centro: ${editingCenter.name}` : '➕ Agregar Nuevo Centro'}
              </h3>
              <form onSubmit={handleSaveCenter} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Nombre Consultorio / Hospital</label>
                  <input
                    type="text"
                    value={centerForm.name}
                    onChange={(e) => setCenterForm({ ...centerForm, name: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Código</label>
                  <input
                    type="text"
                    value={centerForm.code}
                    onChange={(e) => setCenterForm({ ...centerForm, code: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Comuna</label>
                  <input
                    type="text"
                    value={centerForm.commune}
                    onChange={(e) => setCenterForm({ ...centerForm, commune: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Correos (separados por coma)</label>
                  <input
                    type="text"
                    value={centerForm.email}
                    onChange={(e) => setCenterForm({ ...centerForm, email: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-3 py-1.5 rounded text-xs transition-colors flex-1"
                  >
                    {editingCenter ? 'Guardar Cambios' : 'Agregar'}
                  </button>
                  {editingCenter && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCenter(null);
                        setCenterForm({ name: '', code: '', commune: '', email: '', hasCitations: false });
                      }}
                      className="bg-slate-700 hover:bg-slate-600 text-white px-2 py-1.5 rounded text-xs"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Listado de Centros para Gestión Rápida */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-300">Centros Activos en el Sistema</h3>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-750 bg-slate-900/50 rounded border border-slate-750">
                {centers.map(c => (
                  <div key={c.id} className="p-2.5 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-200">{c.name}</span>
                      <span className="text-slate-500 ml-2 font-mono">({c.code})</span>
                      <p className="text-slate-400 font-mono text-[11px]">{c.email}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEditCenter(c)}
                        className="bg-slate-800 hover:bg-slate-700 text-teal-300 px-2 py-1 rounded"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => deleteCenter(c.id)}
                        className="bg-rose-900/40 hover:bg-rose-800/60 text-rose-300 px-2 py-1 rounded"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
