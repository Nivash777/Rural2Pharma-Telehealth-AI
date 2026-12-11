import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Calendar, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { patientNavItems } from '../../utils/patientNavItems';
import api from '../../api/client';

export default function BookAppointment() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('All');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];

  const fetchDoctors = async () => {
    try {
      const { data } = await api.get('/doctors', {
        params: { search, specialization },
      });
      setDoctors(data.doctors || []);
    } catch {
      setDoctors([]);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [specialization]);

  useEffect(() => {
    if (selectedDoctor && appointmentDate) {
      api
        .get('/appointments/booked-slots', {
          params: { doctorId: selectedDoctor._id, date: appointmentDate },
        })
        .then((res) => setBookedSlots(res.data.bookedSlots || []))
        .catch(() => setBookedSlots([]));
    } else {
      setBookedSlots([]);
    }
  }, [selectedDoctor, appointmentDate]);

  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedDoctor || !appointmentDate || !selectedTime) {
      setError('Please select a doctor, date, and available time slot.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/appointments', {
        doctorId: selectedDoctor._id,
        appointmentDate,
        appointmentTime: selectedTime,
        consultationMode: 'Video',
        symptoms,
      });
      setSuccess('Appointment booked successfully!');
      setTimeout(() => navigate('/patient/appointments'), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  const specializations = ['All', 'General Medicine', 'Dermatology', 'Pediatrics', 'Cardiology'];

  return (
    <DashboardLayout navItems={patientNavItems} title="Book Appointment">
      <div className="space-y-6">
        {/* Search & Filter */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchDoctors()}
              placeholder="Search doctor by name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <select
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            {specializations.map((spec) => (
              <option key={spec} value={spec}>
                {spec}
              </option>
            ))}
          </select>
          <button
            onClick={fetchDoctors}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
          >
            Search
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Doctor List */}
          <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
            {doctors.length === 0 ? (
              <div className="sm:col-span-2 bg-white rounded-2xl p-8 text-center border border-slate-200 text-slate-500 text-sm">
                No doctors found matching your criteria.
              </div>
            ) : (
              doctors.map((doc) => {
                const isSelected = selectedDoctor?._id === doc._id;
                return (
                  <div
                    key={doc._id}
                    onClick={() => {
                      setSelectedDoctor(doc);
                      setSelectedTime('');
                    }}
                    className={`bg-white rounded-2xl p-5 border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-emerald-600 ring-2 ring-emerald-500/20 shadow-md'
                        : 'border-slate-200 hover:border-emerald-300 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center">
                        {doc.fullName?.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-navy-900 text-sm">{doc.fullName}</h3>
                        <p className="text-xs font-semibold text-emerald-600">
                          {doc.specialization || 'General Medicine'}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500">
                      {doc.qualification || 'MBBS'} • {doc.experience || 0} yrs experience
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-sm font-bold text-navy-900">
                        Fee: ₹{doc.consultationFee || 0}
                      </span>
                      <span className="text-xs font-semibold text-emerald-600">
                        {isSelected ? 'Selected' : 'Select Doctor'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Booking Form */}
          <form
            onSubmit={handleBook}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 h-fit"
          >
            <h3 className="font-bold text-navy-900">Schedule Consultation</h3>
            {!selectedDoctor ? (
              <p className="text-sm text-slate-500">
                Select a doctor from the list to view available dates and time slots.
              </p>
            ) : (
              <>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                  <p className="text-sm font-bold text-navy-900">{selectedDoctor.fullName}</p>
                  <p className="text-xs text-emerald-700">
                    {selectedDoctor.specialization || 'General Medicine'} • ₹
                    {selectedDoctor.consultationFee || 0}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Appointment Date
                  </label>
                  <input
                    type="date"
                    min={today}
                    required
                    value={appointmentDate}
                    onChange={(e) => {
                      setAppointmentDate(e.target.value);
                      setSelectedTime('');
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                {appointmentDate && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-2 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Available Time Slots
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(selectedDoctor.availability?.timeSlots || []).map((slot) => {
                        const isBooked = bookedSlots.includes(slot);
                        const isPicked = selectedTime === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isBooked}
                            onClick={() => setSelectedTime(slot)}
                            className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-colors ${
                              isBooked
                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                                : isPicked
                                ? 'bg-emerald-600 text-white border-emerald-600 cursor-pointer'
                                : 'bg-white text-slate-700 border-slate-300 hover:border-emerald-500 cursor-pointer'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Symptoms / Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    placeholder="Briefly describe your reason for consultation..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                {error && (
                  <p className="text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                  </p>
                )}
                {success && (
                  <p className="text-xs text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 shrink-0" /> {success}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Booking...' : 'Confirm Appointment'}
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
