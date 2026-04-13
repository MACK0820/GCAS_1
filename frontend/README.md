# Guidance and Counseling Appointment System

A modern, production-ready web application for managing guidance and counseling appointments at Technological Institute of the Philippines (TIP).

---

## 🌟 Features

### For Students
- **Book Appointments** - Schedule counseling sessions with assigned counselors
- **View Sessions** - Track upcoming, completed, and cancelled appointments
- **Reschedule** - Modify appointments up to 3 hours before scheduled time (max 3 times)
- **Profile Management** - Update personal information and change password
- **Assessment Tools** - Take career, personality, and learning style assessments (coming soon)

### For Counselors
- **Manage Appointments** - View and manage student appointments
- **Session Notes** - Add narrative summaries and session notes
- **Student Reports** - Create and manage counseling reports
- **Program Assignment** - Handle students from assigned programs
- **Availability Management** - Set availability for appointments

### For Admins
- **User Management** - Manage students, counselors, and admin accounts
- **Appointment Oversight** - View and manage all appointments
- **System Reports** - Handle system issues and bug reports
- **Analytics** - View appointment statistics and trends

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ or compatible runtime
- pnpm 8.0+

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
# Note: Do NOT run vite or npm run dev manually
# The Vite dev server is already running in this environment
```

The application will be available in the preview surface.

---

## 📁 Project Structure

```
src/app/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI primitives (shadcn/ui)
│   ├── AppointmentCard.tsx
│   ├── StatsCard.tsx
│   ├── ProfileField.tsx
│   ├── EmptyState.tsx
│   ├── ErrorState.tsx
│   ├── AppointmentCardSkeleton.tsx
│   └── BookAppointment.tsx
├── hooks/              # Custom React hooks
│   ├── useAppointments.ts    # Fetch and manage appointments
│   ├── useProfile.ts          # Fetch and manage user profile
│   └── useStatistics.ts       # Fetch appointment statistics
├── pages/              # Page components (routes)
│   ├── StudentDashboard.tsx
│   ├── CounselorDashboard.tsx
│   ├── AdminDashboard.tsx
│   ├── SuperAdminDashboard.tsx
│   ├── LoginPage.tsx
│   ├── FirstTimeStudentSetup.tsx
│   └── NotFound.tsx
├── services/           # API service layer
│   └── api.ts         # Centralized API calls (backend-ready)
├── utils/              # Utility functions
│   └── formatters.ts  # Data formatting helpers
└── lib/                # Core libraries
    ├── auth.ts        # Authentication helpers
    └── mockData.ts    # Mock data and types
