import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Video,
  Stethoscope,
  FileText,
  Upload,
  Bot,
  CalendarCheck,
  ShieldCheck,
  HeartPulse,
  ArrowRight,
  MapPin,
  Clock,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import api from '../api/client';

export default function LandingPage() {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    api
      .get('/doctors')
      .then((res) => setDoctors((res.data.doctors || []).slice(0, 3)))
      .catch(() => setDoctors([]));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* Hero Section */}
      <section
        id="home"
        className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-slate-50 py-16 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
              <HeartPulse className="w-4 h-4" />
              Rural2Pharma & TeleHealth AI
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-navy-900 leading-tight">
              Healthcare Within Everyone&apos;s Reach.
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed max-w-xl">
              Bringing accessible healthcare closer to rural communities through digital
              consultations, medical assistance, and connected doctors.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="#doctors"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
              >
                Find a Doctor
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                to="/register/patient"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-navy-900 text-white font-semibold hover:bg-navy-800 transition-colors shadow-sm"
              >
                Get Started
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Video className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-navy-900">Digital Teleconsultation</p>
                    <p className="text-xs text-slate-500">Connect with doctors from home</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  24/7 Access
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <Bot className="w-5 h-5 text-emerald-600 mb-2" />
                  <p className="font-semibold text-sm text-navy-900">Symptom Assistant</p>
                  <p className="text-xs text-slate-500 mt-1">Record symptoms for doctor review</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <FileText className="w-5 h-5 text-emerald-600 mb-2" />
                  <p className="font-semibold text-sm text-navy-900">Digital Prescriptions</p>
                  <p className="text-xs text-slate-500 mt-1">Downloadable PDF prescriptions</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About & Rural Challenges */}
      <section id="about" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-3 mb-12">
            <h2 className="text-3xl font-bold text-navy-900">
              Bridging the Rural Healthcare Gap
            </h2>
            <p className="text-slate-600">
              Rural communities often face long travel distances, limited specialist availability,
              and delayed medical guidance. Rural2Pharma brings essential care online.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: MapPin,
                title: 'Long Travel Distances',
                desc: 'Eliminate hours of travel for routine consultations and follow-ups.',
              },
              {
                icon: Clock,
                title: 'Delayed Care',
                desc: 'Submit symptoms and medical images early so doctors can review them promptly.',
              },
              {
                icon: ShieldCheck,
                title: 'Secure Medical Records',
                desc: 'Keep your appointments, images, and prescriptions organized in one place.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-md transition-shadow"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg text-navy-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-emerald-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-navy-900">How Rural2Pharma Works</h2>
            <p className="text-slate-600 mt-2">Simple steps from symptom reporting to prescription</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Create Account', desc: 'Register as a patient or doctor in seconds.' },
              { step: '02', title: 'Share Symptoms', desc: 'Describe symptoms or upload medical images.' },
              { step: '03', title: 'Book Consultation', desc: 'Pick an available doctor and time slot.' },
              { step: '04', title: 'Get Prescription', desc: 'Attend video call and download your PDF Rx.' },
            ].map((s) => (
              <div key={s.step} className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm">
                <span className="text-xs font-extrabold text-emerald-600 tracking-widest">
                  STEP {s.step}
                </span>
                <h3 className="font-bold text-navy-900 text-lg mt-2 mb-1">{s.title}</h3>
                <p className="text-sm text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-navy-900">Our Core Services</h2>
            <p className="text-slate-600 mt-2">Focused digital healthcare tools for patients and doctors</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Video, title: 'Video Consultations', desc: 'Real-time WebRTC video calls between patients and doctors.' },
              { icon: Bot, title: 'AI Health Assistant', desc: 'Structured symptom intake ready for Google Gemini AI integration.' },
              { icon: Upload, title: 'Medical Image Upload', desc: 'Securely upload skin or clinical images for doctor review.' },
              { icon: CalendarCheck, title: 'Smart Appointment Booking', desc: 'Real-time slot availability with double-booking prevention.' },
              { icon: FileText, title: 'Digital Prescriptions', desc: 'Doctors issue structured prescriptions downloadable as PDF.' },
              { icon: Stethoscope, title: 'Doctor Discovery', desc: 'Search doctors by name and specialization.' },
            ].map((srv) => (
              <div
                key={srv.title}
                className="p-6 rounded-2xl border border-slate-200 hover:border-emerald-300 transition-colors"
              >
                <srv.icon className="w-6 h-6 text-emerald-600 mb-3" />
                <h3 className="font-bold text-navy-900 mb-1">{srv.title}</h3>
                <p className="text-sm text-slate-600">{srv.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Doctors */}
      <section id="doctors" className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="text-3xl font-bold text-navy-900">Featured Doctors</h2>
              <p className="text-slate-600 mt-1">
                Qualified physicians ready to support rural communities
              </p>
            </div>
            <Link
              to="/register/patient"
              className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              Book an appointment <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {doctors.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 text-slate-500 text-sm">
              Doctors will appear here once registered or seeded in MongoDB.
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-lg">
                        {doc.fullName?.charAt(0) || 'D'}
                      </div>
                      <div>
                        <h3 className="font-bold text-navy-900">{doc.fullName}</h3>
                        <p className="text-xs font-semibold text-emerald-600">
                          {doc.specialization || 'General Medicine'}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mb-2">
                      {doc.qualification || 'MBBS'} • {doc.experience || 0} yrs exp
                    </p>
                    <p className="text-sm text-slate-600 line-clamp-2">
                      {doc.bio || 'Dedicated telehealth physician.'}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-bold text-navy-900">
                      ₹{doc.consultationFee || 0}
                    </span>
                    <Link
                      to="/login"
                      className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
