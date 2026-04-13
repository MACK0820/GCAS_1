const API_BASE_URL = "http://localhost:5001/api";

export const bookAppointment = async (data) => {
  const res = await fetch(`${API_BASE_URL}/appointments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error("Failed to book appointment");
  return res.json();
};

export const getAppointments = async (studentId) => {
  const url = studentId
    ? `${API_BASE_URL}/appointments?studentId=${studentId}`
    : `${API_BASE_URL}/appointments`;

  const res = await fetch(url);

  if (!res.ok) throw new Error("Failed to fetch appointments");
  return res.json();
};

export const updateAppointment = async (id, updates) => {
  const res = await fetch(`${API_BASE_URL}/appointments/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });

  if (!res.ok) throw new Error("Failed to update appointment");
  return res.json();
};

export const deleteAppointment = async (id) => {
  const res = await fetch(`${API_BASE_URL}/appointments/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) throw new Error("Failed to delete appointment");
  return res.json();
};

export const fetchStudentStatistics = async (studentId) => {
  const appointments = await getAppointments(studentId);

  return {
    total: appointments.length,
    upcoming: appointments.filter(
      (a) => a.BookingStatus === "pending" || a.BookingStatus === "confirmed"
    ).length,
    completed: appointments.filter((a) => a.BookingStatus === "completed").length,
    cancelled: appointments.filter((a) => a.BookingStatus === "cancelled").length,
  };
};

export const fetchCounselorStatistics = async (counselorId) => {
  const appointments = await getAppointments();

  return {
    total: appointments.filter((a) => a.CounselorID == counselorId).length,
    pending: appointments.filter((a) => a.BookingStatus === "pending").length,
    confirmed: appointments.filter((a) => a.BookingStatus === "confirmed").length,
    completed: appointments.filter((a) => a.BookingStatus === "completed").length,
  };
};