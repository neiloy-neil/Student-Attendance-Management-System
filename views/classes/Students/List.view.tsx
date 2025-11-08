import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../../providers/AppProvider';
import { motion } from 'framer-motion';
import { FiUser, FiBook, FiArrowLeft, FiEdit, FiTrash2 } from 'react-icons/fi';

const ClassStudentsView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    students,
    classes,
    fetchStudents,
    fetchClasses,
    loading,
    error,
  } = useApp();
  
  const navigate = useNavigate();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState<any>(null);

  // Fetch data on component mount
  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, [fetchStudents, fetchClasses]);

  // Find the selected class and filter students
  useEffect(() => {
    if (id && classes.length > 0) {
      const classItem = classes.find(c => c.id === id);
      setSelectedClass(classItem);
    }
    
    if (id && students.length > 0) {
      const classStudents = students.filter(student => 
        student.classIds?.includes(id) || student.classId === id
      );
      setFilteredStudents(classStudents);
    }
  }, [id, students, classes]);

  // Filter students based on search term
  useEffect(() => {
    if (students.length > 0 && id) {
      let result = students.filter(student => 
        student.classIds?.includes(id) || student.classId === id
      );
      
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        result = result.filter(student => 
          student.name.toLowerCase().includes(term) ||
          student.rollNumber.toLowerCase().includes(term) ||
          student.email.toLowerCase().includes(term)
        );
      }
      
      setFilteredStudents(result);
    }
  }, [students, searchTerm, id]);

  const handleEditStudent = (studentId: string) => {
    navigate(`/students/${studentId}/edit`);
  };

  const handleDeleteStudent = (studentId: string) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      // In a real app, you would call a delete API here
      console.log('Delete student:', studentId);
    }
  };

  const handleBack = () => {
    navigate('/classes');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center mb-8"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleBack}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 mr-4"
          >
            <FiArrowLeft className="h-6 w-6" />
          </motion.button>
          <div>
            <h1 className="text-3xl font-bold text-white">
              {selectedClass ? selectedClass.name : 'Class'} Students
            </h1>
            <p className="mt-2 text-gray-400">
              {selectedClass ? `View and manage students in ${selectedClass.name}` : 'View and manage class students'}
            </p>
          </div>
        </motion.div>

        {/* Search */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 mb-8"
        >
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Search Students
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiUser className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, roll number, or email"
                className="block w-full pl-10 pr-3 py-3 border border-gray-600 rounded-lg bg-gray-700 bg-opacity-50 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>
        </motion.div>

        {/* Students Table */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">
              Students ({filteredStudents.length})
            </h2>
          </div>
          
          {error && (
            <div className="rounded-md bg-red-900 bg-opacity-50 p-4 mb-6 border border-red-700">
              <div className="text-sm text-red-200">{error}</div>
            </div>
          )}
          
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-8">
              <FiUser className="mx-auto h-12 w-12 text-gray-500" />
              <h3 className="mt-2 text-sm font-medium text-gray-300">No students found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm 
                  ? 'No students match your search criteria' 
                  : 'No students are currently assigned to this class'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700">
                <thead>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Student</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Roll Number</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {filteredStudents.map((student, index) => (
                    <motion.tr 
                      key={student.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 * index }}
                      className="hover:bg-gray-700 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-700 flex items-center justify-center">
                            <FiUser className="h-5 w-5 text-gray-400" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-white">{student.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-300">{student.rollNumber}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-300">{student.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleEditStudent(student.id)}
                            className="text-indigo-400 hover:text-indigo-300"
                          >
                            <FiEdit className="h-5 w-5" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleDeleteStudent(student.id)}
                            className="text-red-400 hover:text-red-300"
                          >
                            <FiTrash2 className="h-5 w-5" />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ClassStudentsView;