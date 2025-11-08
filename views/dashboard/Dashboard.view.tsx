import React, { useEffect, useState, useMemo } from 'react';
import { useApp } from '../../providers/AppProvider';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FiUsers, 
  FiBook, 
  FiCheckSquare, 
  FiTrendingUp, 
  FiBell, 
  FiCalendar,
  FiBarChart2,
  FiActivity,
  FiClock
} from 'react-icons/fi';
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

const DashboardView: React.FC = () => {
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
  
  const navigate = useNavigate();

  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedTimeRange, setSelectedTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  // Fetch data periodically to ensure real-time updates
  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('Fetching dashboard data...');
        await Promise.all([fetchStudents(), fetchClasses(), fetchAttendance()]);
        console.log('Dashboard data fetched successfully');
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      }
    };

    fetchData();
    
    // Set up interval to refresh data every 30 seconds
    const interval = setInterval(fetchData, 30000);
    
    // Clean up interval on component unmount
    return () => clearInterval(interval);
  }, [fetchStudents, fetchClasses, fetchAttendance]);

  // Generate real recent activity based on actual data
  useEffect(() => {
    const generateRecentActivity = () => {
      const activity = [];
      
      // Add recent attendance records
      const recentAttendance = [...attendance]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 3);
      
      recentAttendance.forEach((record, index) => {
        const student = students.find(s => s.id === record.studentId);
        const cls = classes.find(c => c.id === record.classId);
        if (student && cls) {
          activity.push({
            id: `attendance-${index}`,
            action: `Attendance marked`,
            description: `${student.name} in ${cls.name} - ${record.status}`,
            time: format(new Date(record.date), 'MMM dd, yyyy'),
            icon: <FiCheckSquare className="h-4 w-4 text-green-400" />
          });
        }
      });
      
      // Add recent students (using a simple approach since we don't have createdAt)
      if (students.length > 0) {
        const recentStudents = students.slice(-2); // Get last 2 students as "recent"
        recentStudents.forEach((student, index) => {
          const cls = classes.find(c => c.id === student.classId);
          activity.push({
            id: `student-${index}`,
            action: 'New student added',
            description: `${student.name} to ${cls ? cls.name : 'class'}`,
            time: 'Recently',
            icon: <FiUsers className="h-4 w-4 text-blue-400" />
          });
        });
      }
      
      setRecentActivity(activity);
    };
    
    if (students.length > 0 && classes.length > 0 && attendance.length > 0) {
      generateRecentActivity();
    }
  }, [students, classes, attendance]);

  // Filter data based on selected class
  const filteredAttendance = useMemo(() => {
    if (!selectedClassId) return attendance;
    return attendance.filter(record => record.classId === selectedClassId);
  }, [attendance, selectedClassId]);

  const filteredStudents = useMemo(() => {
    if (!selectedClassId) return students;
    return students.filter(student => 
      student.classIds?.includes(selectedClassId) || student.classId === selectedClassId
    );
  }, [students, selectedClassId]);

  // Calculate today's attendance
  const today = new Date().toISOString().split('T')[0];
  const todaysAttendance = filteredAttendance.filter(record => record.date === today);
  const presentToday = todaysAttendance.filter(
    r => r.status === 'Present'
  ).length;
  const totalStudentsForToday = new Set(todaysAttendance.map(r => r.studentId))
    .size;

  const attendancePercentage =
    totalStudentsForToday > 0
      ? ((presentToday / totalStudentsForToday) * 100).toFixed(0)
      : 'N/A';

  // Generate attendance trend data based on selected time range
  const attendanceTrendData = useMemo(() => {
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
  }, [filteredAttendance, selectedTimeRange]);

  // Class distribution data
  const classDistributionData = useMemo(() => {
    const classStudentCount: Record<string, number> = {};
    
    // Count students per class
    students.forEach(student => {
      if (student.classIds) {
        student.classIds.forEach(classId => {
          classStudentCount[classId] = (classStudentCount[classId] || 0) + 1;
        });
      }
    });
    
    // Convert to chart data
    return classes.map(cls => ({
      name: cls.name,
      value: classStudentCount[cls.id] || 0
    })).filter(item => item.value > 0);
  }, [students, classes]);

  // Class performance data (attendance rates by class)
  const classPerformanceData = useMemo(() => {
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
  }, [filteredAttendance, classes]);

  // Student performance data (top students by attendance)
  const topStudentsData = useMemo(() => {
    const studentAttendance: Record<string, { present: number; total: number; name: string }> = {};
    
    // Initialize student attendance tracking for filtered students only
    filteredStudents.forEach(student => {
      studentAttendance[student.id] = { present: 0, total: 0, name: student.name };
    });
    
    // Count attendance by student for the selected class only
    filteredAttendance.forEach(record => {
      if (studentAttendance[record.studentId]) {
        studentAttendance[record.studentId].total += 1;
        if (record.status === 'Present') {
          studentAttendance[record.studentId].present += 1;
        }
      }
    });
    
    // Convert to chart data and sort by attendance rate
    return Object.values(studentAttendance)
      .map(student => {
        const rate = student.total > 0 ? (student.present / student.total) * 100 : 0;
        return {
          name: student.name,
          attendanceRate: Math.round(rate),
          present: student.present,
          total: student.total
        };
      })
      .filter(student => student.total > 0)
      .sort((a, b) => b.attendanceRate - a.attendanceRate)
      .slice(0, 10); // Top 10 students
  }, [filteredAttendance, filteredStudents]);

  // Overall statistics
  const overallStats = useMemo(() => {
    const totalAttendanceRecords = filteredAttendance.length;
    const totalPresent = filteredAttendance.filter(r => r.status === 'Present').length;
    const overallAttendanceRate = totalAttendanceRecords > 0 
      ? (totalPresent / totalAttendanceRecords) * 100 
      : 0;
      
    const classAttendanceRates = classPerformanceData.map(c => c.attendanceRate);
    const avgClassAttendanceRate = classAttendanceRates.length > 0 
      ? classAttendanceRates.reduce((a, b) => a + b, 0) / classAttendanceRates.length 
      : 0;
      
    return {
      totalStudents: selectedClassId ? filteredStudents.length : students.length,
      totalClasses: classes.length,
      totalAttendanceRecords,
      overallAttendanceRate: Math.round(overallAttendanceRate),
      avgClassAttendanceRate: Math.round(avgClassAttendanceRate)
    };
  }, [students, classes, filteredAttendance, filteredStudents, classPerformanceData, selectedClassId]);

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
      csvContent += `Report Generated: ${new Date().toLocaleString()}\n\n`;
      
      // Overall Statistics
      csvContent += 'Overall Statistics\n';
      csvContent += 'Metric,Value\n';
      csvContent += `Total Students,${overallStats.totalStudents}\n`;
      csvContent += `Total Classes,${overallStats.totalClasses}\n`;
      csvContent += `Total Attendance Records,${overallStats.totalAttendanceRecords}\n`;
      csvContent += `Overall Attendance Rate,${overallStats.overallAttendanceRate}%\n`;
      csvContent += `Average Class Attendance Rate,${overallStats.avgClassAttendanceRate}%\n\n`;
      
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
      
      // Top Students Data
      csvContent += 'Top Performing Students\n';
      csvContent += 'Student,Attendance Rate (%),Present,Total\n';
      topStudentsData.forEach(data => {
        csvContent += `${data.name},${data.attendanceRate},${data.present},${data.total}\n`;
      });
      csvContent += '\n';
      
      // Class Distribution Data
      csvContent += 'Class Distribution\n';
      csvContent += 'Class,Number of Students\n';
      classDistributionData.forEach(data => {
        csvContent += `${data.name},${data.value}\n`;
      });
      csvContent += '\n';
      
      // Recent Activity
      csvContent += 'Recent Activity\n';
      csvContent += 'Action,Description,Time\n';
      recentActivity.forEach(activity => {
        csvContent += `"${activity.action}","${activity.description}","${activity.time}"\n`;
      });
      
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
          <p className="mt-4 text-gray-300">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="rounded-md bg-red-900 bg-opacity-50 p-6 border border-red-700 max-w-md">
          <div className="text-sm text-red-200">
            Error loading dashboard data: {error}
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
        {/* Remove the header section since it's now in the Header component */}
        
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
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
        </div>

        {/* Overall Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Students</p>
                <p className="text-3xl font-bold text-white mt-1">{overallStats.totalStudents}</p>
                <p className="text-xs text-gray-500 mt-2">All registered students</p>
              </div>
              <div className="p-3 rounded-full bg-gradient-to-r from-blue-500 to-blue-600">
                <FiUsers className="h-6 w-6 text-white" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Classes</p>
                <p className="text-3xl font-bold text-white mt-1">{overallStats.totalClasses}</p>
                <p className="text-xs text-gray-500 mt-2">Active classes</p>
              </div>
              <div className="p-3 rounded-full bg-gradient-to-r from-green-500 to-green-600">
                <FiBook className="h-6 w-6 text-white" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Overall Attendance</p>
                <p className="text-3xl font-bold text-white mt-1">{overallStats.overallAttendanceRate}%</p>
                <p className="text-xs text-gray-500 mt-2">Across all classes</p>
              </div>
              <div className="p-3 rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600">
                <FiCheckSquare className="h-6 w-6 text-white" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Avg. Class Rate</p>
                <p className="text-3xl font-bold text-white mt-1">{overallStats.avgClassAttendanceRate}%</p>
                <p className="text-xs text-gray-500 mt-2">Average per class</p>
              </div>
              <div className="p-3 rounded-full bg-gradient-to-r from-purple-500 to-purple-600">
                <FiTrendingUp className="h-6 w-6 text-white" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Records</p>
                <p className="text-3xl font-bold text-white mt-1">{overallStats.totalAttendanceRecords}</p>
                <p className="text-xs text-gray-500 mt-2">Attendance records</p>
              </div>
              <div className="p-3 rounded-full bg-gradient-to-r from-amber-500 to-amber-600">
                <FiActivity className="h-6 w-6 text-white" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Analytics Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Attendance Trend Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6"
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

          {/* Class Performance Comparison */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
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
                  <Bar dataKey="attendanceRate" radius={[0, 4, 4, 0]}>
                    {classPerformanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Additional Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Top Performing Students */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium text-white">
                Top Performing Students
              </h3>
              <FiUsers className="h-5 w-5 text-gray-400" />
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topStudentsData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#9ca3af" 
                    angle={-45}
                    textAnchor="end"
                    height={60}
                    tick={{ fontSize: 12, fill: '#f9fafb' }}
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
                  />
                  <Bar dataKey="attendanceRate" fill="#34d399" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Class Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium text-white">
                Class Distribution
              </h3>
              <FiBook className="h-5 w-5 text-gray-400" />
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

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-white">
              Recent Activity
            </h3>
            <FiClock className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {recentActivity.length > 0 ? (
              recentActivity.map(activity => (
                <div key={activity.id} className="flex items-start p-3 rounded-lg hover:bg-gray-700 transition-colors">
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                      {activity.icon}
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-white">
                      {activity.action}
                    </p>
                    <p className="text-sm text-gray-300">
                      {activity.description}
                    </p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center py-4">No recent activity</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardView;