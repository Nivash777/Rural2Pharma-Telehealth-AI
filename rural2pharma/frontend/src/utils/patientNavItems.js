import {
  LayoutDashboard,
  Bot,
  Upload,
  CalendarPlus,
  CalendarCheck,
  FileText,
  User,
} from 'lucide-react';

export const patientNavItems = [
  { label: 'Dashboard', to: '/patient/dashboard', icon: LayoutDashboard },
  { label: 'AI Health Assistant', to: '/patient/ai-assistant', icon: Bot },
  { label: 'Upload Medical Image', to: '/patient/upload-image', icon: Upload },
  { label: 'Book Appointment', to: '/patient/book-appointment', icon: CalendarPlus },
  { label: 'My Appointments', to: '/patient/appointments', icon: CalendarCheck },
  { label: 'My Prescriptions', to: '/patient/prescriptions', icon: FileText },
  { label: 'My Profile', to: '/patient/profile', icon: User },
];
