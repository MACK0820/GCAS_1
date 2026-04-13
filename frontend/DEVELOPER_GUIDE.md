# Developer Quick Start Guide

Welcome to the Guidance and Counseling Appointment System! This guide will help you get started quickly.

---

## 📁 Project Structure

```
src/app/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui primitives
│   ├── AppointmentCard.tsx
│   ├── StatsCard.tsx
│   ├── ProfileField.tsx
│   ├── EmptyState.tsx
│   ├── ErrorState.tsx
│   ├── AppointmentCardSkeleton.tsx
│   └── BookAppointment.tsx
├── hooks/              # Custom React hooks
│   ├── useAppointments.ts
│   ├── useProfile.ts
│   └── useStatistics.ts
├── pages/              # Page components
│   ├── StudentDashboard.tsx
│   ├── CounselorDashboard.tsx
│   ├── AdminDashboard.tsx
│   ├── SuperAdminDashboard.tsx
│   ├── LoginPage.tsx
│   ├── FirstTimeStudentSetup.tsx
│   └── NotFound.tsx
├── services/           # API service layer
│   └── api.ts
├── utils/              # Utility functions
│   └── formatters.ts
├── lib/                # Core libraries
│   ├── auth.ts
│   └── mockData.ts
└── routes.ts           # Application routes
```

---

## 🎯 Common Tasks

### Adding a New Component

1. Create component file in `/src/app/components/`
2. Define TypeScript props interface
3. Build component using Tailwind CSS
4. Export component
5. Document in `COMPONENTS.md`

**Example:**
```tsx
// /src/app/components/NewCard.tsx
interface NewCardProps {
  title: string;
  description?: string;
  onClick?: () => void;
}

export function NewCard({ title, description, onClick }: NewCardProps) {
  return (
    <div className="p-4 border-2 border-gray-200 rounded-lg">
      <h3 className="font-bold">{title}</h3>
      {description && <p className="text-sm text-gray-600">{description}</p>}
      {onClick && (
        <button
          onClick={onClick}
          className="mt-2 bg-yellow-400 hover:bg-yellow-500 px-4 py-2 rounded"
        >
          Action
        </button>
      )}
    </div>
  );
}
```

---

### Adding a New Hook

1. Create hook file in `/src/app/hooks/`
2. Define hook logic with loading/error states
3. Return useful values and functions
4. Document usage

**Example:**
```tsx
// /src/app/hooks/useCounselors.ts
import { useState, useEffect } from 'react';
import { fetchCounselors } from '../services/api';

export function useCounselors() {
  const [counselors, setCounselors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCounselors()
      .then(data => setCounselors(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { counselors, loading, error };
}
```

---

### Adding a New API Endpoint

1. Open `/src/app/services/api.ts`
2. Add function with proper typing
3. Implement mock version (localStorage)
4. Add TODO comment for backend
5. Document in `API_INTEGRATION.md`

**Example:**
```tsx
// /src/app/services/api.ts
export const fetchCounselors = async (): Promise<Counselor[]> => {
  // TODO: Replace with actual API call
  // const response = await fetch(`${API_BASE_URL}/counselors`);
  // return response.json();

  const counselors = JSON.parse(localStorage.getItem('counselors') || '[]');
  return counselors;
};
```

---

### Adding Loading States

Use the skeleton pattern:

```tsx
{loading ? (
  <ComponentSkeleton />
) : (
  <Component data={data} />
)}
```

**Example Skeleton:**
```tsx
export function CardSkeleton() {
  return (
    <div className="p-4 animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
      <div className="h-3 bg-gray-200 rounded w-full"></div>
    </div>
  );
}
```

---

### Adding Error States

Use the ErrorState component:

```tsx
{error ? (
  <ErrorState
    message={error}
    onRetry={retry}
  />
) : (
  <YourContent />
)}
```

---

### Adding Empty States

Use the EmptyState component:

```tsx
{items.length === 0 ? (
  <EmptyState
    icon={IconName}
    title="No items found"
    description="Add your first item to get started"
    action={{
      label: 'Add Item',
      onClick: () => setShowForm(true),
    }}
  />
) : (
  items.map(item => <ItemCard key={item.id} item={item} />)
)}
```

---

## 🎨 Styling Guidelines

### Use Tailwind CSS Classes

**Spacing:**
- Padding: `p-2`, `p-4`, `p-5`
- Margin: `m-2`, `m-4`, `mb-6`
- Gap: `gap-2`, `gap-3`, `gap-4`

**Colors:**
- Primary: `bg-yellow-400`, `text-yellow-600`
- Success: `bg-green-100`, `text-green-800`
- Error: `bg-red-100`, `text-red-800`
- Neutral: `bg-gray-100`, `text-gray-900`

**Typography:**
- Headers: `font-bold uppercase tracking-wide`
- Labels: `text-xs uppercase font-semibold`
- Body: `text-sm text-gray-900`

**Borders:**
- Default: `border-2 border-gray-200`
- Primary: `border-2 border-yellow-400`

