import React, { useState, useEffect } from 'react';
import { useApp } from '../../providers/AppProvider';
import { motion } from 'framer-motion';
import { FiBarChart2, FiDownload, FiFilter, FiCalendar, FiPieChart, FiUser } from 'react-icons/fi';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  Legend
} from 'recharts';
import { format, subDays } from 'date-fns';

const ReportsView: React.FC = () => {
  const {
    students,
    classes,
    attendance,
    fetchStudents,
    fetchClasses,
    fetchAttendance,
    loading,
    error,
  } = useApp();

  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedTimeRange, setSelectedTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [reportType, setReportType] = useState<'attendance' | 'performance' | 'summary'>('attendance');

  // Fetch data on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        await Promise.all([fetchStudents(), fetchClasses(), fetchAttendance()]);
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };

    fetchData();
  }, [fetchStudents, fetchClasses, fetchAttendance]);

  // Filter data based on selected class
  const filteredAttendance = selectedClassId 
    ? attendance.filter(record => record.classId === selectedClassId)
    : attendance;

  // Generate attendance trend data based on selected time range
  const attendanceTrendData = (() => {
    const data = [];
    const days = selectedTimeRange === '7d' ? 7 : selectedTimeRange === '30d' ? 30 : 90;
    
    // Create date objects for the range
    const endDate = new Date();
    const startDate = subDays(endDate, days - 1);
    
    // Group attendance by date
    const attendanceByDate: Record<string, { present: number; total: number }> = {};
    
    // Initialize all dates with zero values
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      attendanceByDate[dateStr] = { present: 0, total: 0 };
    }
    
    // Count attendance records for the selected class only
    filteredAttendance.forEach(record => {
      if (record.date in attendanceByDate) {
        attendanceByDate[record.date].total += 1;
        if (record.status === 'Present') {
          attendanceByDate[record.date].present += 1;
        }
      }
    });
    
    // Convert to chart data
    for (const [date, counts] of Object.entries(attendanceByDate)) {
      const percentage = counts.total > 0 ? (counts.present / counts.total) * 100 : 0;
      data.push({
        date,
        percentage: Math.round(percentage),
        present: counts.present,
        total: counts.total
      });
    }
    
    return data;
  })();

  // Class distribution data
  const classDistributionData = (() => {
    const classStudentCount: Record<string, number> = {};
    
    // Count students per class
    students.forEach(student => {
      const studentClassIds = student.classIds || (student.classId ? [student.classId] : []);
      studentClassIds.forEach(classId => {
        classStudentCount[classId] = (classStudentCount[classId] || 0) + 1;
      });
    });
    
    // Convert to chart data
    return classes.map(cls => ({
      name: cls.name,
      value: classStudentCount[cls.id] || 0
    })).filter(item => item.value > 0);
  })();

  // Class performance data (attendance rates by class)
  const classPerformanceData = (() => {
    const classAttendance: Record<string, { present: number; total: number }> = {};
    
    // Initialize class attendance tracking
    classes.forEach(cls => {
      classAttendance[cls.id] = { present: 0, total: 0 };
    });
    
    // Count attendance by class
    filteredAttendance.forEach(record => {
      if (classAttendance[record.classId]) {
        classAttendance[record.classId].total += 1;
        if (record.status === 'Present') {
          classAttendance[record.classId].present += 1;
        }
      }
    });
    
    // Convert to chart data
    return classes.map(cls => {
      const stats = classAttendance[cls.id];
      const rate = stats.total > 0 ? (stats.present / stats.total) * 100 : 0;
      return {
        name: cls.name,
        attendanceRate: Math.round(rate),
        present: stats.present,
        total: stats.total
      };
    }).filter(item => item.total > 0);
  })();

  // Student attendance data (for selected class or all classes)
  const studentAttendanceData = (() => {
    if (!selectedClassId) return [];
    
    // Get students in the selected class
    const classStudents = students.filter(student => 
      student.classIds?.includes(selectedClassId) || student.classId === selectedClassId
    );
    
    // Calculate attendance rate for each student
    return classStudents.map(student => {
      const studentRecords = filteredAttendance.filter(record => record.studentId === student.id);
      const presentCount = studentRecords.filter(record => record.status === 'Present').length;
      const totalCount = studentRecords.length;
      const rate = totalCount > 0 ? (presentCount / totalCount) * 100 : 0;
      
      return {
        name: student.name,
        rollNumber: student.rollNumber,
        attendanceRate: Math.round(rate),
        present: presentCount,
        total: totalCount
      };
    }).filter(item => item.total > 0);
  })();

  // Summary data
  const summaryData = (() => {
    const totalStudents = students.length;
    const totalClasses = classes.length;
    
    // Calculate overall attendance rate
    const totalRecords = filteredAttendance.length;
    const presentRecords = filteredAttendance.filter(record => record.status === 'Present').length;
    const overallAttendanceRate = totalRecords > 0 ? Math.round((presentRecords / totalRecords) * 100) : 0;
    
    // Get date range
    const dates = filteredAttendance.map(record => new Date(record.date));
    const minDate = dates.length > 0 ? new Date(Math.min(...dates as any)) : null;
    const maxDate = dates.length > 0 ? new Date(Math.max(...dates as any)) : null;
    
    return {
      totalStudents,
      totalClasses,
      overallAttendanceRate,
      presentRecords,
      totalRecords,
      dateRange: minDate && maxDate ? `${format(minDate, 'MMM dd, yyyy')} - ${format(maxDate, 'MMM dd, yyyy')}` : 'No data'
    };
  })();

  const COLORS = ['#818cf8', '#60a5fa', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#f472b6'];

  // Export report functionality
  const exportReport = () => {
    try {
      // Create CSV content
      let csvContent = 'Attendance Report\n\n';
      
      // Add filter information
      const selectedClass = classes.find(c => c.id === selectedClassId);
      csvContent += `Class: ${selectedClass ? selectedClass.name : 'All Classes'}\n`;
      csvContent += `Time Range: ${selectedTimeRange}\n`;
      csvContent += `Report Type: ${reportType}\n`;
      csvContent += `Report Generated: ${new Date().toLocaleString()}\n\n`;
      
      // Summary Data (for summary report type)
      if (reportType === 'summary') {
        csvContent += 'Summary\n';
        csvContent += 'Metric,Value\n';
        csvContent += `Total Students,${summaryData.totalStudents}\n`;
        csvContent += `Total Classes,${summaryData.totalClasses}\n`;
        csvContent += `Overall Attendance Rate,${summaryData.overallAttendanceRate}%\n`;
        csvContent += `Present Records,${summaryData.presentRecords}\n`;
        csvContent += `Total Records,${summaryData.totalRecords}\n`;
        csvContent += `Date Range,${summaryData.dateRange}\n\n`;
      }
      
      // Attendance Trend Data
      csvContent += 'Attendance Trend\n';
      csvContent += 'Date,Attendance Rate (%),Present,Total\n';
      attendanceTrendData.forEach(data => {
        csvContent += `${data.date},${data.percentage},${data.present},${data.total}\n`;
      });
      csvContent += '\n';
      
      // Class Performance Data
      csvContent += 'Class Performance\n';
      csvContent += 'Class,Attendance Rate (%),Present,Total\n';
      classPerformanceData.forEach(data => {
        csvContent += `${data.name},${data.attendanceRate},${data.present},${data.total}\n`;
      });
      csvContent += '\n';
      
      // Class Distribution Data
      csvContent += 'Class Distribution\n';
      csvContent += 'Class,Number of Students\n';
      classDistributionData.forEach(data => {
        csvContent += `${data.name},${data.value}\n`;
      });
      
      // Student Attendance Data (if class is selected)
      if (selectedClassId && studentAttendanceData.length > 0) {
        csvContent += '\nStudent Attendance\n';
        csvContent += 'Student,Roll Number,Attendance Rate (%),Present,Total\n';
        studentAttendanceData.forEach(data => {
          csvContent += `${data.name},${data.rollNumber},${data.attendanceRate},${data.present},${data.total}\n`;
        });
      }
      
      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `attendance-report-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      console.log('Report exported successfully');
    } catch (error) {
      console.error('Error exporting report:', error);
      alert('Failed to export report. Please try again.');
    }
  };

  if (loading && students.length === 0 && classes.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
          <p className="mt-4 text-gray-300">Loading report data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="rounded-md bg-red-900 bg-opacity-50 p-6 border border-red-700 max-w-md">
          <div className="text-sm text-red-200">
            Error loading report data: {error}
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-700 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Reports & Analytics</h1>
            <p className="mt-2 text-gray-400">Comprehensive attendance insights and performance metrics</p>
          </div>
          <div className="flex space-x-3 mt-4 md:mt-0">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={exportReport}
              className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-700 text-white rounded-lg shadow hover:from-indigo-700 hover:to-purple-800 transition-all"
            >
              <FiDownload className="mr-2" />
              Export Report
            </motion.button>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-wrap gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  View by Class
                </label>
                <select
                  value={selectedClassId}
                  onChange={e => setSelectedClassId(e.target.value)}
                  className="mt-1 block w-full md:w-64 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                >
                  <option value="">All Classes</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id} className="bg-gray-800">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Time Range
                </label>
                <select
                  value={selectedTimeRange}
                  onChange={e => setSelectedTimeRange(e.target.value as any)}
                  className="mt-1 block w-full md:w-32 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                >
                  <option value="7d">7 Days</option>
                  <option value="30d">30 Days</option>
                  <option value="90d">90 Days</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Report Type
              </label>
              <div className="flex space-x-2">
                <button 
                  className={`px-3 py-1 rounded-full text-sm ${
                    reportType === 'attendance' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-gray-700 text-gray-300'
                  }`}
                  onClick={() => setReportType('attendance')}
                >
                  Attendance
                </button>
                <button 
                  className={`px-3 py-1 rounded-full text-sm ${
                    reportType === 'performance' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-gray-700 text-gray-300'
                  }`}
                  onClick={() => setReportType('performance')}
                >
                  Performance
                </button>
                <button 
                  className={`px-3 py-1 rounded-full text-sm ${
                    reportType === 'summary' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-gray-700 text-gray-300'
                  }`}
                  onClick={() => setReportType('summary')}
                >
                  Summary
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Report */}
        {reportType === 'summary' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 mb-8"
          >
            <h3 className="text-lg font-medium text-white mb-6">Summary Report</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-400">Total Students</p>
                <p className="text-2xl font-bold text-white">{summaryData.totalStudents}</p>
              </div>
              <div className="bg-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-400">Total Classes</p>
                <p className="text-2xl font-bold text-white">{summaryData.totalClasses}</p>
              </div>
              <div className="bg-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-400">Overall Attendance Rate</p>
                <p className="text-2xl font-bold text-amber-400">{summaryData.overallAttendanceRate}%</p>
              </div>
              <div className="bg-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-400">Date Range</p>
                <p className="text-sm font-bold text-white">{summaryData.dateRange}</p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-400">Present Records</p>
                <p className="text-2xl font-bold text-green-400">{summaryData.presentRecords}</p>
              </div>
              <div className="bg-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-400">Total Records</p>
                <p className="text-2xl font-bold text-white">{summaryData.totalRecords}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Attendance Trend Chart */}
        {(reportType === 'attendance' || reportType === 'performance') && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium text-white">
                Attendance Trend
              </h3>
              <div className="flex space-x-2">
                <button 
                  className={`text-xs px-3 py-1 rounded-full ${
                    selectedTimeRange === '7d' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-gray-700 text-gray-300'
                  }`}
                  onClick={() => setSelectedTimeRange('7d')}
                >
                  7D
                </button>
                <button 
                  className={`text-xs px-3 py-1 rounded-full ${
                    selectedTimeRange === '30d' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-gray-700 text-gray-300'
                  }`}
                  onClick={() => setSelectedTimeRange('30d')}
                >
                  30D
                </button>
                <button 
                  className={`text-xs px-3 py-1 rounded-full ${
                    selectedTimeRange === '90d' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-gray-700 text-gray-300'
                  }`}
                  onClick={() => setSelectedTimeRange('90d')}
                >
                  90D
                </button>
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={attendanceTrendData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="date" 
                    stroke="#9ca3af" 
                    tickFormatter={(value) => {
                      const date = new Date(value);
                      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    }}
                  />
                  <YAxis 
                    stroke="#9ca3af" 
                    domain={[0, 100]} 
                    tickFormatter={(value) => `${value}%`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      borderColor: '#374151',
                      color: '#f9fafb'
                    }}
                    formatter={(value) => [`${value}%`, 'Attendance Rate']}
                    labelFormatter={(value) => {
                      const date = new Date(value);
                      return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="percentage" 
                    stroke="#818cf8" 
                    fill="#818cf8" 
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* Performance Reports */}
        {reportType === 'performance' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Class Performance Comparison */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-white">
                  Class Performance Comparison
                </h3>
                <FiBarChart2 className="h-5 w-5 text-gray-400" />
              </div>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={classPerformanceData}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis type="number" domain={[0, 100]} stroke="#9ca3af" tickFormatter={(value) => `${value}%`} />
                    <YAxis 
                      type="category" 
                      dataKey="name" 
                      stroke="#9ca3af" 
                      width={90}
                      tick={{ fontSize: 12, fill: '#f9fafb' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1f2937', 
                        borderColor: '#374151',
                        color: '#f9fafb'
                      }}
                      formatter={(value) => [`${value}%`, 'Attendance Rate']}
                    />
                    <Bar dataKey="attendanceRate" fill="#818cf8" radius={[0, 4, 4, 0]}>
                      {classPerformanceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Class Distribution */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-white">
                  Class Distribution
                </h3>
                <FiPieChart className="h-5 w-5 text-gray-400" />
              </div>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={classDistributionData}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${Math.round((percent as number) * 100)}%`}
                    >
                      {classDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1f2937', 
                        borderColor: '#374151',
                        color: '#f9fafb'
                      }}
                      formatter={(value) => [value, 'Students']}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>
        )}

        {/* Student Attendance Data (when class is selected) */}
        {selectedClassId && studentAttendanceData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium text-white">
                Student Attendance Details
              </h3>
              <FiUser className="h-5 w-5 text-gray-400" />
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700">
                <thead>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Student</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Roll Number</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Attendance Rate</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Present</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {studentAttendanceData.map((student, index) => (
                    <motion.tr 
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 * index }}
                      className="hover:bg-gray-700 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-white">{student.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-300">{student.rollNumber}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-300">{student.attendanceRate}%</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-green-400">{student.present}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-300">{student.total}</div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ReportsView;