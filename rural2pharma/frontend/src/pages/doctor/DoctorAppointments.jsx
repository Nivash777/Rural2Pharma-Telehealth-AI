import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Video, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { doctorNavItems } from '../../utils/doctorNavItems';
import Badge from '../../components/common/Badge';
import api from '../../api/client';

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadAppointments = () => {
    setLoading(true);
    api
      .get('/appointments', { params: { status: statusFilter } })
      .then((res) => setAppointments(res.data.appointments || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAppointments();
  }, [statusFilter]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      loadAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  return (
    <DashboardLayout navItems={doctorNavItems} title="Appointments">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-navy-900">Appointment Requests</h2>
          <div className="flex gap-2">
            {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  statusFilter === s
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500 text-sm">Loading appointments...</div>
        ) : appointments.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">No appointments found.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {appointments.map((appt) => (
              <div
                key={appt._id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-bold text-navy-900">{appt.patient?.fullName}</h3>
                    <Badge>{appt.status}</Badge>
                  </div>
                  <p className="text-xs text-slate-500">
                    Age: {appt.patient?.age || '-'} • {appt.patient?.gender || '-'} •{' '}
                    {appt.appointmentDate} at {appt.appointmentTime}
                  </p>
                  {appt.symptoms && (
                    <p className="text-xs text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg inline-block mt-1">
                      <span className="font-semibold">Symptoms:</span> {appt.symptoms}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {appt.status === 'Pending' && (
                    <>
                      <button
                        onClick={() => updateStatus(appt._id, 'Confirmed')}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" /> Accept
                      </button>
                      <button
                        onClick={() => updateStatus(appt._id, 'Cancelled')}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </>
                  )}
                  {appt.status === 'Confirmed' && (
                    <>
                      <Link
                        to={`/consultation/${appt._id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                      >
                        <Video className="w-3.5 h-3.5" /> Start Consultation
                      </Link>
                      <button
                        onClick={() => updateStatus(appt._id, 'Completed')}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Completed
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