**Shadows:**
- Card: `shadow`
- Modal: `shadow-xl`, `shadow-2xl`

**Responsive:**
- Mobile first: start without prefix
- Tablet: `md:` prefix
- Desktop: `lg:` prefix

**Example:**
```tsx
<div className="p-4 border-2 border-gray-200 rounded-lg shadow hover:shadow-lg transition">
  <h3 className="font-bold text-gray-900 uppercase tracking-wide">Title</h3>
  <p className="text-sm text-gray-600 mt-1">Description</p>
</div>
```

---

## 🔧 Common Patterns

### Complete State Handling

```tsx
function MyComponent() {
  const { data, loading, error, refresh } = useMyData();

  return (
    <div>
      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : data.length === 0 ? (
        <EmptyState
          icon={Icon}
          title="No data"
          description="Get started by adding data"
        />
      ) : (
        data.map(item => <ItemCard key={item.id} item={item} />)
      )}
    </div>
  );
}
```

### Form Handling

```tsx
const [formData, setFormData] = useState({
  field1: '',
  field2: '',
});

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    await apiCall(formData);
    toast.success('Success!');
    onSuccess();
  } catch (error) {
    toast.error('Failed to submit');
  }
};
```

### Modal Pattern

```tsx
const [showModal, setShowModal] = useState(false);

return (
  <>
    <button onClick={() => setShowModal(true)}>Open</button>

    {showModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
        <div className="bg-white rounded-lg shadow-2xl max-w-md w-full">
          <div className="p-4 border-b">
            <h3 className="font-bold">Modal Title</h3>
          </div>
          <div className="p-4">Content</div>
          <div className="p-4 border-t flex gap-2">
            <button onClick={() => setShowModal(false)}>Cancel</button>
            <button onClick={handleConfirm}>Confirm</button>
          </div>
        </div>
      </div>
    )}
  </>
);
```

---

## 🧪 Testing Tips

### Component Testing

```tsx
// Test loading state
expect(screen.getByTestId('skeleton')).toBeInTheDocument();

// Test error state
expect(screen.getByText(/error message/i)).toBeInTheDocument();

// Test empty state
expect(screen.getByText(/no items/i)).toBeInTheDocument();

// Test data rendering
expect(screen.getByText(item.name)).toBeInTheDocument();
```

### Hook Testing

```tsx
const { result } = renderHook(() => useMyHook());

await waitFor(() => {
  expect(result.current.loading).toBe(false);
});

expect(result.current.data).toHaveLength(3);
```

---

## 🐛 Debugging

### Common Issues

**1. Component not updating:**
- Check if state is being set correctly
- Verify useEffect dependencies
- Check if data is being mutated

**2. API not working:**
- Check API_BASE_URL in `.env`
- Verify network tab in DevTools
- Check localStorage data format

**3. Styling not applying:**
- Check Tailwind class names
- Verify no conflicting styles
- Check if purge is removing classes

**4. TypeScript errors:**
- Check interface definitions
- Verify prop types
- Check null/undefined handling

---

## 📚 Helpful Resources

### Internal Documentation
- `/COMPONENTS.md` - Component reference
- `/API_INTEGRATION.md` - Backend integration guide
- `/UPGRADE_SUMMARY.md` - What was upgraded
- `/BEFORE_AFTER_COMPARISON.md` - Code examples

### External Resources
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [React Hooks Docs](https://react.dev/reference/react)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Lucide Icons](https://lucide.dev/)

---

## 🚀 Deployment Checklist

Before deploying to production:

- [ ] Update `API_BASE_URL` in `.env`
- [ ] Replace all localStorage with real API calls
- [ ] Add authentication headers to API calls
- [ ] Test all features end-to-end
- [ ] Remove console.log statements
- [ ] Add error tracking (Sentry, etc.)
- [ ] Test on different browsers
- [ ] Test on mobile devices
- [ ] Review accessibility
- [ ] Run performance audit
- [ ] Set up monitoring
- [ ] Configure CORS on backend
- [ ] Set up SSL/HTTPS
- [ ] Test error scenarios
- [ ] Verify all environment variables

---

## 💡 Best Practices

1. **Always handle all states**: loading, error, empty, data
2. **Use TypeScript**: Define interfaces for all data
3. **Keep components small**: Single responsibility
4. **Reuse components**: Don't repeat yourself
5. **Use semantic HTML**: Proper tags for accessibility
6. **Mobile first**: Start with mobile, scale up
7. **Test edge cases**: Empty, error, loading states
8. **Document your code**: Comments for complex logic
9. **Use meaningful names**: Clear variable and function names
10. **Follow the patterns**: Consistency is key

---

## 🤝 Contributing

When adding new features:

1. Follow existing patterns
2. Create reusable components
3. Add proper TypeScript types
4. Handle all UI states
5. Update documentation
6. Test thoroughly
7. Request code review

---

## 📞 Need Help?

- Check documentation files
- Review existing code for patterns
- Look at component examples
- Refer to external docs
- Ask team members

---

**Happy Coding! 🎉**
