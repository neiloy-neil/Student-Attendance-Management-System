// API service for the attendance management system
const API_BASE_URL = '/api';

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: any;
}

// Login endpoint
export const login = async (credentials: LoginCredentials): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Login failed');
  }

  return response.json();
};

// Get all students or students for a specific class
export const getStudents = async (token: string, classId?: string) => {
  const url = classId 
    ? `${API_BASE_URL}/students?classId=${classId}`
    : `${API_BASE_URL}/students`;

  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to fetch students');
  }

  return response.json();
};

// Create a new student
export const createStudent = async (token: string, studentData: any) => {
  const response = await fetch(`${API_BASE_URL}/students`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(studentData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to create student');
  }

  return response.json();
};

// Update a student
export const updateStudent = async (token: string, studentId: string, studentData: any) => {
  const response = await fetch(`${API_BASE_URL}/students/${studentId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(studentData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to update student');
  }

  return response.json();
};

// Get all classes
export const getClasses = async (token: string) => {
  const response = await fetch(`${API_BASE_URL}/classes`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to fetch classes');
  }

  return response.json();
};

// Create a new class
export const createClass = async (token: string, className: string) => {
  const response = await fetch(`${API_BASE_URL}/classes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ name: className }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to create class');
  }

  return response.json();
};

// Update a class
export const updateClass = async (token: string, classId: string, className: string) => {
  const response = await fetch(`${API_BASE_URL}/classes/${classId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ name: className }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to update class');
  }

  return response.json();
};

// Get attendance records with optional filters
export const getAttendanceRecords = async (token: string, filters?: {
  classId?: string;
  studentId?: string;
  date?: string;
}) => {
  let url = `${API_BASE_URL}/attendance`;
  
  if (filters) {
    const queryParams = new URLSearchParams();
    if (filters.classId) queryParams.append('classId', filters.classId);
    if (filters.studentId) queryParams.append('studentId', filters.studentId);
    if (filters.date) queryParams.append('date', filters.date);
    if (queryParams.toString()) {
      url += `?${queryParams.toString()}`;
    }
  }

  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to fetch attendance records');
  }

  return response.json();
};

// Mark attendance for a class on a specific date
export interface AttendanceResponse {
  message: string;
  savedRecords: any[];
  errors: any[];
}

export const markAttendance = async (
  token: string,
  classId: string,
  date: string,
  records: { studentId: string; status: 'present' | 'absent' }[]
): Promise<AttendanceResponse> => {
  const response = await fetch(`${API_BASE_URL}/attendance`, { // Changed from /attendance/mark to /attendance
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      classId,
      date,
      records,
    }),
  });

  // Check if response is JSON before trying to parse it
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Server returned non-JSON response: ${text}`);
  }

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to mark attendance');
  }

  return response.json();
};

// Get attendance summary for a class on a specific date
export const getAttendanceSummary = async (
  token: string,
  classId: string,
  date: string
) => {
  const response = await fetch(`${API_BASE_URL}/attendance/summary/${classId}/${date}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  // Check if response is JSON before trying to parse it
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Server returned non-JSON response: ${text}`);
  }

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to fetch attendance summary');
  }

  return response.json();
};

// Delete a class
export const deleteClass = async (token: string, classId: string) => {
  const response = await fetch(`${API_BASE_URL}/classes/${classId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to delete class');
  }

  return response.json();
};

// Delete a student
export const deleteStudent = async (token: string, studentId: string) => {
  const response = await fetch(`${API_BASE_URL}/students/${studentId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to delete student');
  }

  return response.json();
};
