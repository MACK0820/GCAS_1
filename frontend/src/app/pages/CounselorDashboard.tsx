import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Badge } from '../components/ui/badge';
import { Switch } from '../components/ui/switch';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { getCurrentUser, logout } from '../lib/auth';
import { getAppointmentsByCounselor, Appointment, mockUsers, getAllFacultyReferrals, updateFacultyReferral, FacultyReferral } from '../lib/mockData';
import { toast } from 'sonner';
import {
  Calendar, Clock, CheckCircle, XCircle, AlertCircle, Menu, X,
  User, LogOut, Phone, Mail, BookOpen, ChevronRight, FileText, Key, RefreshCw, ArrowRightLeft, Users
} from 'lucide-react';
import tipLogo from 'figma:asset/533e5016e382e29720003ce7187922b0e2d633c3.png';

export function CounselorDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getCurrentUser());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [facultyReferrals, setFacultyReferrals] = useState<FacultyReferral[]>([]);
  const [isAvailable, setIsAvailable] = useState(true);
  const [showProfile, setShowProfile] = useState(false);
  const [activeTab, setActiveTab] = useState<'pending' | 'upcoming' | 'completed' | 'referrals'>('pending');
  const [reportDialog, setReportDialog] = useState<{ open: boolean; appointmentId: string | null; appointment?: Appointment | null; isAddingNotes?: boolean }>({ open: false, appointmentId: null, appointment: null, isAddingNotes: false });
  const [reportData, setReportData] = useState({ narrativeSummary: '', sessionType: '' as Appointment['sessionType'], sessionReason: '' });
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [declineDialog, setDeclineDialog] = useState<{ open: boolean; appointmentId: string | null }>({ open: false, appointmentId: null });
  const [cancellationReason, setCancellationReason] = useState('');
  const [showProfileImageUpload, setShowProfileImageUpload] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordData, setPasswordData] = useState({ current: '', newPass: '', confirm: '' });
  const [rescheduleDialog, setRescheduleDialog] = useState<{ open: boolean; appointment: Appointment | null }>({ open: false, appointment: null });
  const [rescheduleData, setRescheduleData] = useState({ date: '', timeSlot: '' });
  const [transferDialog, setTransferDialog] = useState<{ open: boolean; appointment: Appointment | null }>({ open: false, appointment: null });
  const [transferCounselorId, setTransferCounselorId] = useState('');
  const [facultyReportDialog, setFacultyReportDialog] = useState<{ open: boolean; referral: FacultyReferral | null }>({ open: false, referral: null });
  const [facultyShortReport, setFacultyShortReport] = useState('');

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

  const allCounselors = mockUsers.filter(u => u.role === 'counselor' && u.id !== user?.id);

  const refreshAppointments = () => {
    if (user) {
      setAppointments(getAppointmentsByCounselor(user.id));
      const allReferrals = getAllFacultyReferrals();
      setFacultyReferrals(allReferrals.filter(r => !r.counselorId || r.counselorId === user.id));
    }
  };

  const handleAcceptReferral = (referralId: string) => {
    if (!user) return;
    updateFacultyReferral(referralId, {
      status: 'accepted',
      counselorId: user.id,
      counselorName: `${user.firstName} ${user.lastName}`
    });
    refreshAppointments();
    toast.success('Faculty referral accepted!');
  };

  const handleSubmitFacultyReport = () => {
    if (!facultyShortReport.trim()) {
      toast.error('Please provide a short report.');
      return;
    }
    if (!facultyReportDialog.referral) return;

    updateFacultyReferral(facultyReportDialog.referral.id, {
      status: 'completed',
      shortReport: facultyShortReport,
      completedAt: new Date().toISOString()
    });
    refreshAppointments();
    setFacultyReportDialog({ open: false, referral: null });
    setFacultyShortReport('');
    toast.success('Report submitted to faculty!');
  };

  const canReschedule = (appointment: Appointment) => {
    const rescheduleCount = appointment.rescheduleCount || 0;
    return rescheduleCount < 3;
  };

  const handleReschedule = () => {
    if (!rescheduleData.date || !rescheduleData.timeSlot) {
      toast.error('Please select a new date and time.');
      return;
    }

    const currentAppointment = rescheduleDialog.appointment;
    const currentCount = currentAppointment?.rescheduleCount || 0;

    if (currentCount >= 3) {
      toast.error('Maximum reschedule limit reached (3 times).');
      return;
    }

    const stored: Appointment[] = JSON.parse(localStorage.getItem('appointments') || '[]');
    const updated = stored.map((apt) =>
      apt.id === rescheduleDialog.appointment?.id
        ? { ...apt, date: rescheduleData.date, timeSlot: rescheduleData.timeSlot, rescheduleCount: currentCount + 1 }
        : apt
    );
    localStorage.setItem('appointments', JSON.stringify(updated));
    refreshAppointments();
    setRescheduleDialog({ open: false, appointment: null });
    setRescheduleData({ date: '', timeSlot: '' });

    const remaining = 3 - (currentCount + 1);
    toast.success(`Appointment rescheduled successfully! (${remaining} reschedule${remaining !== 1 ? 's' : ''} remaining)`);
  };

  const getAvailableCounselorsForTransfer = (appointment: Appointment) => {
    const transferHistory = appointment.transferHistory || [];
    const currentCounselorId = appointment.counselorId;

    // Include current counselor in history if not already there
    const fullHistory = transferHistory.includes(currentCounselorId)
      ? transferHistory
      : [...transferHistory, currentCounselorId];

    // Filter out counselors who have been in the transfer chain
    return allCounselors.filter(c => !fullHistory.includes(c.id));
  };

  const canTransfer = (appointment: Appointment) => {
    const availableCounselors = getAvailableCounselorsForTransfer(appointment);
    return availableCounselors.length > 0;
  };

  const handleTransfer = () => {
    if (!transferCounselorId) {
      toast.error('Please select a counselor to transfer to.');
      return;
    }

    const targetCounselor = allCounselors.find(c => c.id === transferCounselorId);
    if (!targetCounselor) {
      toast.error('Selected counselor not found.');
      return;
    }

    const currentAppointment = transferDialog.appointment;
    if (!currentAppointment) return;

    const currentHistory = currentAppointment.transferHistory || [];
    const currentCounselorId = currentAppointment.counselorId;

    // Add current counselor to history if not already there
    const updatedHistory = currentHistory.includes(currentCounselorId)
      ? currentHistory
      : [...currentHistory, currentCounselorId];

    const stored: Appointment[] = JSON.parse(localStorage.getItem('appointments') || '[]');
    const updated = stored.map((apt) =>
      apt.id === transferDialog.appointment?.id
        ? {
            ...apt,
            counselorId: targetCounselor.id,
            counselorName: `${targetCounselor.firstName} ${targetCounselor.lastName}`,
            counselorEmail: targetCounselor.email,
            status: 'pending' as const,
            transferHistory: updatedHistory
          }
        : apt
    );
    localStorage.setItem('appointments', JSON.stringify(updated));
    refreshAppointments();
    setTransferDialog({ open: false, appointment: null });
    setTransferCounselorId('');
    toast.success(`Appointment transferred to ${targetCounselor.firstName} ${targetCounselor.lastName}`);
  };

  useEffect(() => {
    if (!user || user.role !== 'counselor') {
      navigate('/');
      return;
    }
    setIsAvailable(user.isAvailable || false);
    refreshAppointments();
    const id = setInterval(refreshAppointments, 3000);
    return () => clearInterval(id);
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully.');
    navigate('/');
  };

  const handleAppointmentAction = (appointmentId: string, action: 'confirm' | 'cancel' | 'complete' | 'markDone') => {
    if (action === 'complete') {
      const apt = appointments.find(a => a.id === appointmentId);
      setReportDialog({ open: true, appointmentId, appointment: apt || null });
      return;
    }

    if (action === 'cancel') {
      setDeclineDialog({ open: true, appointmentId });
      return;
    }

    // Prevent marking as done before scheduled time or without a report
    if (action === 'markDone') {
      const apt = appointments.find(a => a.id === appointmentId);
      if (apt) {
        // Check if report has been submitted
        if (!apt.narrativeSummary || apt.narrativeSummary.trim() === '') {
          toast.error('Please submit a report before marking the appointment as done.');
          return;
        }

        const appointmentDate = new Date(apt.date);
        const [startTime] = apt.timeSlot.split(' - ');
        const [hours, minutes] = startTime.split(':');
        const isPM = startTime.includes('PM');
        let hour24 = parseInt(hours);
        if (isPM && hour24 !== 12) hour24 += 12;
        if (!isPM && hour24 === 12) hour24 = 0;
        appointmentDate.setHours(hour24, parseInt(minutes), 0, 0);
        
        const now = new Date();
        if (now < appointmentDate) {
          toast.error('Cannot mark appointment as done before the scheduled time.');
          return;
        }
      }
    }

    const stored: Appointment[] = JSON.parse(localStorage.getItem('appointments') || '[]');
    let newStatus: string;
    if (action === 'confirm') newStatus = 'confirmed';
    else if (action === 'markDone') newStatus = 'completed';
    else newStatus = 'cancelled';

    const updated = stored.map((apt) =>
      apt.id === appointmentId ? { ...apt, status: newStatus } : apt
    );
    localStorage.setItem('appointments', JSON.stringify(updated));
    setAppointments(appointments.map(apt =>
      apt.id === appointmentId ? { ...apt, status: newStatus as Appointment['status'] } : apt
    ));
    if (action === 'confirm') toast.success('Appointment confirmed!');
    else if (action === 'markDone') toast.success('Session marked as done!');
    else toast.success('Appointment declined.');
  };

  const handleCompleteWithReport = () => {
    // Validate based on whether adding notes or creating new report
    if (reportDialog.isAddingNotes) {
      if (!additionalNotes || !additionalNotes.trim()) {
        toast.error('Please provide additional notes.');
        return;
      }
    } else {
      if (!reportData.sessionType) {
        toast.error('Please select a session type.');
        return;
      }
      if (!reportData.sessionReason) {
        toast.error('Please select a session reason.');
        return;
      }
      if (!reportData.narrativeSummary || !reportData.narrativeSummary.trim()) {
        toast.error('Please provide a narrative summary.');
        return;
      }
    }
    
    const stored: Appointment[] = JSON.parse(localStorage.getItem('appointments') || '[]');
    const updated = stored.map((apt) => {
      if (apt.id === reportDialog.appointmentId) {
        // If adding notes to existing report
        if (reportDialog.isAddingNotes && apt.narrativeSummary) {
          const timestamp = new Date().toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });
          return {
            ...apt,
            narrativeSummary: apt.narrativeSummary + `\n\n--- Additional Notes (${timestamp}) ---\n${additionalNotes}`
          };
        }
        // New report
        return { 
          ...apt, 
          status: 'completed', 
          sessionType: reportData.sessionType, 
          reason: reportData.sessionReason,
          narrativeSummary: reportData.narrativeSummary,
          isReportPrivate: true // All reports are automatically private
        };
      }
      return apt;
    });
    
    localStorage.setItem('appointments', JSON.stringify(updated));
    setAppointments(appointments.map(apt => {
      if (apt.id === reportDialog.appointmentId) {
        if (reportDialog.isAddingNotes && apt.narrativeSummary) {
          const timestamp = new Date().toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });
          return {
            ...apt,
            narrativeSummary: apt.narrativeSummary + `\n\n--- Additional Notes (${timestamp}) ---\n${additionalNotes}`
          };
        }
        return { 
          ...apt, 
          status: 'completed', 
          sessionType: reportData.sessionType, 
          reason: reportData.sessionReason,
          narrativeSummary: reportData.narrativeSummary,
          isReportPrivate: true // All reports are automatically private
        };
      }
      return apt;
    }));
    
    setReportDialog({ open: false, appointmentId: null, appointment: null, isAddingNotes: false });
    setReportData({ narrativeSummary: '', sessionType: '' as any, sessionReason: '' });
    setAdditionalNotes('');
    toast.success(reportDialog.isAddingNotes ? 'Additional notes added successfully!' : 'Report submitted successfully!');
  };

  const openReportForCompleted = (apt: Appointment) => {
    if (apt.narrativeSummary) {
      // Existing report - open for adding notes
      setAdditionalNotes('');
      setReportDialog({ open: true, appointmentId: apt.id, appointment: apt, isAddingNotes: true });
    } else {
      // No report yet - open for creating new report
      setReportData({ narrativeSummary: '', sessionType: apt.sessionType || '' as any, sessionReason: '' });
      setReportDialog({ open: true, appointmentId: apt.id, appointment: apt, isAddingNotes: false });
    }
  };

  const handleCancelWithReason = () => {
    if (!cancellationReason) {
      toast.error('Please provide a cancellation reason.');
      return;
    }
    const stored: Appointment[] = JSON.parse(localStorage.getItem('appointments') || '[]');
    const updated = stored.map((apt) =>
      apt.id === declineDialog.appointmentId
        ? { ...apt, status: 'cancelled', cancellationReason }
        : apt
    );
    localStorage.setItem('appointments', JSON.stringify(updated));
    setAppointments(appointments.map(apt =>
      apt.id === declineDialog.appointmentId
        ? { ...apt, status: 'cancelled', cancellationReason }
        : apt
    ));
    setDeclineDialog({ open: false, appointmentId: null });
    setCancellationReason('');
    toast.success('Appointment cancelled with reason.');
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
    toast.success('Password changed successfully!');
    setPasswordData({ current: '', newPass: '', confirm: '' });
    setShowChangePassword(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800 border-green-300';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'completed': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const pending = appointments.filter(a => a.status === 'pending');
  const upcoming = appointments.filter(a => a.status === 'confirmed');
  const completed = appointments.filter(a => a.status === 'completed' || a.status === 'cancelled');

  const tabAppointments = activeTab === 'pending' ? pending : activeTab === 'upcoming' ? upcoming : activeTab === 'completed' ? completed : [];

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
              <p className="text-xs text-gray-400">Counselor Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isAvailable ? 'bg-green-400' : 'bg-red-400'}`} />
              <span className="text-xs text-gray-300 hidden sm:block">{isAvailable ? 'Available' : 'Unavailable'}</span>
            </div>
            <button
              onClick={() => setShowProfile(true)}
              className="flex items-center gap-1 bg-yellow-400 hover:bg-yellow-500 text-black px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wide transition"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="h-1 bg-yellow-400" />
      </header>

      {/* Profile Drawer */}
      {showProfile && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowProfile(false)} />
          <div className="relative bg-white w-80 h-full shadow-2xl flex flex-col overflow-y-auto">
            <div className="bg-gray-900 text-white p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs uppercase tracking-widest text-yellow-400 font-bold">Counselor Profile</p>
                <button onClick={() => setShowProfile(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-yellow-400 rounded-full flex items-center justify-center">
                  <User className="w-7 h-7 text-black" />
                </div>
                <div>
                  <p className="font-bold text-white">{user.firstName} {user.lastName}</p>
                  <p className="text-xs text-gray-400">{user.id}</p>
                  <p className="text-xs text-green-400">{isAvailable ? '● Available' : '● Unavailable'}</p>
                </div>
              </div>
            </div>
            <div className="flex-1 p-5 space-y-3">
              {[
                { label: 'Email', value: user.email, icon: Mail },
                { label: 'Contact', value: user.contactNumber, icon: Phone },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-start gap-3 py-2 border-b border-gray-100">
                  <Icon className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">{label}</p>
                    <p className="text-sm text-gray-900">{value}</p>
                  </div>
                </div>
              ))}
              {/* Handled Programs */}
              <div className="py-2 border-b border-gray-100">
                <div className="flex items-start gap-3">
                  <BookOpen className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold mb-2">Handled Programs</p>
                    <div className="flex flex-wrap gap-1">
                      {user.assignedPrograms?.map((p) => (
                        <span key={p} className="inline-block bg-yellow-100 border border-yellow-300 text-yellow-800 text-xs px-2 py-0.5 rounded">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              {/* Availability Toggle */}
              <div className="py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Availability Status</p>
                    <p className="text-sm text-gray-700">{isAvailable ? 'Accepting appointments' : 'Not accepting'}</p>
                  </div>
                  <Switch
                    checked={isAvailable}
                    onCheckedChange={(v) => {
                      setIsAvailable(v);
                      toast.success(v ? 'Now available for appointments' : 'Marked as unavailable');
                    }}
                    className="data-[state=checked]:bg-yellow-500"
                  />
                </div>
              </div>
              {/* Change Password Button */}
              <button
                onClick={() => {
                  setPasswordData({ current: '', newPass: '', confirm: '' });
                  setShowChangePassword(true);
                }}
                className="w-full flex items-center gap-3 py-2 border-b border-gray-100 hover:bg-yellow-50 transition text-left"
              >
                <Key className="w-4 h-4 text-yellow-500 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold">Change Password</p>
                  <p className="text-sm text-gray-700">Update your account password</p>
                </div>
              </button>
            </div>
            <div className="p-4 border-t border-gray-200">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete Session Report Dialog */}
      <Dialog open={reportDialog.open} onOpenChange={(open) => setReportDialog({ open, appointmentId: null, appointment: null, isAddingNotes: false })}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="uppercase tracking-wide text-gray-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-yellow-500" />
              {reportDialog.isAddingNotes ? 'Add Additional Notes / Dagdag na Tala' : 'Session Report / Ulat ng Session'}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {reportDialog.isAddingNotes ? 'Add additional notes to the counseling session report' : 'Complete the counseling session report by providing details about the session'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Counseling Session Info */}
            {reportDialog.appointment && (
              <div className="p-3 bg-gray-50 border border-gray-200 rounded">
                <p className="text-xs font-bold uppercase text-gray-700 mb-2">Counseling Session Information</p>
                <div className="space-y-1">
                  <p className="text-xs text-gray-600"><span className="font-semibold">Student:</span> {reportDialog.appointment.studentName}</p>
                  <p className="text-xs text-gray-600"><span className="font-semibold">Program:</span> {reportDialog.appointment.program}</p>
                  <p className="text-xs text-gray-600">
                    <span className="font-semibold">Scheduled Appointment:</span>{' '}
                    {new Date(reportDialog.appointment.date).toLocaleDateString('en-PH', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' })}{' '}
                    at {reportDialog.appointment.timeSlot}
                  </p>
                  {reportDialog.appointment.purpose && (
                    <p className="text-xs text-gray-600"><span className="font-semibold">Purpose:</span> {reportDialog.appointment.purpose}</p>
                  )}
                </div>
              </div>
            )}

            {/* Show different forms based on whether adding notes or creating new report */}
            {reportDialog.isAddingNotes ? (
              // Adding Additional Notes Form
              <>
                {reportDialog.appointment?.narrativeSummary && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                    <p className="text-xs font-bold uppercase text-blue-700 mb-2">Existing Report Summary</p>
                    <div className="text-xs text-blue-900 max-h-40 overflow-y-auto space-y-3">
                      {reportDialog.appointment.narrativeSummary.split(/\n\n---/).map((section, idx) => (
                        <div key={idx}>
                          {idx === 0 ? (
                            <p className="whitespace-pre-wrap">{section}</p>
                          ) : (
                            <div className="border-t border-blue-300 pt-2">
                              <p className="font-semibold text-blue-700 mb-1">--- {section.split('\n')[0]}</p>
                              <p className="whitespace-pre-wrap">{section.substring(section.indexOf('\n') + 1)}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <Label className="text-xs uppercase font-bold text-gray-700">Additional Notes / Dagdag na Tala *</Label>
                  <Textarea
                    placeholder="Add follow-up notes or updates to this session... (Magdagdag ng susunod na tala...)"
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    className="mt-1 border-2 border-gray-300 focus:border-yellow-500 min-h-[120px]"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">These notes will be appended to the existing report with a timestamp.</p>
                </div>
              </>
            ) : (
              // Creating New Report Form
              <>
                <div>
                  <Label className="text-xs uppercase font-bold text-gray-700">Session Type *</Label>
                  <Select value={reportData.sessionType} onValueChange={(v) => setReportData({ ...reportData, sessionType: v as any })}>
                    <SelectTrigger className="mt-1 border-2 border-gray-300">
                      <SelectValue placeholder="Select session type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Personal">Personal</SelectItem>
                      <SelectItem value="Academic">Academic</SelectItem>
                      <SelectItem value="Career">Career</SelectItem>
                      <SelectItem value="Others">Others</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs uppercase font-bold text-gray-700">Session Reason *</Label>
                  <Select value={reportData.sessionReason} onValueChange={(v) => setReportData({ ...reportData, sessionReason: v })}>
                    <SelectTrigger className="mt-1 border-2 border-gray-300">
                      <SelectValue placeholder="Select session reason" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Anxiety/Stress Management">Anxiety/Stress Management</SelectItem>
                      <SelectItem value="Depression/Emotional Issues">Depression/Emotional Issues</SelectItem>
                      <SelectItem value="Relationship Problems">Relationship Problems</SelectItem>
                      <SelectItem value="Family Concerns">Family Concerns</SelectItem>
                      <SelectItem value="Academic Performance">Academic Performance</SelectItem>
                      <SelectItem value="Study Skills/Time Management">Study Skills/Time Management</SelectItem>
                      <SelectItem value="Course Selection/Shifting">Course Selection/Shifting</SelectItem>
                      <SelectItem value="Career Exploration">Career Exploration</SelectItem>
                      <SelectItem value="Career Planning">Career Planning</SelectItem>
                      <SelectItem value="Job Search Guidance">Job Search Guidance</SelectItem>
                      <SelectItem value="Graduate School Planning">Graduate School Planning</SelectItem>
                      <SelectItem value="Behavior Issues">Behavior Issues</SelectItem>
                      <SelectItem value="Self-esteem/Confidence">Self-esteem/Confidence</SelectItem>
                      <SelectItem value="Motivation/Goal Setting">Motivation/Goal Setting</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs uppercase font-bold text-gray-700">Narrative Summary / Maikling Buod *</Label>
                  <Textarea
                    placeholder="Write a brief summary of the session... (Isulat ang maikling buod ng session...)"
                    value={reportData.narrativeSummary}
                    onChange={(e) => setReportData({ ...reportData, narrativeSummary: e.target.value })}
                    className="mt-1 border-2 border-gray-300 focus:border-yellow-500 min-h-[120px]"
                    required
                  />
                </div>
              </>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleCompleteWithReport}
                className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                {reportDialog.isAddingNotes ? 'Add Notes' : 'Mark as Completed'}
              </button>
              <button
                onClick={() => {
                  setReportDialog({ open: false, appointmentId: null, appointment: null, isAddingNotes: false });
                  setReportData({ narrativeSummary: '', sessionType: '' as any, sessionReason: '' });
                  setAdditionalNotes('');
                }}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Decline Appointment Dialog */}
      <Dialog open={declineDialog.open} onOpenChange={(open) => setDeclineDialog({ open, appointmentId: null })}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="uppercase tracking-wide text-gray-900 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              Decline Appointment
            </DialogTitle>
            <DialogDescription className="sr-only">
              Decline the appointment request and provide a reason for declining
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-xs uppercase font-bold text-gray-700">Reason for Declining *</Label>
              <Textarea
                placeholder="Provide a reason for declining the appointment..."
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                className="mt-1 border-2 border-gray-300 focus:border-red-500 min-h-[120px]"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={handleCancelWithReason}
                className="flex-1 bg-red-400 hover:bg-red-500 text-black font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                Decline Appointment
              </button>
              <button
                onClick={() => setDeclineDialog({ open: false, appointmentId: null })}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      {showChangePassword && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50">
          <div className="relative bg-white w-full max-w-md rounded-lg shadow-2xl">
            <div className="bg-gray-900 text-white p-5 rounded-t-lg flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-yellow-400" />
                <h3 className="text-sm font-bold uppercase tracking-widest text-yellow-400">Change Password</h3>
              </div>
              <button onClick={() => setShowChangePassword(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs uppercase font-bold text-gray-700 block mb-1">Current Password</label>
                <Input
                  type="password"
                  placeholder="Enter current password"
                  value={passwordData.current}
                  onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                  className="border-2 border-gray-300 focus:border-yellow-500"
                />
              </div>
              <div>
                <label className="text-xs uppercase font-bold text-gray-700 block mb-1">New Password</label>
                <Input
                  type="password"
                  placeholder="Enter new password (min. 8 characters)"
                  value={passwordData.newPass}
                  onChange={(e) => setPasswordData({ ...passwordData, newPass: e.target.value })}
                  className="border-2 border-gray-300 focus:border-yellow-500"
                />
              </div>
              <div>
                <label className="text-xs uppercase font-bold text-gray-700 block mb-1">Confirm New Password</label>
                <Input
                  type="password"
                  placeholder="Re-enter new password"
                  value={passwordData.confirm}
                  onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                  className="border-2 border-gray-300 focus:border-yellow-500"
                />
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
                Change Password
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Pending', value: pending.length, color: 'border-yellow-400 bg-yellow-50', textColor: 'text-yellow-800' },
            { label: 'Upcoming', value: upcoming.length, color: 'border-green-400 bg-green-50', textColor: 'text-green-800' },
            { label: 'Completed', value: completed.filter(a => a.status === 'completed').length, color: 'border-blue-400 bg-blue-50', textColor: 'text-blue-800' },
          ].map(({ label, value, color, textColor }) => (
            <div key={label} className={`${color} border-2 rounded-lg shadow p-4 text-center`}>
              <p className={`text-2xl font-bold ${textColor}`}>{value}</p>
              <p className="text-xs uppercase text-gray-600 font-semibold">{label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow border-2 border-gray-200">
          <div className="flex items-center gap-1 p-4 border-b-2 border-gray-200 flex-wrap">
            <Calendar className="w-5 h-5 text-yellow-500 mr-2" />
            <h3 className="font-bold text-gray-900 uppercase tracking-wide text-sm mr-4">Appointments</h3>
            {(['pending', 'upcoming', 'completed', 'referrals'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1 rounded text-xs font-bold uppercase transition ${activeTab === tab ? 'bg-yellow-400 text-black' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {tab === 'upcoming' ? 'Confirmed' : tab === 'referrals' ? 'Faculty Referrals' : tab}
                {tab === 'pending' && pending.length > 0 && (
                  <span className="ml-1 bg-red-500 text-white text-xs rounded-full px-1.5">{pending.length}</span>
                )}
                {tab === 'referrals' && facultyReferrals.filter(r => r.status === 'pending').length > 0 && (
                  <span className="ml-1 bg-orange-500 text-white text-xs rounded-full px-1.5">{facultyReferrals.filter(r => r.status === 'pending').length}</span>
                )}
              </button>
            ))}
          </div>

          <div className="divide-y divide-gray-100">
            {activeTab === 'referrals' ? (
              facultyReferrals.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <Users className="w-12 h-12 mx-auto mb-3" />
                  <p className="font-semibold uppercase text-sm">No Faculty Referrals</p>
                  <p className="text-xs">Faculty referrals will appear here</p>
                </div>
              ) : (
                facultyReferrals.map((referral) => (
                  <div key={referral.id} className="p-4 hover:bg-gray-50 transition">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 text-sm">
                          {referral.studentName}
                        </h4>
                        <p className="text-xs text-gray-500">Referred by: {referral.facultyName}</p>
                        <p className="text-xs text-gray-400">{referral.facultyEmail}</p>
                      </div>
                      <Badge className={`${referral.status === 'pending' ? 'bg-yellow-100 text-yellow-800 border-yellow-300' : referral.status === 'accepted' ? 'bg-blue-100 text-blue-800 border-blue-300' : 'bg-green-100 text-green-800 border-green-300'} border text-xs uppercase font-bold ml-2`}>
                        {referral.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-gray-600 mb-2">
                      <p className="font-semibold mb-1">Referral Reason:</p>
                      <p className="bg-gray-50 p-2 rounded">{referral.referralReason}</p>
                    </div>
                    <p className="text-xs text-gray-400">
                      Referred on: {new Date(referral.createdAt).toLocaleDateString('en-PH', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                    {referral.shortReport && (
                      <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded">
                        <p className="text-xs font-bold uppercase text-green-700 mb-1">Report Sent to Faculty:</p>
                        <p className="text-xs text-green-900">{referral.shortReport}</p>
                      </div>
                    )}
                    {referral.status === 'pending' && (
                      <button
                        onClick={() => handleAcceptReferral(referral.id)}
                        className="mt-3 w-full flex items-center justify-center gap-1 bg-green-600 hover:bg-green-700 text-white font-bold py-1.5 rounded text-xs uppercase tracking-wide transition"
                      >
                        <CheckCircle className="w-3 h-3" /> Accept Referral
                      </button>
                    )}
                    {referral.status === 'accepted' && (
                      <button
                        onClick={() => {
                          setFacultyReportDialog({ open: true, referral });
                          setFacultyShortReport(referral.shortReport || '');
                        }}
                        className="mt-3 w-full flex items-center justify-center gap-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 rounded text-xs uppercase tracking-wide transition"
                      >
                        <FileText className="w-3 h-3" /> {referral.shortReport ? 'Edit Report' : 'Add Report for Faculty'}
                      </button>
                    )}
                    {referral.status === 'completed' && (
                      <button
                        onClick={() => {
                          setFacultyReportDialog({ open: true, referral });
                          setFacultyShortReport(referral.shortReport || '');
                        }}
                        className="mt-3 w-full flex items-center justify-center gap-1 bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-1.5 rounded text-xs uppercase tracking-wide transition"
                      >
                        <FileText className="w-3 h-3" /> View/Edit Report
                      </button>
                    )}
                  </div>
                ))
              )
            ) : tabAppointments.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Calendar className="w-12 h-12 mx-auto mb-3" />
                <p className="font-semibold uppercase text-sm">No {activeTab} appointments</p>
              </div>
            ) : (
              tabAppointments.map((apt) => (
                <div key={apt.id} className="p-4 hover:bg-gray-50 transition">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 text-sm">
                        Counseling Session with {apt.studentName}
                      </h4>
                      <p className="text-xs text-gray-500">{apt.program}</p>
                    </div>
                    <Badge className={`${getStatusColor(apt.status)} border text-xs uppercase font-bold ml-2`}>
                      {apt.status}
                    </Badge>
                  </div>

                  {/* Date, Time, Purpose */}
                  <div className="flex flex-wrap gap-3 text-xs text-gray-600 mb-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-yellow-500" />
                      {new Date(apt.date).toLocaleDateString('en-PH', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-yellow-500" />
                      {apt.timeSlot}
                    </span>
                  </div>

                  {apt.purpose && <p className="text-xs text-gray-600"><span className="font-semibold">Purpose:</span> {apt.purpose}</p>}
                  {apt.narrativeSummary && (
                    <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800">
                      <p className="font-semibold uppercase mb-1">Session Summary:</p>
                      <div className="space-y-3">
                        {apt.narrativeSummary.split(/\n\n---/).map((section, idx) => (
                          <div key={idx}>
                            {idx === 0 ? (
                              <p className="whitespace-pre-wrap">{section}</p>
                            ) : (
                              <div className="border-t border-blue-300 pt-2">
                                <p className="font-semibold text-blue-700 mb-1">--- {section.split('\n')[0]}</p>
                                <p className="whitespace-pre-wrap">{section.substring(section.indexOf('\n') + 1)}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {apt.notes && <p className="text-xs text-gray-500 mt-1"><span className="font-semibold">Notes:</span> {apt.notes}</p>}

                  {/* Action Buttons */}
                  {apt.status === 'pending' && (
                    <div className="space-y-2 mt-3">
                      <button
                        onClick={() => handleAppointmentAction(apt.id, 'confirm')}
                        className="w-full flex items-center justify-center gap-1 bg-green-600 hover:bg-green-700 text-white font-bold py-1.5 rounded text-xs uppercase tracking-wide transition"
                      >
                        <CheckCircle className="w-3 h-3" /> Accept
                      </button>
                      <div className="flex gap-2">
                        {canReschedule(apt) ? (
                          <button
                            onClick={() => {
                              setRescheduleDialog({ open: true, appointment: apt });
                              setRescheduleData({ date: apt.date, timeSlot: apt.timeSlot });
                            }}
                            className="flex-1 flex items-center justify-center gap-1 bg-blue-50 hover:bg-blue-100 border border-blue-300 text-blue-700 font-bold py-1.5 rounded text-xs uppercase tracking-wide transition"
                          >
                            <RefreshCw className="w-3 h-3" /> Reschedule
                          </button>
                        ) : (
                          <div className="flex-1 flex items-center justify-center bg-gray-50 border border-gray-300 text-gray-400 py-1.5 rounded text-xs">
                            <span className="italic">Max reschedules</span>
                          </div>
                        )}
                        {canTransfer(apt) ? (
                          <button
                            onClick={() => {
                              setTransferDialog({ open: true, appointment: apt });
                              setTransferCounselorId('');
                            }}
                            className="flex-1 flex items-center justify-center gap-1 bg-orange-50 hover:bg-orange-100 border border-orange-300 text-orange-700 font-bold py-1.5 rounded text-xs uppercase tracking-wide transition"
                          >
                            <ArrowRightLeft className="w-3 h-3" /> Transfer
                          </button>
                        ) : (
                          <div className="flex-1 flex items-center justify-center bg-gray-50 border border-gray-300 text-gray-400 py-1.5 rounded text-xs">
                            <span className="italic">No counselors</span>
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => handleAppointmentAction(apt.id, 'cancel')}
                        className="w-full flex items-center justify-center gap-1 bg-red-50 hover:bg-red-100 border border-red-300 text-red-700 font-bold py-1.5 rounded text-xs uppercase tracking-wide transition"
                      >
                        <XCircle className="w-3 h-3" /> Decline
                      </button>
                      {(apt.rescheduleCount && apt.rescheduleCount > 0) || (apt.transferHistory && apt.transferHistory.length > 0) ? (
                        <div className="text-xs text-gray-500 space-y-0.5 mt-2">
                          {apt.rescheduleCount && apt.rescheduleCount > 0 && (
                            <p className="italic">Rescheduled {apt.rescheduleCount} time{apt.rescheduleCount !== 1 ? 's' : ''} ({3 - apt.rescheduleCount} remaining)</p>
                          )}
                          {apt.transferHistory && apt.transferHistory.length > 0 && (
                            <p className="italic">Transferred {apt.transferHistory.length} time{apt.transferHistory.length !== 1 ? 's' : ''}</p>
                          )}
                        </div>
                      ) : null}
                    </div>
                  )}
                  {apt.status === 'confirmed' && (
                    <div className="mt-3">
                      <button
                        onClick={() => handleAppointmentAction(apt.id, 'complete')}
                        className="w-full flex items-center justify-center gap-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 rounded text-xs uppercase tracking-wide transition"
                      >
                        <FileText className="w-3 h-3" /> Add Report
                      </button>
                    </div>
                  )}
                  {apt.status === 'completed' && (
                    <button
                      onClick={() => openReportForCompleted(apt)}
                      className="mt-3 w-full flex items-center justify-center gap-1 bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-1.5 rounded text-xs uppercase tracking-wide transition"
                    >
                      <FileText className="w-3 h-3" /> {apt.narrativeSummary ? 'Edit Report' : 'Add Report'}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Reschedule Dialog */}
      <Dialog open={rescheduleDialog.open} onOpenChange={(open) => setRescheduleDialog({ open, appointment: null })}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="uppercase tracking-wide text-gray-900 flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-blue-500" />
              Reschedule Appointment
            </DialogTitle>
            <DialogDescription className="sr-only">
              Reschedule the appointment to a different date and time
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {rescheduleDialog.appointment && (
              <>
                <div className="p-3 bg-gray-50 border border-gray-200 rounded">
                  <p className="text-xs font-bold uppercase text-gray-700 mb-2">Current Appointment</p>
                  <p className="text-xs text-gray-600"><span className="font-semibold">Student:</span> {rescheduleDialog.appointment.studentName}</p>
                  <p className="text-xs text-gray-600"><span className="font-semibold">Date:</span> {new Date(rescheduleDialog.appointment.date).toLocaleDateString('en-PH', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <p className="text-xs text-gray-600"><span className="font-semibold">Time:</span> {rescheduleDialog.appointment.timeSlot}</p>
                </div>
                {rescheduleDialog.appointment.rescheduleCount !== undefined && rescheduleDialog.appointment.rescheduleCount > 0 && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                    <p className="text-xs font-bold uppercase text-blue-700 mb-1">Reschedule Status</p>
                    <p className="text-xs text-blue-600">
                      This appointment has been rescheduled {rescheduleDialog.appointment.rescheduleCount} time{rescheduleDialog.appointment.rescheduleCount !== 1 ? 's' : ''}.
                      {' '}{3 - rescheduleDialog.appointment.rescheduleCount} reschedule{3 - rescheduleDialog.appointment.rescheduleCount !== 1 ? 's' : ''} remaining.
                    </p>
                  </div>
                )}
              </>
            )}
            <div>
              <Label className="text-xs uppercase font-bold text-gray-700">New Date *</Label>
              <Input
                type="date"
                value={rescheduleData.date}
                onChange={(e) => setRescheduleData({ ...rescheduleData, date: e.target.value })}
                className="mt-1 border-2 border-gray-300"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <Label className="text-xs uppercase font-bold text-gray-700">New Time Slot *</Label>
              <Select value={rescheduleData.timeSlot} onValueChange={(v) => setRescheduleData({ ...rescheduleData, timeSlot: v })}>
                <SelectTrigger className="mt-1 border-2 border-gray-300">
                  <SelectValue placeholder="Select time slot" />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((slot) => (
                    <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={handleReschedule}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                Reschedule
              </button>
              <button
                onClick={() => setRescheduleDialog({ open: false, appointment: null })}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Transfer Dialog */}
      <Dialog open={transferDialog.open} onOpenChange={(open) => setTransferDialog({ open, appointment: null })}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="uppercase tracking-wide text-gray-900 flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-orange-500" />
              Transfer Appointment
            </DialogTitle>
            <DialogDescription className="sr-only">
              Transfer the appointment to another counselor
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {transferDialog.appointment && (
              <>
                <div className="p-3 bg-gray-50 border border-gray-200 rounded">
                  <p className="text-xs font-bold uppercase text-gray-700 mb-2">Appointment Details</p>
                  <p className="text-xs text-gray-600"><span className="font-semibold">Student:</span> {transferDialog.appointment.studentName}</p>
                  <p className="text-xs text-gray-600"><span className="font-semibold">Program:</span> {transferDialog.appointment.program}</p>
                  <p className="text-xs text-gray-600"><span className="font-semibold">Date:</span> {new Date(transferDialog.appointment.date).toLocaleDateString('en-PH', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <p className="text-xs text-gray-600"><span className="font-semibold">Time:</span> {transferDialog.appointment.timeSlot}</p>
                </div>
                {transferDialog.appointment.transferHistory && transferDialog.appointment.transferHistory.length > 0 && (
                  <div className="p-3 bg-orange-50 border border-orange-200 rounded">
                    <p className="text-xs font-bold uppercase text-orange-700 mb-1">Transfer History</p>
                    <p className="text-xs text-orange-600">This appointment has been transferred {transferDialog.appointment.transferHistory.length} time{transferDialog.appointment.transferHistory.length !== 1 ? 's' : ''}. Previous counselors are excluded from the list below.</p>
                  </div>
                )}
              </>
            )}
            <div>
              <Label className="text-xs uppercase font-bold text-gray-700">Transfer to Counselor *</Label>
              <Select value={transferCounselorId} onValueChange={setTransferCounselorId}>
                <SelectTrigger className="mt-1 border-2 border-gray-300">
                  <SelectValue placeholder="Select a counselor" />
                </SelectTrigger>
                <SelectContent>
                  {transferDialog.appointment && getAvailableCounselorsForTransfer(transferDialog.appointment).map((counselor) => (
                    <SelectItem key={counselor.id} value={counselor.id}>
                      {counselor.firstName} {counselor.lastName}
                      {counselor.assignedPrograms && counselor.assignedPrograms.length > 0 && (
                        <span className="text-xs text-gray-500 ml-2">
                          ({counselor.assignedPrograms.slice(0, 2).join(', ')}{counselor.assignedPrograms.length > 2 ? '...' : ''})
                        </span>
                      )}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500 mt-1 italic">Note: The appointment will be set to pending status for the new counselor to accept.</p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={handleTransfer}
                className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                Transfer
              </button>
              <button
                onClick={() => setTransferDialog({ open: false, appointment: null })}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Faculty Report Dialog */}
      <Dialog open={facultyReportDialog.open} onOpenChange={(open) => setFacultyReportDialog({ open, referral: null })}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="uppercase tracking-wide text-gray-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500" />
              Faculty Referral Report
            </DialogTitle>
            <DialogDescription className="sr-only">
              Submit a report for the faculty referral
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {facultyReportDialog.referral && (
              <div className="p-3 bg-gray-50 border border-gray-200 rounded">
                <p className="text-xs font-bold uppercase text-gray-700 mb-2">Referral Details</p>
                <p className="text-xs text-gray-600"><span className="font-semibold">Student:</span> {facultyReportDialog.referral.studentName}</p>
                <p className="text-xs text-gray-600"><span className="font-semibold">Faculty:</span> {facultyReportDialog.referral.facultyName} ({facultyReportDialog.referral.facultyEmail})</p>
                <p className="text-xs text-gray-600"><span className="font-semibold">Reason:</span> {facultyReportDialog.referral.referralReason}</p>
              </div>
            )}
            <div>
              <Label className="text-xs uppercase font-bold text-gray-700">Short Report for Faculty *</Label>
              <Textarea
                placeholder="Write a brief report for the referring faculty... (Keep it concise and professional)"
                value={facultyShortReport}
                onChange={(e) => setFacultyShortReport(e.target.value)}
                className="mt-1 border-2 border-gray-300 focus:border-yellow-500 min-h-[120px]"
                required
              />
              <p className="text-xs text-gray-500 mt-1 italic">This report will be shared with the faculty member who made the referral.</p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={handleSubmitFacultyReport}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                Submit Report
              </button>
              <button
                onClick={() => setFacultyReportDialog({ open: false, referral: null })}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2 rounded uppercase text-sm tracking-wide transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}