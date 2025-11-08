import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../providers/AppProvider';
import { motion } from 'framer-motion';
import { FiCheck, FiX, FiCalendar, FiBook, FiUser, FiSave, FiArrowLeft } from 'react-icons/fi';
import { format } from 'date-fns';

const MarkAttendanceView: React.FC = () => {
  const {
    classes,
    students,
    attendance,
    fetchClasses,
    fetchStudents,
    saveAttendance,
    fetchAttendanceSummary,
    loading,
    error,
  } = useApp();
  
  const navigate = useNavigate();
  
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [attendanceData, setAttendanceData] = useState<Record<string, 'Present' | 'Absent'>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [summary, setSummary] = useState<any>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Fetch classes on component mount
  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  // Fetch students when class is selected
  useEffect(() => {
    if (selectedClassId) {
      fetchStudents(selectedClassId);
    } else {
      // Clear attendance data when no class is selected
      setAttendanceData({});
    }
  }, [selectedClassId, fetchStudents]);

  // Load existing attendance data when date or class changes
  useEffect(() => {
    const loadAttendanceData = async () => {
      if (selectedClassId && selectedDate) {
        try {
          // Fetch existing attendance records for this class and date
          const existingRecords = attendance.filter(
            record => record.classId === selectedClassId && record.date === selectedDate
          );
          
          // Create attendance data object
          const data: Record<string, 'Present' | 'Absent'> = {};
          existingRecords.forEach(record => {
            data[record.studentId] = record.status;
          });
          
          setAttendanceData(data);
          
          // Fetch summary
          setSummaryLoading(true);
          const summaryData = await fetchAttendanceSummary(selectedClassId, selectedDate);
          setSummary(summaryData);
          setSummaryLoading(false);
        } catch (err) {
          console.error('Error loading attendance data:', err);
          setSaveError('Failed to load attendance data: ' + (err as Error).message);
        }
      }
    };
    
    loadAttendanceData();
  }, [selectedClassId, selectedDate, attendance, fetchAttendanceSummary]);

  const handleStatusChange = (studentId: string, status: 'Present' | 'Absent') => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSave = async () => {
    if (!selectedClassId) {
      setSaveError('Please select a class');
      return;
    }
    
    setSaving(true);
    setSaveError('');
    
    try {
      const records: { studentId: string; status: 'Present' | 'Absent' }[] = Object.entries(attendanceData).map(([studentId, status]) => ({
        studentId,
        status
      }));
      
      await saveAttendance(selectedClassId, selectedDate, records);
      
      // Refresh summary after saving
      const summaryData = await fetchAttendanceSummary(selectedClassId, selectedDate);
      setSummary(summaryData);
      
      // Show success message
      alert('Attendance saved successfully!');
    } catch (err: any) {
      console.error('Error saving attendance:', err);
      setSaveError(err.message || 'Failed to save attendance. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const selectedClass = classes.find(c => c.id === selectedClassId);
  const classStudents = students.filter(s => s.classIds?.includes(selectedClassId) || s.classId === selectedClassId);
  
  // Function to get class names for a student
  const getStudentClassNames = (student: any) => {
    const studentClassIds = student.classIds || (student.classId ? [student.classId] : []);
    const studentClasses = classes.filter(c => studentClassIds.includes(c.id));
    return studentClasses.map(c => c.name).join(', ') || 'No classes';
  };
  
  const presentCount = Object.values(attendanceData).filter(status => status === 'Present').length;
  const totalCount = classStudents.length;
  const absentCount = totalCount - presentCount;
  const attendancePercentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Remove the header section since it's now in the Header component */}
        
        {/* Class and Date Selection */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Select Class
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiBook className="h-5 w-5 text-gray-400" />
                </div>
                <select
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-600 rounded-lg bg-gray-700 bg-opacity-50 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="">Choose a class</option>
                  {classes.map(classItem => (
                    <option key={classItem.id} value={classItem.id} className="bg-gray-800">
                      {classItem.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Select Date
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiCalendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-600 rounded-lg bg-gray-700 bg-opacity-50 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Summary Cards */}
        {selectedClassId && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
          >
            <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Class</p>
                  <p className="text-xl font-bold text-white mt-1">{selectedClass?.name || 'N/A'}</p>
                </div>
                <div className="p-3 rounded-full bg-gradient-to-r from-blue-500 to-blue-600">
                  <FiBook className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Total Students</p>
                  <p className="text-xl font-bold text-white mt-1">{totalCount}</p>
                </div>
                <div className="p-3 rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600">
                  <FiUser className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Present</p>
                  <p className="text-xl font-bold text-green-400 mt-1">{presentCount}</p>
                </div>
                <div className="p-3 rounded-full bg-gradient-to-r from-green-500 to-green-600">
                  <FiCheck className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Attendance Rate</p>
                  <p className="text-xl font-bold text-amber-400 mt-1">{attendancePercentage}%</p>
                </div>
                <div className="p-3 rounded-full bg-gradient-to-r from-amber-500 to-amber-600">
                  <FiCalendar className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Attendance Table */}
        {selectedClassId && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">
                Attendance Records for {selectedClass?.name}
              </h2>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSave}
                disabled={saving || loading}
                className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-700 text-white rounded-lg shadow hover:from-indigo-700 hover:to-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <FiSave className="mr-2" />
                {saving ? 'Saving...' : 'Save Attendance'}
              </motion.button>
            </div>
            
            {saveError && (
              <div className="rounded-md bg-red-900 bg-opacity-50 p-4 mb-6 border border-red-700">
                <div className="text-sm text-red-200">{saveError}</div>
              </div>
            )}
            
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
              </div>
            ) : classStudents.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400">No students found in this class</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Student</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Roll Number</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Classes</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {classStudents.map((student, index) => (
                      <motion.tr 
                        key={student.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
                        className="hover:bg-gray-700 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-700 flex items-center justify-center">
                              <FiUser className="h-5 w-5 text-gray-400" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-white">{student.name}</div>
                              <div className="text-sm text-gray-400">{student.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-300">{student.rollNumber}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-400">{getStudentClassNames(student)}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex space-x-4">
                            <button
                              onClick={() => handleStatusChange(student.id, 'Present')}
                              className={`flex items-center px-4 py-2 rounded-lg ${
                                attendanceData[student.id] === 'Present'
                                  ? 'bg-green-600 text-white'
                                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                              } transition-colors`}
                            >
                              <FiCheck className="mr-2" />
                              Present
                            </button>
                            <button
                              onClick={() => handleStatusChange(student.id, 'Absent')}
                              className={`flex items-center px-4 py-2 rounded-lg ${
                                attendanceData[student.id] === 'Absent'
                                  ? 'bg-red-600 text-white'
                                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                              } transition-colors`}
                            >
                              <FiX className="mr-2" />
                              Absent
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}

        {/* Summary Section */}
        {selectedClassId && summary && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6"
          >
            <h2 className="text-xl font-bold text-white mb-6">Attendance Summary</h2>
            {summaryLoading ? (
              <div className="flex justify-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-700 rounded-lg p-4">
                  <p className="text-sm text-gray-400">Total Students</p>
                  <p className="text-2xl font-bold text-white">{summary.total}</p>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <p className="text-sm text-gray-400">Present</p>
                  <p className="text-2xl font-bold text-green-400">{summary.present}</p>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <p className="text-sm text-gray-400">Attendance Rate</p>
                  <p className="text-2xl font-bold text-amber-400">{summary.percentage}%</p>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default MarkAttendanceView;