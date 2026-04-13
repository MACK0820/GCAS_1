# Reusable Components Documentation

This document provides an overview of all reusable components in the Guidance and Counseling Appointment System.

## Component Architecture

```
src/app/components/
├── ui/                      # shadcn/ui components (base UI primitives)
├── AppointmentCard.tsx      # Display appointment details
├── StatsCard.tsx           # Display statistics
├── ProfileField.tsx        # Display profile field
├── EmptyState.tsx          # Empty state message
├── ErrorState.tsx          # Error state with retry
├── AppointmentCardSkeleton.tsx  # Loading skeleton
└── BookAppointment.tsx     # Booking form
```

---

## 1. AppointmentCard

**Location:** `/src/app/components/AppointmentCard.tsx`

**Purpose:** Displays appointment details with status badges and action buttons.

**Props:**
```typescript
interface AppointmentCardProps {
  appointment: Appointment;
  onReschedule?: (appointment: Appointment) => void;
  canReschedule?: boolean;
  rescheduleMessage?: string;
}
```

**Usage:**
```tsx
<AppointmentCard
  appointment={appointment}
  onReschedule={(apt) => handleReschedule(apt)}
  canReschedule={canReschedule(apt)}
  rescheduleMessage={getRescheduleMessage(apt)}
/>
```

**Features:**
- Dynamic status badges with color coding
- Date and time display
- Purpose/notes display
- Cancellation reason display (if cancelled)
- Reschedule button (conditional)
- Reschedule count display

---

## 2. StatsCard

**Location:** `/src/app/components/StatsCard.tsx`

**Purpose:** Displays statistical information with loading states.

**Props:**
```typescript
interface StatsCardProps {
  label: string;
  value: number | string;
  variant?: 'default' | 'primary' | 'success' | 'info';
  isLoading?: boolean;
}
```

**Usage:**
```tsx
<StatsCard
  label="Total Sessions"
  value={statistics?.total ?? 0}
  variant="default"
  isLoading={statsLoading}
/>
```

**Variants:**
- `default` - Gray border, white background
- `primary` - Yellow border, yellow background
- `success` - Green border, green background
- `info` - Blue border, blue background

---

## 3. ProfileField

**Location:** `/src/app/components/ProfileField.tsx`

**Purpose:** Displays a single profile field with icon and label.

**Props:**
```typescript
interface ProfileFieldProps {
  label: string;
  value: string | undefined;
  icon: LucideIcon;
}
```

**Usage:**
```tsx
<ProfileField
  label="Email"
  value={user.email}
  icon={User}
/>
```

**Features:**
- Icon display
- Label in uppercase
- Value display (shows "-" if empty)
- Consistent spacing and borders

---

## 4. EmptyState

**Location:** `/src/app/components/EmptyState.tsx`

**Purpose:** Displays when there's no data to show, with optional call-to-action.

**Props:**
```typescript
interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}
```

**Usage:**
```tsx
<EmptyState
  icon={Calendar}
  title="No appointments yet"
  description="Book your first counseling session above"
  action={{
    label: 'Book Appointment',
    onClick: () => setShowBooking(true),
  }}
/>
```

---

## 5. ErrorState

**Location:** `/src/app/components/ErrorState.tsx`

**Purpose:** Displays error message with retry button.

**Props:**
```typescript
interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}
```

**Usage:**
```tsx
<ErrorState
  message={appointmentsError}
  onRetry={refreshAppointments}
/>
```

**Features:**
- Error icon
- Custom title (default: "Something went wrong")
- Error message
- Retry button (optional)

---

## 6. AppointmentCardSkeleton

**Location:** `/src/app/components/AppointmentCardSkeleton.tsx`

**Purpose:** Loading placeholder for appointment cards.

**Props:** None

**Usage:**
```tsx
{loading ? (
  <>
    <AppointmentCardSkeleton />
    <AppointmentCardSkeleton />
    <AppointmentCardSkeleton />
  </>
) : (
  // ... actual content
)}
```

**Features:**
- Pulse animation
- Matches AppointmentCard layout
- Gray placeholder bars

---

## 7. BookAppointment

**Location:** `/src/app/components/BookAppointment.tsx`

**Purpose:** Form for booking new appointments.

**Props:**
```typescript
interface BookAppointmentProps {
  user: User;
  onSuccess: () => void;
}
```

**Usage:**
```tsx
<BookAppointment
  user={user}
  onSuccess={() => {
    setShowBooking(false);
    refreshAppointments();
  }}
/>
```

**Features:**
- Assigned counselor display
- Date picker (excludes Sundays and Mondays)
- Time slot selector (filters past times)
- Purpose dropdown
- Custom purpose input
- Notes textarea
- Automatic counselor reassignment if conflict
- Success/error alerts
- Bilingual labels (English/Filipino)

---

## Custom Hooks

