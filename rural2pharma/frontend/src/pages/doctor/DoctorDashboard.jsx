import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Clock, CheckCircle2, Users } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { doctorNavItems } from '../../utils/doctorNavItems';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/common/Badge';
import api from '../../api/client';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({
    stats: {
      totalAppointments: 0,
      pendingRequests: 0,
      confirmedAppointments: 0,
      completedConsultations: 0,
    },
    todaysSchedule: [],
    recentRequests: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/doctors/me/dashboard')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: 'Total Appointments', value: data.stats.totalAppointments, icon: Users, color: 'text-navy-900 bg-slate-100' },
    { label: 'Pending Requests', value: data.stats.pendingRequests, icon: Clock, color: 'text-amber-600 bg-amber-50' },
    { label: 'Confirmed', value: data.stats.confirmedAppointments, icon: CalendarCheck, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Completed', value: data.stats.completedConsultations, icon: CheckCircle2, color: 'text-sky-600 bg-sky-50' },
  ];

  return (
    <DashboardLayout navItems={doctorNavItems} title="Doctor Dashboard">
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-navy-900 to-navy-800 rounded-2xl p-6 text-white shadow-sm">
          <h2 className="text-2xl font-bold">Welcome, {user?.fullName}</h2>
          <p className="text-slate-300 text-sm mt-1">
            {user?.specialization || 'Complete your specialization in My Profile'} • Manage
            appointments, consultations, and prescriptions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-4"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
                <card.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="text-2xl font-bold text-navy-900">
                  {loading ? '...' : card.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-navy-900">Today&apos;s Schedule</h3>
              <Link to="/doctor/appointments" className="text-xs font-semibold text-emerald-600">
                Manage all
              </Link>
            </div>
            {data.todaysSchedule.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">No appointments scheduled for today.</p>
            ) : (
              <div className="space-y-3">
                {data.todaysSchedule.map((appt) => (
                  <div
                    key={appt._id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold text-sm text-navy-900">
                        {appt.patient?.fullName}
                      </p>
                      <p className="text-xs text-slate-500">{appt.appointmentTime}</p>
                    </div>
                    <Badge>{appt.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-navy-900">Recent Patient Requests</h3>
              <Link to="/doctor/appointments" className="text-xs font-semibold text-emerald-600">
                Review all
              </Link>
            </div>
            {data.recentRequests.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">No pending appointment requests.</p>
            ) : (
              <div className="space-y-3">
                {data.recentRequests.map((appt) => (
                  <div
                    key={appt._id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold text-sm text-navy-900">
                        {appt.patient?.fullName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {appt.appointmentDate} at {appt.appointmentTime}
                      </p>
                    </div>
                    <Badge>{appt.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
