import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  Video,
  FilePlus2,
  UserCog,
} from 'lucide-react';

export const doctorNavItems = [
  { label: 'Dashboard', to: '/doctor/dashboard', icon: LayoutDashboard },
  { label: 'Appointments', to: '/doctor/appointments', icon: CalendarCheck },
  { label: 'Patient Records', to: '/doctor/patient-records', icon: Users },
  { label: 'Video Consultations', to: '/doctor/consultations', icon: Video },
  { label: 'Write Prescription', to: '/doctor/write-prescription', icon: FilePlus2 },
  { label: 'My Profile', to: '/doctor/profile', icon: UserCog },
];
