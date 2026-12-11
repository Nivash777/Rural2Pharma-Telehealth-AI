import { useEffect, useState } from 'react';
import { Plus, Trash2, CheckCircle2, Download } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { doctorNavItems } from '../../utils/doctorNavItems';
import { downloadPrescriptionPDF } from '../../utils/pdfGenerator';
import api from '../../api/client';

export default function WritePrescription() {
  const [appointments, setAppointments] = useState([]);
  const [appointmentId, setAppointmentId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [medicines, setMedicines] = useState([
    { name: '', dosage: '', frequency: '', duration: '' },
  ]);
  const [advice, setAdvice] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedRx, setSavedRx] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/appointments')
      .then((res) => {
        const eligible = (res.data.appointments || []).filter((a) =>
          ['Confirmed', 'Completed'].includes(a.status)
        );
        setAppointments(eligible);
        if (eligible.length > 0) setAppointmentId(eligible[0]._id);
      })
      .catch(() => {});
  }, []);

  const addMedicine = () => {
    setMedicines([...medicines, { name: '', dosage: '', frequency: '', duration: '' }]);
  };

  const removeMedicine = (idx) => {
    if (medicines.length === 1) return;
    setMedicines(medicines.filter((_, i) => i !== idx));
  };

  const updateMedicine = (idx, field, value) => {
    const updated = [...medicines];
    updated[idx][field] = value;
    setMedicines(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSavedRx(null);
    setSaving(true);
    try {
      const { data } = await api.post('/prescriptions', {
        appointmentId,
        diagnosis,
        medicines,
        advice,
        followUpDate,
      });
      setSavedRx(data.prescription);
      setDiagnosis('');
      setMedicines([{ name: '', dosage: '', frequency: '', duration: '' }]);
      setAdvice('');
      setFollowUpDate('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create prescription');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout navItems={doctorNavItems} title="Write Prescription">
      <form
        onSubmit={handleSubmit}
        className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5"
      >
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Select Appointment
          </label>
          <select
            required
            value={appointmentId}
            onChange={(e) => setAppointmentId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            {appointments.length === 0 ? (
              <option value="">No confirmed or completed appointments</option>
            ) : (
              appointments.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.patient?.fullName} — {a.appointmentDate} ({a.appointmentTime})
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Diagnosis / Clinical Assessment
          </label>
          <textarea
            required
            rows={2}
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            placeholder="e.g., Acute Viral Upper Respiratory Infection"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-slate-700">Medicines</label>
            <button
              type="button"
              onClick={addMedicine}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Medicine
            </button>
          </div>

          {medicines.map((med, idx) => (
            <div
              key={idx}
              className="grid sm:grid-cols-5 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
            >
              <input
                required
                placeholder="Medicine name"
                value={med.name}
                onChange={(e) => updateMedicine(idx, 'name', e.target.value)}
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              />
              <input
                required
                placeholder="Dosage (500mg)"
                value={med.dosage}
                onChange={(e) => updateMedicine(idx, 'dosage', e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              />
              <input
                required
                placeholder="Freq (1-0-1)"
                value={med.frequency}
                onChange={(e) => updateMedicine(idx, 'frequency', e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              />
              <div className="flex gap-1">
                <input
                  required
                  placeholder="Duration (5d)"
                  value={med.duration}
                  onChange={(e) => updateMedicine(idx, 'duration', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                {medicines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMedicine(idx)}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Advice / Notes
            </label>
            <input
              value={advice}
              onChange={(e) => setAdvice(e.target.value)}
              placeholder="Rest, hydration, avoid cold drinks"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Follow-up Date
            </label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        {error && <p className="text-xs text-rose-600">{error}</p>}

        {savedRx && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Prescription saved to MongoDB!
            </span>
            <button
              type="button"
              onClick={() => downloadPrescriptionPDF(savedRx)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Download PDF
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={saving || appointments.length === 0}
          className="px-6 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Digital Prescription'}
        </button>
      </form>
    </DashboardLayout>
  );
}
