import { Link } from 'react-router-dom';
import Logo from '../common/Logo';

export default function Footer() {
  return (
    <footer className="bg-navy-900 text-slate-300 py-12 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <Logo light />
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            Rural2Pharma & TeleHealth AI bridges the healthcare gap for rural communities by
            connecting patients with qualified doctors through digital consultations, symptom
            reporting, and digital prescriptions.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3 text-sm">Platform</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><a href="/#about" className="hover:text-emerald-400">About Us</a></li>
            <li><a href="/#services" className="hover:text-emerald-400">Our Services</a></li>
            <li><a href="/#doctors" className="hover:text-emerald-400">Find Doctors</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3 text-sm">Access</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/login" className="hover:text-emerald-400">Login</Link></li>
            <li><Link to="/register/patient" className="hover:text-emerald-400">Patient Signup</Link></li>
            <li><Link to="/register/doctor" className="hover:text-emerald-400">Doctor Signup</Link></li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-navy-800 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} Rural2Pharma & TeleHealth AI. All rights reserved.</p>
        <p className="mt-2 sm:mt-0">Accessible Rural Healthcare Platform</p>
      </div>
    </footer>
  );
}