### useAppointments

**Location:** `/src/app/hooks/useAppointments.ts`

**Purpose:** Fetch and manage appointments with auto-refresh.

**Usage:**
```typescript
const {
  appointments,
  loading,
  error,
  refresh
} = useAppointments({
  studentId: user?.id,
  autoRefresh: true,
  refreshInterval: 3000,
});
```

**Options:**
```typescript
interface UseAppointmentsOptions {
  studentId?: string;
  counselorId?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
}
```

---

### useProfile

**Location:** `/src/app/hooks/useProfile.ts`

**Purpose:** Fetch and manage user profile.

**Usage:**
```typescript
const {
  profile,
  loading,
  error,
  updateProfile,
  refresh
} = useProfile();

// Update profile
await updateProfile({
  contactNumber: '09171234567',
  address: '123 Main St'
});
```

---

### useStatistics

**Location:** `/src/app/hooks/useStatistics.ts`

**Purpose:** Fetch appointment statistics.

**Usage:**
```typescript
const {
  statistics,
  loading,
  error,
  refresh
} = useStatistics({
  studentId: user?.id
});

// statistics = { total, upcoming, completed, cancelled }
```

---

## UI State Patterns

### Loading State
```tsx
{loading ? (
  <AppointmentCardSkeleton />
) : (
  <AppointmentCard appointment={apt} />
)}
```

### Error State
```tsx
{error ? (
  <ErrorState message={error} onRetry={refresh} />
) : (
  // ... content
)}
```

### Empty State
```tsx
{items.length === 0 ? (
  <EmptyState
    icon={Calendar}
    title="No items"
    description="Try adding one"
  />
) : (
  items.map(item => ...)
)}
```

### Complete Pattern
```tsx
{loading ? (
  <LoadingSkeleton />
) : error ? (
  <ErrorState message={error} onRetry={refresh} />
) : items.length === 0 ? (
  <EmptyState ... />
) : (
  items.map(item => <ItemCard key={item.id} item={item} />)
)}
```

---

## Styling Conventions

### Color Scheme
- **Primary:** Yellow (`yellow-400`, `yellow-500`)
- **Success:** Green (`green-100`, `green-800`)
- **Warning:** Yellow/Amber (`yellow-100`, `yellow-800`)
- **Error:** Red (`red-100`, `red-800`)
- **Info:** Blue (`blue-100`, `blue-800`)
- **Neutral:** Gray (`gray-100` to `gray-900`)

### Typography
- **Headers:** `font-bold uppercase tracking-wide`
- **Labels:** `text-xs uppercase font-semibold`
- **Body:** `text-sm text-gray-900`
- **Subtext:** `text-xs text-gray-500`

### Spacing
- **Card padding:** `p-4` or `p-5`
- **Gap between items:** `gap-2`, `gap-3`, `gap-4`
- **Margin bottom:** `mb-2`, `mb-4`, `mb-6`

### Borders
- **Default:** `border-2 border-gray-200`
- **Primary:** `border-2 border-yellow-400`
- **Success:** `border-2 border-green-400`

### Responsive Design
- Use `grid` with `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`
- Use `flex` with `flex-wrap` for flexible layouts
- Use `hidden sm:block` for responsive visibility

---

## Best Practices

1. **Always use loading states** - Show skeletons while fetching data
2. **Handle errors gracefully** - Display error messages with retry option
3. **Show empty states** - Guide users when there's no data
4. **Use semantic HTML** - Proper heading hierarchy, buttons vs links
5. **Maintain accessibility** - Proper labels, ARIA attributes
6. **Keep components small** - Single responsibility principle
7. **Use TypeScript** - Proper type definitions for props
8. **Document props** - Clear interfaces and usage examples
9. **Consistent naming** - Use clear, descriptive component names
10. **Reuse UI primitives** - Build on existing shadcn/ui components

---

## Adding New Components

When creating new reusable components:

1. Create file in `/src/app/components/`
2. Define TypeScript interface for props
3. Add JSDoc comments
4. Include loading/error states if applicable
5. Use consistent styling (Tailwind classes)
6. Export as named export
7. Document in this file
8. Add usage examples

**Example Template:**
```tsx
import { LucideIcon } from 'lucide-react';

interface MyComponentProps {
  title: string;
  icon?: LucideIcon;
  onClick?: () => void;
}

/**
 * MyComponent - Brief description
 * 
 * @param title - The title to display
 * @param icon - Optional icon component
 * @param onClick - Optional click handler
 */
export function MyComponent({ title, icon: Icon, onClick }: MyComponentProps) {
  return (
    <div className="p-4 border rounded">
      {Icon && <Icon className="w-5 h-5" />}
      <h3 className="font-bold">{title}</h3>
      {onClick && (
        <button onClick={onClick} className="btn">
          Action
        </button>
      )}
    </div>
  );
}
```