```

---

## 🛠️ Tech Stack

### Frontend
- **React 18.3** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling
- **React Router 7** - Navigation
- **Lucide Icons** - Icon library
- **Radix UI** - Accessible UI primitives
- **Sonner** - Toast notifications

### Build Tools
- **Vite 6** - Build tool and dev server
- **pnpm** - Package manager

---

## 📖 Documentation

### For Developers
- **[DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)** - Quick start for developers
- **[COMPONENTS.md](./COMPONENTS.md)** - Component documentation and usage
- **[API_INTEGRATION.md](./API_INTEGRATION.md)** - Backend integration guide

### For Reference
- **[UPGRADE_SUMMARY.md](./UPGRADE_SUMMARY.md)** - Overview of improvements made
- **[BEFORE_AFTER_COMPARISON.md](./BEFORE_AFTER_COMPARISON.md)** - Code comparison examples

---

## 🎨 Design System

### Colors
- **Primary**: Yellow (TIP brand color) - `yellow-400`, `yellow-500`
- **Success**: Green - `green-100`, `green-800`
- **Warning**: Yellow/Amber - `yellow-100`, `yellow-800`
- **Error**: Red - `red-100`, `red-800`
- **Info**: Blue - `blue-100`, `blue-800`
- **Neutral**: Gray scale - `gray-100` to `gray-900`

### Typography
- **Headers**: Bold, uppercase, wide tracking
- **Labels**: Extra small, uppercase, semibold
- **Body**: Small, gray-900
- **Subtext**: Extra small, gray-500

---

## 🔌 Backend Integration

### Current State
The application currently uses **localStorage** as a mock backend. All API calls are abstracted through a service layer (`/src/app/services/api.ts`).

### Integration Steps

1. **Set up backend** with endpoints matching `/API_INTEGRATION.md`
2. **Update environment variables**:
   ```env
   REACT_APP_API_URL=https://your-backend.com/api
   ```
3. **Replace mock implementations** in `/src/app/services/api.ts`:
   ```typescript
   // Uncomment real API calls
   // Comment out localStorage fallbacks
   ```
4. **Add authentication** token management
5. **Test all endpoints** end-to-end

See [API_INTEGRATION.md](./API_INTEGRATION.md) for detailed instructions.

---

## 🎯 User Roles

### Student
- Email format: `s{name}@tip.edu.ph`
- Can book, reschedule, and view appointments
- Can update profile and change password
- Can take assessments

### Counselor
- Email format: `c{name}@tip.edu.ph`
- Can manage appointments for assigned programs
- Can add session notes and reports
- Can view student information

### Admin
- Email format: `a{name}@tip.edu.ph`
- Can manage counselors and students
- Can view all appointments
- Can handle system reports

### Super Admin
- Email format: `a{name}@tip.edu.ph`
- Full system access
- Can manage all users
- Can view analytics

---

## 🧪 Testing

### Test Accounts

**Student:**
- Email: `sjuan@tip.edu.ph`
- Password: `student123`

**Counselor:**
- Email: `cche@tip.edu.ph`
- Password: `che123`

**Admin:**
- Email: `aranya@tip.edu.ph`
- Password: `admin123`

**Super Admin:**
- Email: `amsantos@tip.edu.ph`
- Password: `super123`

---

## 📱 Features by Role

### Student Dashboard
✅ View upcoming and all appointments
✅ Book new appointments
✅ Reschedule appointments (up to 3 times)
✅ View appointment statistics
✅ Edit profile information
✅ Change password
✅ Assessment tools (coming soon)

### Counselor Dashboard
✅ View assigned student appointments
✅ Accept/reject appointment requests
✅ Add session notes
✅ Write narrative summaries
✅ Mark appointments as completed
✅ View student information
✅ Manage availability

### Admin Dashboard
✅ Manage counselor accounts
✅ View all appointments
✅ Handle system reports
✅ Assign programs to counselors
✅ View statistics

### Super Admin Dashboard
✅ All admin features
✅ Manage admin accounts
✅ System-wide analytics
✅ User management

---

## 🔒 Security Features

- Password validation (min 8 characters)
- Role-based access control
- Protected routes
- Input validation
- XSS prevention
- CSRF protection (when backend integrated)
- Session management

---

## 📊 Key Improvements

### Code Quality
- ✅ **Component-based architecture** - 7 reusable components
- ✅ **Custom hooks** - 3 data fetching hooks
- ✅ **API service layer** - Centralized API calls
- ✅ **Utility functions** - 12 helper functions
- ✅ **TypeScript** - Full type coverage

### User Experience
- ✅ **Loading states** - Skeleton screens
- ✅ **Error handling** - Retry functionality
- ✅ **Empty states** - Helpful messages
- ✅ **Responsive design** - Mobile and desktop
- ✅ **Toast notifications** - User feedback
- ✅ **Bilingual labels** - English/Filipino

### Performance
- ✅ **Auto-refresh** - Real-time updates (configurable)
- ✅ **Optimized renders** - React best practices
- ✅ **Lazy loading** - Code splitting ready
- ✅ **Memoization** - Where beneficial

---

## 🚧 Upcoming Features

- [ ] Real-time notifications
- [ ] Email notifications
- [ ] Career assessment tool
- [ ] Personality test
- [ ] Learning style assessment
- [ ] File attachments
- [ ] Export reports (PDF)
- [ ] Calendar integration
- [ ] SMS notifications
- [ ] Mobile app

---

## 🤝 Contributing

1. Follow existing code patterns
2. Use TypeScript for all new code
3. Create reusable components
4. Handle all UI states (loading, error, empty, data)
5. Update documentation
6. Test thoroughly

See [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md) for detailed guidelines.

---

## 📞 Support

### Documentation
- [Developer Guide](./DEVELOPER_GUIDE.md)
- [Component Reference](./COMPONENTS.md)
- [API Integration](./API_INTEGRATION.md)

### Issues
- Report bugs via GitHub issues
- Check existing documentation first
- Provide detailed reproduction steps

---

## 📝 License

Proprietary - Technological Institute of the Philippines (TIP)

---

## 👥 Team

Built for TIP Guidance and Counseling Office

---

## 🙏 Acknowledgments

- TIP Guidance and Counseling team
- shadcn/ui for UI components
- Tailwind CSS team
- React and Vite communities

---

**Made with ❤️ for TIP students and counselors**
