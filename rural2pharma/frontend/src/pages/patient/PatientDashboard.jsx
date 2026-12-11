import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  FileText,
  Bot,
  Upload,
  CalendarPlus,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { patientNavItems } from '../../utils/patientNavItems';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/common/Badge';
import api from '../../api/client';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({
    stats: {
      totalAppointments: 0,
      upcomingAppointments: 0,
      completedConsultations: 0,
      totalPrescriptions: 0,
    },
    upcomingAppointments: [],
    recentPrescriptions: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/patients/dashboard')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: 'Total Appointments', value: data.stats.totalAppointments, icon: CalendarCheck, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Upcoming Appointments', value: data.stats.upcomingAppointments, icon: Clock, color: 'text-amber-600 bg-amber-50' },
    { label: 'Completed Consultations', value: data.stats.completedConsultations, icon: CheckCircle2, color: 'text-sky-600 bg-sky-50' },
    { label: 'Recent Prescriptions', value: data.stats.totalPrescriptions, icon: FileText, color: 'text-navy-900 bg-slate-100' },
  ];

  return (
    <DashboardLayout navItems={patientNavItems} title="Patient Dashboard">
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-navy-900 to-navy-800 rounded-2xl p-6 text-white shadow-sm">
          <h2 className="text-2xl font-bold">Welcome back, {user?.fullName}</h2>
          <p className="text-slate-300 text-sm mt-1">
            Manage your consultations, submit symptoms, and access your digital prescriptions.
          </p>
        </div>

        {/* Stats */}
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

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-3 gap-4">
          <Link
            to="/patient/book-appointment"
            className="p-5 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center gap-3 shadow-sm"
          >
            <CalendarPlus className="w-6 h-6 shrink-0" />
            <div>
              <p className="font-bold text-sm">Book Appointment</p>
              <p className="text-xs text-emerald-100">Find a doctor &amp; schedule</p>
            </div>
          </Link>
          <Link
            to="/patient/ai-assistant"
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 transition-colors flex items-center gap-3 shadow-sm"
          >
            <Bot className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold text-sm text-navy-900">AI Health Assistant</p>
              <p className="text-xs text-slate-500">Describe &amp; submit symptoms</p>
            </div>
          </Link>
          <Link
            to="/patient/upload-image"
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 transition-colors flex items-center gap-3 shadow-sm"
          >
            <Upload className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold text-sm text-navy-900">Upload Medical Image</p>
              <p className="text-xs text-slate-500">Share clinical photos securely</p>
            </div>
          </Link>
        </div>

        {/* Upcoming Appointments & Recent Prescriptions */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-navy-900">Upcoming Appointments</h3>
              <Link to="/patient/appointments" className="text-xs font-semibold text-emerald-600">
                View all
              </Link>
            </div>
            {data.upcomingAppointments.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">No upcoming appointments scheduled.</p>
            ) : (
              <div className="space-y-3">
                {data.upcomingAppointments.map((appt) => (
                  <div
                    key={appt._id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold text-sm text-navy-900">
                        {appt.doctor?.fullName}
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

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-navy-900">Recent Prescriptions</h3>
              <Link to="/patient/prescriptions" className="text-xs font-semibold text-emerald-600">
                View all
              </Link>
            </div>
            {data.recentPrescriptions.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">No prescriptions issued yet.</p>
            ) : (
              <div className="space-y-3">
                {data.recentPrescriptions.map((rx) => (
                  <div
                    key={rx._id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold text-sm text-navy-900">{rx.diagnosis}</p>
                      <p className="text-xs text-slate-500">
                        By {rx.doctor?.fullName} • {new Date(rx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant="emerald">{rx.medicines?.length || 0} meds</Badge>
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
