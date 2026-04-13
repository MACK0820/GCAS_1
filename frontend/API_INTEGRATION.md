# API Integration Guide

This document outlines the API structure needed for backend integration with the Guidance and Counseling Appointment System.

## Base URL

```
https://your-backend-domain.com/api
```

## Authentication

All API requests should include an authentication token:

```
Authorization: Bearer {token}
```

## API Endpoints

### 1. Appointments

#### Get Appointments (Student)
```http
GET /appointments?studentId={studentId}
```

**Response:**
```json
[
  {
    "id": "string",
    "studentId": "string",
    "studentName": "string",
    "counselorId": "string",
    "counselorName": "string",
    "counselorEmail": "string",
    "date": "YYYY-MM-DD",
    "timeSlot": "HH:MM AM/PM - HH:MM AM/PM",
    "status": "pending" | "confirmed" | "completed" | "cancelled",
    "program": "string",
    "purpose": "string",
    "sessionType": "Personal" | "Academic" | "Career" | "Others",
    "notes": "string",
    "narrativeSummary": "string",
    "cancellationReason": "string",
    "createdAt": "ISO 8601 date string",
    "isReportPrivate": boolean,
    "rescheduleCount": number,
    "transferHistory": ["string"]
  }
]
```

#### Get Appointments (Counselor)
```http
GET /appointments?counselorId={counselorId}
```

#### Get All Appointments (Admin)
```http
GET /appointments
```

#### Create Appointment
```http
POST /appointments
Content-Type: application/json

{
  "studentId": "string",
  "studentName": "string",
  "counselorId": "string",
  "counselorName": "string",
  "counselorEmail": "string",
  "date": "YYYY-MM-DD",
  "timeSlot": "string",
  "purpose": "string",
  "sessionType": "string",
  "notes": "string",
  "status": "pending",
  "createdAt": "ISO 8601 date string",
  "rescheduleCount": 0,
  "transferHistory": []
}
```

**Response:**
```json
{
  "id": "string",
  ...appointment data
}
```

#### Update Appointment
```http
PUT /appointments/:id
Content-Type: application/json

{
  "date": "YYYY-MM-DD",
  "timeSlot": "string",
  "status": "string",
  "rescheduleCount": number,
  ...other fields to update
}
```

**Response:**
```json
{
  "id": "string",
  ...updated appointment data
}
```

#### Delete Appointment
```http
DELETE /appointments/:id
```

**Response:**
```json
{
  "success": true,
  "message": "Appointment deleted successfully"
}
```

### 2. User Profile

#### Get Current User Profile
```http
GET /profile
Authorization: Bearer {token}
```

**Response:**
```json
{
  "id": "string",
  "role": "superadmin" | "admin" | "counselor" | "student",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "contactNumber": "string",
  "username": "string",
  "studentId": "string",
  "profileImage": "string",
  "guardianName": "string",
  "guardianContact": "string",
  "dateOfBirth": "YYYY-MM-DD",
  "yearLevel": "string",
  "program": "string",
  "college": "string",
  "sectionId": "string",
  "gender": "string",
  "address": "string",
  "studentStatus": "Regular" | "Irregular" | "Returnee",
  "hasSetPassword": boolean,
  "isAvailable": boolean,
  "assignedPrograms": ["string"],
  "isPendingApproval": boolean
}
```

#### Update User Profile
```http
PUT /profile
Content-Type: application/json
Authorization: Bearer {token}

{
  "contactNumber": "string",
  "address": "string",
  "guardianName": "string",
  "guardianContact": "string",
  ...other fields to update
}
```

**Response:**
```json
{
  ...updated user data
}
```

#### Change Password
```http
PUT /profile/password
Content-Type: application/json
Authorization: Bearer {token}

{
  "currentPassword": "string",
  "newPassword": "string"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password updated successfully"
}
```

### 3. Statistics

#### Get Student Statistics
```http
GET /statistics/student/:studentId
```

**Response:**
```json
{
  "total": number,
  "upcoming": number,
  "completed": number,
  "cancelled": number
}
```

#### Get Counselor Statistics
```http
GET /statistics/counselor/:counselorId
```

**Response:**
```json
{
  "total": number,
  "pending": number,
  "confirmed": number,
  "completed": number
}
```

## Error Responses

All endpoints should return appropriate HTTP status codes:

- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

**Error Response Format:**
```json
{
  "error": "Error message",
  "status": 400,
  "details": "Optional detailed error information"
}
```

## Implementation Notes

### Current Implementation

- All API calls are currently mocked using `localStorage`
- API service layer is located in `/src/app/services/api.ts`
- Each function has a `// TODO: Replace with actual API call` comment marking where to add real API integration

### Migration Steps

1. Set up backend API endpoints matching the structure above
2. Update `API_BASE_URL` in `/src/app/services/api.ts`
3. Replace localStorage calls with actual `fetch()` or `axios` calls
4. Add proper error handling and loading states
5. Implement authentication token management
6. Test all CRUD operations

### Example API Service Update

**Before (Mock):**
```typescript
export const fetchAppointmentsByStudent = async (studentId: string): Promise<Appointment[]> => {
  const storedAppointments = JSON.parse(localStorage.getItem('appointments') || '[]');
  return storedAppointments.filter((apt: Appointment) => apt.studentId === studentId);
};
```

**After (Real API):**
```typescript
export const fetchAppointmentsByStudent = async (studentId: string): Promise<Appointment[]> => {
  const response = await fetch(`${API_BASE_URL}/appointments?studentId=${studentId}`, {
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch appointments');
  }
  
  return response.json();
};
```

## Features Ready for Backend

✅ **Data-Driven Components**
- All UI components use dynamic data from hooks
- No hardcoded values in components

✅ **API Service Layer**
- Centralized API calls in `/src/app/services/api.ts`
- Easy to swap mock with real backend

✅ **React Hooks**
- `useAppointments` - Fetch and manage appointments
- `useProfile` - Fetch and manage user profile
- `useStatistics` - Fetch appointment statistics

✅ **UI States**
- Loading states with skeletons
- Error states with retry functionality
- Empty states with call-to-action

✅ **Reusable Components**
- `AppointmentCard` - Display appointment details
- `StatsCard` - Display statistics
- `ProfileField` - Display profile information
- `EmptyState` - Show empty states
- `ErrorState` - Show error states
- `AppointmentCardSkeleton` - Loading placeholder

## Environment Variables

Add to `.env`:
```
REACT_APP_API_URL=https://your-backend-domain.com/api
REACT_APP_AUTH_TOKEN_KEY=auth_token
```

## Next Steps

1. Set up backend API with the endpoints defined above
2. Update environment variables
3. Replace mock implementations in `services/api.ts`
4. Add authentication token management
5. Test all features end-to-end
6. Deploy and monitor
