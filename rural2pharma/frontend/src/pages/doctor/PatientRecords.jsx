import { useEffect, useState } from 'react';
import { Users, FileText, Image as ImageIcon, Activity } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { doctorNavItems } from '../../utils/doctorNavItems';
import api from '../../api/client';

export default function PatientRecords() {
  const [patients, setPatients] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [records, setRecords] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Derive authorized patients from doctor's appointments
    api
      .get('/appointments')
      .then((res) => {
        const map = new Map();
        (res.data.appointments || []).forEach((a) => {
          if (a.patient && !map.has(a.patient._id)) {
            map.set(a.patient._id, a.patient);
          }
        });
        const list = Array.from(map.values());
        setPatients(list);
        if (list.length > 0) {
          setSelectedId(list[0]._id);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setLoading(true);
    api
      .get(`/doctors/me/patients/${selectedId}/records`)
      .then((res) => setRecords(res.data))
      .catch(() => setRecords(null))
      .finally(() => setLoading(false));
  }, [selectedId]);

  return (
    <DashboardLayout navItems={doctorNavItems} title="Patient Records">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm h-fit">
          <h2 className="font-bold text-navy-900 mb-3 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" />
            Authorized Patients
          </h2>
          {patients.length === 0 ? (
            <p className="text-xs text-slate-500">
              No patients associated with your appointments yet.
            </p>
          ) : (
            <div className="space-y-2">
              {patients.map((p) => (
                <button
                  key={p._id}
                  onClick={() => setSelectedId(p._id)}
                  className={`w-full text-left p-3 rounded-xl border text-sm transition-colors cursor-pointer ${
                    selectedId === p._id
                      ? 'bg-emerald-50 border-emerald-500 text-navy-900 font-semibold'
                      : 'bg-slate-50 border-slate-100 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <p>{p.fullName}</p>
                  <p className="text-xs text-slate-500 font-normal">
                    {p.age || '-'} yrs • {p.gender || '-'}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-6">
          {loading ? (
            <div className="bg-white rounded-2xl p-8 text-center text-slate-500 text-sm border border-slate-200">
              Loading patient records...
            </div>
          ) : !records ? (
            <div className="bg-white rounded-2xl p-8 text-center text-slate-500 text-sm border border-slate-200">
              Select an authorized patient to view their records.
            </div>
          ) : (
            <>
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <h3 className="font-bold text-navy-900 text-lg">{records.patient.fullName}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Age: {records.patient.age || '-'} • Gender: {records.patient.gender || '-'} •
                  Phone: {records.patient.phone}
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <h4 className="font-bold text-navy-900 text-sm mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600" /> Submitted Symptoms
                </h4>
                {records.symptoms.length === 0 ? (
                  <p className="text-xs text-slate-500">No symptom submissions.</p>
                ) : (
                  <div className="space-y-2">
                    {records.symptoms.map((s) => (
                      <div key={s._id} className="p-3 rounded-xl bg-slate-50 text-xs">
                        <p className="font-medium text-slate-800">{s.symptomsText}</p>
                        <p className="text-slate-500 mt-1">
                          Severity: {s.severity} • Duration: {s.duration || 'N/A'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <h4 className="font-bold text-navy-900 text-sm mb-3 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-emerald-600" /> Medical Image Uploads
                </h4>
                {records.images.length === 0 ? (
                  <p className="text-xs text-slate-500">No medical images uploaded.</p>
                ) : (
                  <div className="space-y-2">
                    {records.images.map((img) => (
                      <div
                        key={img._id}
                        className="p-3 rounded-xl bg-slate-50 text-xs flex justify-between items-center"
                      >
                        <div>
                          <p className="font-medium text-slate-800">{img.originalName}</p>
                          <p className="text-slate-500">{img.description || 'No description'}</p>
                        </div>
                        <span className="text-slate-500">{img.analysisStatus}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <h4 className="font-bold text-navy-900 text-sm mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-600" /> Previous Prescriptions
                </h4>
                {records.prescriptions.length === 0 ? (
                  <p className="text-xs text-slate-500">No previous prescriptions.</p>
                ) : (
                  <div className="space-y-2">
                    {records.prescriptions.map((rx) => (
                      <div key={rx._id} className="p-3 rounded-xl bg-slate-50 text-xs">
                        <p className="font-semibold text-navy-900">{rx.diagnosis}</p>
                        <p className="text-slate-500">
                          {new Date(rx.createdAt).toLocaleDateString()} • {rx.medicines.length}{' '}
                          medicines
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
