import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Video, XCircle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { patientNavItems } from '../../utils/patientNavItems';
import Badge from '../../components/common/Badge';
import api from '../../api/client';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAppointments = () => {
    setLoading(true);
    api
      .get('/appointments')
      .then((res) => setAppointments(res.data.appointments || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleCancel = async (id) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status: 'Cancelled' });
      loadAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to cancel appointment');
    }
  };

  return (
    <DashboardLayout navItems={patientNavItems} title="My Appointments">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-bold text-navy-900">All Appointments</h2>
          <Link
            to="/patient/book-appointment"
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
          >
            + Book New
          </Link>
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
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-bold text-navy-900">{appt.doctor?.fullName}</h3>
                    <Badge>{appt.status}</Badge>
                  </div>
                  <p className="text-xs text-emerald-700 font-medium mt-0.5">
                    {appt.doctor?.specialization || 'General Medicine'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {appt.appointmentDate} at {appt.appointmentTime} • Mode: {appt.consultationMode}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {appt.status === 'Confirmed' && (
                    <Link
                      to={`/consultation/${appt._id}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Join Video Call
                    </Link>
                  )}
                  {['Pending', 'Confirmed'].includes(appt.status) && (
                    <button
                      onClick={() => handleCancel(appt._id)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel
                    </button>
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
