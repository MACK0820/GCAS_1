import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { BookAppointment } from '../components/BookAppointment';
import { AppointmentCard } from '../components/AppointmentCard';
import { StatsCard } from '../components/StatsCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { AppointmentCardSkeleton } from '../components/AppointmentCardSkeleton';
import { ProfileField } from '../components/ProfileField';
import { getCurrentUser, logout } from '../lib/auth';
import { Appointment } from '../lib/mockData';
import { useAppointments } from '../hooks/useAppointments';
import { useStatistics } from '../hooks/useStatistics';
import { updateAppointment } from '../services/api';
import { getYearLabel } from '../utils/formatters';
import { toast } from 'sonner';
import { Calendar, CalendarPlus, X, User, LogOut, Menu, GraduationCap, Phone, MapPin, BookOpen, Edit, Key, ChevronRight, Shield, RefreshCw, ClipboardList, Brain } from 'lucide-react';
import tipLogo from 'figma:asset/533e5016e382e29720003ce7187922b0e2d633c3.png';

export function StudentDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getCurrentUser());

  // Data fetching hooks
  const { appointments, loading: appointmentsLoading, error: appointmentsError, refresh: refreshAppointments } = useAppointments({
    studentId: user?.id,
    autoRefresh: true,
    refreshInterval: 3000,
  });
  const { statistics, loading: statsLoading } = useStatistics({
    studentId: user?.id,
  });

  // UI state
  const [showBooking, setShowBooking] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showProfilePanel, setShowProfilePanel] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'all'>('upcoming');

  // Form data
  const [editFormData, setEditFormData] = useState({
    contactNumber: user?.contactNumber || '',
    address: user?.address || '',
    guardianName: user?.guardianName || '',
    guardianContact: user?.guardianContact || '',
  });
  const [passwordData, setPasswordData] = useState({ current: '', newPass: '', confirm: '' });
  const [rescheduleDialog, setRescheduleDialog] = useState<{ open: boolean; appointment: Appointment | null }>({ open: false, appointment: null });
  const [rescheduleData, setRescheduleData] = useState({ date: '', timeSlot: '' });

  const timeSlots = [
    '08:00 AM - 09:00 AM',
    '09:00 AM - 10:00 AM',
    '10:00 AM - 11:00 AM',
    '11:00 AM - 12:00 PM',
    '01:00 PM - 02:00 PM',
    '02:00 PM - 03:00 PM',
    '03:00 PM - 04:00 PM',
    '04:00 PM - 05:00 PM',
  ];

  const canReschedule = (appointment: Appointment) => {
    if (appointment.status !== 'pending' && appointment.status !== 'confirmed') {
      return false;
    }

    // Check reschedule limit (max 3 times)
    const rescheduleCount = appointment.rescheduleCount || 0;
    if (rescheduleCount >= 3) {
      return false;
    }

    const appointmentDate = new Date(appointment.date);
    const [startTime] = appointment.timeSlot.split(' - ');
    const [hours, minutes] = startTime.split(':');
    const period = startTime.includes('PM') ? 'PM' : 'AM';
    let hour = parseInt(hours);
    if (period === 'PM' && hour !== 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;
    appointmentDate.setHours(hour, parseInt(minutes.replace(/[^0-9]/g, '')), 0, 0);

    const now = new Date();
    const threeHoursFromNow = new Date(now.getTime() + 3 * 60 * 60 * 1000);

    return appointmentDate > threeHoursFromNow;
  };

  const getRescheduleMessage = (appointment: Appointment) => {
    const rescheduleCount = appointment.rescheduleCount || 0;
    if (rescheduleCount >= 3) {
      return 'Maximum reschedule limit reached (3 times)';
    }

    const appointmentDate = new Date(appointment.date);
    const [startTime] = appointment.timeSlot.split(' - ');
    const [hours, minutes] = startTime.split(':');
    const period = startTime.includes('PM') ? 'PM' : 'AM';
    let hour = parseInt(hours);
    if (period === 'PM' && hour !== 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;
    appointmentDate.setHours(hour, parseInt(minutes.replace(/[^0-9]/g, '')), 0, 0);

    const now = new Date();
    const threeHoursFromNow = new Date(now.getTime() + 3 * 60 * 60 * 1000);

    if (appointmentDate <= threeHoursFromNow) {
      return 'Cannot reschedule within 3 hours of appointment';
    }

    return '';
  };

  const handleReschedule = async () => {
    if (!rescheduleData.date || !rescheduleData.timeSlot || !rescheduleDialog.appointment) {
      toast.error('Please select a new date and time.');
      return;
    }

    // Check if selected date is in the past
    const selectedDate = new Date(rescheduleData.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      toast.error('Cannot reschedule to a past date.');
      return;
    }

    // Check if selected date is Sunday (0) or Monday (1)
    const day = selectedDate.getDay();
    if (day === 0 || day === 1) {
      toast.error('Appointments are not available on Sundays and Mondays.');
      return;
    }

    // Check if rescheduling to today with a past time
    if (selectedDate.toDateString() === new Date().toDateString()) {
      const currentHour = new Date().getHours();
      const currentMinute = new Date().getMinutes();

      // Extract start time from slot
      const startTime = rescheduleData.timeSlot.split(' - ')[0];
      const [time, period] = startTime.split(' ');
      const [hours, minutes] = time.split(':').map(Number);

      // Convert to 24-hour format
      let slotHour = hours;
      if (period === 'PM' && hours !== 12) slotHour += 12;
      if (period === 'AM' && hours === 12) slotHour = 0;

      // Compare with current time (add 3-hour buffer)
      const slotTime = slotHour * 60 + minutes;
      const currentTime = currentHour * 60 + currentMinute + 180; // 3 hours in minutes

      if (slotTime <= currentTime) {
        toast.error('Cannot reschedule to a past time or within 3 hours from now.');
        return;
      }
    }

    try {
      const currentCount = rescheduleDialog.appointment.rescheduleCount || 0;

      // API call to update appointment
      await updateAppointment(rescheduleDialog.appointment.id, {
        date: rescheduleData.date,
        timeSlot: rescheduleData.timeSlot,
        rescheduleCount: currentCount + 1,
      });

      refreshAppointments();
      setRescheduleDialog({ open: false, appointment: null });
      setRescheduleData({ date: '', timeSlot: '' });

      const newCount = currentCount + 1;
      const remaining = 3 - newCount;
      toast.success(`Appointment rescheduled successfully! (${remaining} reschedule${remaining !== 1 ? 's' : ''} remaining)`);
    } catch (error) {
      toast.error('Failed to reschedule appointment. Please try again.');
    }
  };

  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/');
      return;
    }
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully.');
    navigate('/');
  };

  const handleContactChange = (field: string, val: string) => {
    const filtered = val.replace(/[^0-9]/g, '').slice(0, 11);
    setEditFormData({ ...editFormData, [field]: filtered });
  };

  const handleSaveProfile = () => {
    if (editFormData.contactNumber && editFormData.contactNumber.length !== 11) {
      toast.error('Contact number must be exactly 11 digits');
      return;
    }
    if (editFormData.guardianContact && editFormData.guardianContact.length !== 11) {
      toast.error('Guardian contact must be exactly 11 digits');
      return;
    }
    const updatedUser = {
      ...user,
      contactNumber: editFormData.contactNumber,
      address: editFormData.address,
      guardianName: editFormData.guardianName,
      guardianContact: editFormData.guardianContact,
    };
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    const registeredStudents = JSON.parse(localStorage.getItem('registeredStudents') || '[]');
    const studentIndex = registeredStudents.findIndex((s: any) => s.id === user.id);
    if (studentIndex !== -1) {
      registeredStudents[studentIndex] = updatedUser;
      localStorage.setItem('registeredStudents', JSON.stringify(registeredStudents));
    }
    setUser(updatedUser);
    setShowEditProfile(false);
    toast.success('Profile updated successfully!');
  };

  const handleChangePassword = () => {
    if (!passwordData.current || !passwordData.newPass || !passwordData.confirm) {
      toast.error('Please fill in all fields.');
      return;
    }
    if (passwordData.newPass.length < 8) {
      toast.error('New password must be at least 8 characters.');
      return;
    }
    if (passwordData.newPass !== passwordData.confirm) {
      toast.error('New passwords do not match.');
      return;
    }
    // In a real system, this would verify the current password against the backend
    toast.success('Password changed successfully!');
    setPasswordData({ current: '', newPass: '', confirm: '' });
    setShowChangePassword(false);
  };

  const upcomingAppointments = appointments.filter(a => a.status === 'pending' || a.status === 'confirmed');
  const displayedAppointments = activeTab === 'upcoming' ? upcomingAppointments : appointments;

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-100" style={{ fontFamily: "'Montserrat', sans-serif" }}>
      {/* Header */}
      <header className="bg-gray-900 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={tipLogo} alt="TIP" className="h-10 w-auto" />
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-yellow-400">TIP Guidance &amp; Counseling</p>
              <p className="text-xs text-gray-400">Student Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-300 hidden sm:block">
              {user.firstName} {user.lastName}
            </span>
            <button
              onClick={() => setShowMenu(true)}
              className="flex items-center gap-1 bg-yellow-400 hover:bg-yellow-500 text-black px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wide transition"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="h-1 bg-yellow-400" />
      </header>

      {/* ── HAMBURGER MENU DRAWER ── */}
      {showMenu && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowMenu(false)} />
          <div className="relative bg-white w-72 h-full shadow-2xl flex flex-col">
            {/* Menu header */}
            <div className="bg-gray-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-black" />
                </div>
                <div>
                  <p className="font-bold text-white text-sm">{user.firstName} {user.lastName}</p>
                  <p className="text-xs text-gray-400">{user.id}</p>
                </div>
              </div>
              <button onClick={() => setShowMenu(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Menu options */}
            <div className="flex-1 py-2">
              {/* 1. Student Profile */}
              <button
                onClick={() => {
                  setShowMenu(false);
                  setShowProfilePanel(true);
                }}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-yellow-50 transition border-b border-gray-100 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-yellow-100 rounded-full flex items-center justify-center group-hover:bg-yellow-200 transition">
                    <User className="w-4 h-4 text-yellow-600" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-gray-900 uppercase tracking-wide">Student Profile</p>
                    <p className="text-xs text-gray-500">View your profile information</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-yellow-500 transition" />
              </button>

              {/* 2. Change Password */}
              <button
                onClick={() => {
                  setShowMenu(false);
                  setPasswordData({ current: '', newPass: '', confirm: '' });
                  setShowChangePassword(true);
                }}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-yellow-50 transition border-b border-gray-100 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition">
                    <Shield className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-gray-900 uppercase tracking-wide">Change Password</p>
                    <p className="text-xs text-gray-500">Update your account password</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-yellow-500 transition" />
              </button>
            </div>

            {/* Logout at bottom */}
            <div className="p-4 border-t-2 border-gray-200">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 font-bold py-3 rounded uppercase text-sm tracking-wide transition"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── STUDENT PROFILE PANEL ── */}
      {showProfilePanel && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowProfilePanel(false)} />
          <div className="relative bg-white w-80 h-full shadow-2xl flex flex-col overflow-y-auto">
            <div className="bg-gray-900 text-white p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs uppercase tracking-widest text-yellow-400 font-bold">Student Profile</p>
                <button onClick={() => setShowProfilePanel(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-yellow-400 rounded-full flex items-center justify-center">
                  <User className="w-7 h-7 text-black" />
                </div>
                <div>
                  <p className="font-bold text-white">{user.firstName} {user.lastName}</p>
                  <p className="text-xs text-gray-400">{user.id}</p>
                </div>
              </div>
            </div>
            <div className="flex-1 p-5 space-y-3">
              <ProfileField label="Email" value={user.email} icon={User} />
              <ProfileField label="Program" value={user.program} icon={GraduationCap} />
              <ProfileField label="College" value={user.college} icon={BookOpen} />
              <ProfileField label="Year Level" value={user.yearLevel ? getYearLabel(user.yearLevel) : undefined} icon={GraduationCap} />
              <ProfileField label="Student Status" value={(user as any).studentStatus || 'Regular'} icon={GraduationCap} />
              <ProfileField label="Gender" value={user.gender} icon={User} />
              <ProfileField label="Contact" value={user.contactNumber} icon={Phone} />
              <ProfileField label="Address" value={user.address} icon={MapPin} />
              <ProfileField label="Guardian" value={user.guardianName} icon={User} />
              <ProfileField label="Guardian Contact" value={user.guardianContact} icon={Phone} />
            </div>
            <div className="p-4 border-t border-gray-200">
              <button
                onClick={() => {
                  setShowProfilePanel(false);
                  setEditFormData({
                    contactNumber: user.contactNumber || '',
                    address: user.address || '',
                    guardianName: user.guardianName || '',
                    guardianContact: user.guardianContact || '',
                  });
                  setShowEditProfile(true);
                }}
                className="w-full flex items-center justify-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                <Edit className="w-4 h-4" /> Edit Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── EDIT PROFILE MODAL ── */}
      {showEditProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="relative bg-white w-full max-w-md rounded-lg shadow-2xl">
            <div className="bg-gray-900 text-white p-4 rounded-t-lg">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-widest text-yellow-400">Edit Profile</h3>
                <button onClick={() => setShowEditProfile(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-gray-600 tracking-wide">Contact Number *</label>
                <input
                  type="text"
                  value={editFormData.contactNumber}
                  onChange={(e) => handleContactChange('contactNumber', e.target.value)}
                  className="w-full border-2 border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:outline-none focus:border-yellow-500"
                  placeholder="09171234567"
                  maxLength={11}
                />
                {editFormData.contactNumber && editFormData.contactNumber.length !== 11 && (
                  <p className="text-xs text-red-500 mt-1">Must be exactly 11 digits</p>
                )}
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-gray-600 tracking-wide">Address *</label>
                <input
                  type="text"
                  value={editFormData.address}
                  onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                  className="w-full border-2 border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:outline-none focus:border-yellow-500"
                  placeholder="123 Main St, Manila"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-gray-600 tracking-wide">Guardian Name *</label>
                <input
                  type="text"
                  value={editFormData.guardianName}
                  onChange={(e) => setEditFormData({ ...editFormData, guardianName: e.target.value })}
                  className="w-full border-2 border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:outline-none focus:border-yellow-500"
                  placeholder="Pedro Dela Cruz"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-gray-600 tracking-wide">Guardian Contact *</label>
                <input
                  type="text"
                  value={editFormData.guardianContact}
                  onChange={(e) => handleContactChange('guardianContact', e.target.value)}
                  className="w-full border-2 border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:outline-none focus:border-yellow-500"
                  placeholder="09181234567"
                  maxLength={11}
                />
                {editFormData.guardianContact && editFormData.guardianContact.length !== 11 && (
                  <p className="text-xs text-red-500 mt-1">Must be exactly 11 digits</p>
                )}
              </div>
            </div>
            <div className="p-4 border-t border-gray-200 flex gap-2">
              <button
                onClick={() => setShowEditProfile(false)}
                className="flex-1 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── CHANGE PASSWORD MODAL ── */}
      {showChangePassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="relative bg-white w-full max-w-md rounded-lg shadow-2xl">
            <div className="bg-gray-900 text-white p-4 rounded-t-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-yellow-400" />
                  <h3 className="text-sm font-bold uppercase tracking-widest text-yellow-400">Change Password</h3>
                </div>
                <button onClick={() => setShowChangePassword(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-gray-600 tracking-wide">Current Password *</label>
                <input
                  type="password"
                  value={passwordData.current}
                  onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                  className="w-full border-2 border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:outline-none focus:border-yellow-500"
                  placeholder="Enter current password"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-gray-600 tracking-wide">New Password *</label>
                <input
                  type="password"
                  value={passwordData.newPass}
                  onChange={(e) => setPasswordData({ ...passwordData, newPass: e.target.value })}
                  className="w-full border-2 border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:outline-none focus:border-yellow-500"
                  placeholder="Minimum 8 characters"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-gray-600 tracking-wide">Confirm New Password *</label>
                <input
                  type="password"
                  value={passwordData.confirm}
                  onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                  className="w-full border-2 border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:outline-none focus:border-yellow-500"
                  placeholder="Re-enter new password"
                />
                {passwordData.confirm && passwordData.newPass !== passwordData.confirm && (
                  <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                )}
              </div>
            </div>
            <div className="p-4 border-t border-gray-200 flex gap-2">
              <button
                onClick={() => setShowChangePassword(false)}
                className="flex-1 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                Cancel
              </button>
              <button
                onClick={handleChangePassword}
                className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                Update Password
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Welcome Banner */}
        <div className="bg-white border-l-4 border-yellow-400 rounded-lg shadow p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-gray-900 uppercase tracking-wide">
                Welcome, {user.firstName}! <span className="text-yellow-600">(Maligayang pagdating!)</span>
              </h2>
              <p className="text-sm text-gray-500">{user.program} | {user.college}</p>
            </div>
            <button
              onClick={() => setShowBooking(true)}
              className="flex items-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-black font-bold px-4 py-2 rounded uppercase text-xs tracking-wide transition"
            >
              <CalendarPlus className="w-4 h-4" />
              Book Appointment
            </button>
          </div>
          {/* Assessment Options */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => toast.info('Career Assessment feature coming soon!')}
              className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 border-2 border-blue-300 text-blue-700 font-bold px-3 py-2 rounded text-xs uppercase tracking-wide transition"
            >
              <Brain className="w-4 h-4" />
              Take Career Assessment
            </button>
            <button
              onClick={() => toast.info('Personality Assessment feature coming soon!')}
              className="flex items-center gap-2 bg-purple-50 hover:bg-purple-100 border-2 border-purple-300 text-purple-700 font-bold px-3 py-2 rounded text-xs uppercase tracking-wide transition"
            >
              <ClipboardList className="w-4 h-4" />
              Take Personality Test
            </button>
            <button
              onClick={() => toast.info('Learning Style Assessment feature coming soon!')}
              className="flex items-center gap-2 bg-green-50 hover:bg-green-100 border-2 border-green-300 text-green-700 font-bold px-3 py-2 rounded text-xs uppercase tracking-wide transition"
            >
              <BookOpen className="w-4 h-4" />
              Learning Style Assessment
            </button>
          </div>
        </div>

        {/* Booking Modal */}
        {showBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="relative bg-transparent w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setShowBooking(false)}
                className="absolute -top-3 -right-3 z-10 bg-white border-2 border-gray-300 rounded-full p-1.5 text-gray-600 hover:text-red-600 shadow"
              >
                <X className="w-4 h-4" />
              </button>
              <BookAppointment
                user={user}
                onSuccess={() => {
                  setShowBooking(false);
                  refreshAppointments();
                }}
              />
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <StatsCard
            label="Total Sessions"
            value={statistics?.total ?? 0}
            variant="default"
            isLoading={statsLoading}
          />
          <StatsCard
            label="Upcoming"
            value={statistics?.upcoming ?? 0}
            variant="primary"
            isLoading={statsLoading}
          />
          <StatsCard
            label="Completed"
            value={statistics?.completed ?? 0}
            variant="success"
            isLoading={statsLoading}
          />
        </div>

        {/* Appointments */}
        <div className="bg-white rounded-lg shadow border-2 border-gray-200">
          <div className="flex items-center justify-between p-4 border-b-2 border-gray-200">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-yellow-500" />
              <h3 className="font-bold text-gray-900 uppercase tracking-wide text-sm">My Counseling Sessions</h3>
            </div>
            <div className="flex gap-1">
              {(['upcoming', 'all'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 rounded text-xs font-bold uppercase transition ${activeTab === tab ? 'bg-yellow-400 text-black' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {tab === 'upcoming' ? 'Upcoming' : 'All'}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-gray-100">
            {appointmentsLoading ? (
              // Loading state
              <>
                <AppointmentCardSkeleton />
                <AppointmentCardSkeleton />
                <AppointmentCardSkeleton />
              </>
            ) : appointmentsError ? (
              // Error state
              <ErrorState
                message={appointmentsError}
                onRetry={refreshAppointments}
              />
            ) : displayedAppointments.length === 0 ? (
              // Empty state
              <EmptyState
                icon={Calendar}
                title="No appointments yet"
                description="Book your first counseling session above"
                action={{
                  label: 'Book Appointment',
                  onClick: () => setShowBooking(true),
                }}
              />
            ) : (
              // Appointments list
              displayedAppointments.map((apt) => (
                <AppointmentCard
                  key={apt.id}
                  appointment={apt}
                  onReschedule={(appointment) => {
                    setRescheduleDialog({ open: true, appointment });
                    setRescheduleData({ date: appointment.date, timeSlot: appointment.timeSlot });
                  }}
                  canReschedule={canReschedule(apt)}
                  rescheduleMessage={getRescheduleMessage(apt)}
                />
              ))
            )}
          </div>
        </div>

        {/* Reschedule Dialog */}
        {rescheduleDialog.open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="relative bg-white w-full max-w-md rounded-lg shadow-2xl">
              <div className="bg-gray-900 text-white p-4 rounded-t-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-yellow-400" />
                    <h3 className="text-sm font-bold uppercase tracking-widest text-yellow-400">Reschedule Appointment</h3>
                  </div>
                  <button onClick={() => setRescheduleDialog({ open: false, appointment: null })} className="text-gray-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="p-3 bg-gray-50 border border-gray-200 rounded">
                  <p className="text-xs font-bold uppercase text-gray-700 mb-2">Current Appointment</p>
                  <p className="text-xs text-gray-600">
                    <span className="font-semibold">Counselor:</span> {rescheduleDialog.appointment?.counselorName}
                  </p>
                  <p className="text-xs text-gray-600">
                    <span className="font-semibold">Date:</span>{' '}
                    {rescheduleDialog.appointment?.date && new Date(rescheduleDialog.appointment.date).toLocaleDateString('en-PH', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                  <p className="text-xs text-gray-600">
                    <span className="font-semibold">Time:</span> {rescheduleDialog.appointment?.timeSlot}
                  </p>
                </div>
                {rescheduleDialog.appointment?.rescheduleCount !== undefined && rescheduleDialog.appointment.rescheduleCount > 0 && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                    <p className="text-xs font-bold uppercase text-blue-700 mb-1">Reschedule Status</p>
                    <p className="text-xs text-blue-600">
                      This appointment has been rescheduled {rescheduleDialog.appointment.rescheduleCount} time{rescheduleDialog.appointment.rescheduleCount !== 1 ? 's' : ''}.
                      {' '}{3 - rescheduleDialog.appointment.rescheduleCount} reschedule{3 - rescheduleDialog.appointment.rescheduleCount !== 1 ? 's' : ''} remaining.
                    </p>
                  </div>
                )}
                <div>
                  <label className="text-xs font-bold uppercase text-gray-600 tracking-wide block mb-1">New Date *</label>
                  <input
                    type="date"
                    value={rescheduleData.date}
                    onChange={(e) => setRescheduleData({ ...rescheduleData, date: e.target.value })}
                    className="w-full border-2 border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-yellow-500"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-gray-600 tracking-wide block mb-1">New Time Slot *</label>
                  <select
                    value={rescheduleData.timeSlot}
                    onChange={(e) => setRescheduleData({ ...rescheduleData, timeSlot: e.target.value })}
                    className="w-full border-2 border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-yellow-500"
                  >
                    <option value="">Select time slot</option>
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="p-4 border-t border-gray-200 flex gap-2">
                <button
                  onClick={() => setRescheduleDialog({ open: false, appointment: null })}
                  className="flex-1 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-bold py-2 rounded uppercase text-sm tracking-wide transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReschedule}
                  className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-2 rounded uppercase text-sm tracking-wide transition"
                >
                  Reschedule
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}