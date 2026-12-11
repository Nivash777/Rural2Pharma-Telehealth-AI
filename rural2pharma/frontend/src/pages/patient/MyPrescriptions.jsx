import { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { patientNavItems } from '../../utils/patientNavItems';
import { downloadPrescriptionPDF } from '../../utils/pdfGenerator';
import api from '../../api/client';

export default function MyPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/prescriptions')
      .then((res) => setPrescriptions(res.data.prescriptions || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout navItems={patientNavItems} title="My Prescriptions">
      {loading ? (
        <div className="bg-white rounded-2xl p-8 text-center text-slate-500 text-sm border border-slate-200">
          Loading prescriptions...
        </div>
      ) : prescriptions.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center text-slate-500 text-sm border border-slate-200">
          <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
          No digital prescriptions issued yet.
        </div>
      ) : (
        <div className="space-y-4">
          {prescriptions.map((rx) => (
            <div
              key={rx._id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-bold text-navy-900 text-lg">{rx.diagnosis}</h3>
                  <p className="text-xs text-slate-500">
                    Prescribed by <span className="font-semibold">{rx.doctor?.fullName}</span> (
                    {rx.doctor?.specialization || 'General Medicine'}) •{' '}
                    {new Date(rx.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => downloadPrescriptionPDF(rx)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {(rx.medicines || []).map((med, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="font-semibold text-sm text-navy-900">
                      {med.name} — {med.dosage}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {med.frequency} for {med.duration}
                    </p>
                  </div>
                ))}
              </div>

              {(rx.advice || rx.followUpDate) && (
                <div className="text-xs text-slate-600 pt-2 border-t border-slate-100 flex flex-wrap justify-between gap-2">
                  {rx.advice && <p><span className="font-semibold">Advice:</span> {rx.advice}</p>}
                  {rx.followUpDate && (
                    <p><span className="font-semibold">Follow-up:</span> {rx.followUpDate}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
