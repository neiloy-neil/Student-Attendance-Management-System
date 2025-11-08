import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../providers/AppProvider';
import { motion } from 'framer-motion';
import { 
  FiBook, 
  FiPlus, 
  FiEdit, 
  FiTrash2, 
  FiUsers, 
  FiSearch 
} from 'react-icons/fi';

const ClassesOverviewView: React.FC = () => {
  const {
    classes,
    students,
    fetchClasses,
    fetchStudents,
    addClass,
    updateClass,
    deleteClass, // Add deleteClass to the destructuring
    loading,
    error,
  } = useApp();
  
  const navigate = useNavigate();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [newClassName, setNewClassName] = useState('');
  const [editingClassId, setEditingClassId] = useState('');
  const [editingClassName, setEditingClassName] = useState('');
  const [isAddingClass, setIsAddingClass] = useState(false);
  const [filteredClasses, setFilteredClasses] = useState<any[]>([]);

  // Fetch data on component mount
  useEffect(() => {
    fetchClasses();
    fetchStudents();
  }, [fetchClasses, fetchStudents]);

  // Filter classes based on search term
  useEffect(() => {
    let result = classes;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(cls => 
        cls.name.toLowerCase().includes(term)
      );
    }
    
    setFilteredClasses(result);
  }, [classes, searchTerm]);

  const getStudentCount = (classId: string) => {
    return students.filter(student => 
      student.classIds?.includes(classId) || student.classId === classId
    ).length;
  };

  const handleAddClass = async () => {
    if (!newClassName.trim()) return;
    
    try {
      await addClass({ name: newClassName.trim() });
      setNewClassName('');
      setIsAddingClass(false);
    } catch (err) {
      console.error('Error adding class:', err);
    }
  };

  const handleUpdateClass = async () => {
    if (!editingClassId || !editingClassName.trim()) return;
    
    try {
      await updateClass(editingClassId, editingClassName.trim());
      setEditingClassId('');
      setEditingClassName('');
    } catch (err) {
      console.error('Error updating class:', err);
    }
  };

  const handleEditClass = (classId: string, className: string) => {
    setEditingClassId(classId);
    setEditingClassName(className);
  };

  const handleDeleteClass = async (classId: string) => {
    if (window.confirm('Are you sure you want to delete this class? All associated data will be removed.')) {
      try {
        await deleteClass(classId);
        // Show success message
        alert('Class deleted successfully!');
      } catch (err: any) {
        console.error('Error deleting class:', err);
        alert('Failed to delete class: ' + (err.message || 'Unknown error'));
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Remove the header section since it's now in the Header component */}
        
        {/* Header with Add Class button */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Classes</h1>
            <p className="mt-2 text-gray-400">Manage class information and student assignments</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsAddingClass(true)}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-700 text-white rounded-lg shadow hover:from-indigo-700 hover:to-purple-800 transition-all mt-4 md:mt-0"
          >
            <FiPlus className="mr-2" />
            Add Class
          </motion.button>
        </div>

        {/* Add Class Form */}
        {isAddingClass && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 mb-8"
          >
            <h2 className="text-xl font-bold text-white mb-4">Add New Class</h2>
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="Enter class name"
                className="flex-grow px-4 py-3 border border-gray-600 rounded-lg bg-gray-700 bg-opacity-50 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              />
              <div className="flex space-x-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleAddClass}
                  className="px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg shadow hover:from-green-700 hover:to-green-800 transition-all"
                >
                  Save
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setIsAddingClass(false);
                    setNewClassName('');
                  }}
                  className="px-4 py-3 bg-gray-700 text-white rounded-lg shadow hover:bg-gray-600 transition-all"
                >
                  Cancel
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Edit Class Form */}
        {editingClassId && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 mb-8"
          >
            <h2 className="text-xl font-bold text-white mb-4">Edit Class</h2>
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                value={editingClassName}
                onChange={(e) => setEditingClassName(e.target.value)}
                className="flex-grow px-4 py-3 border border-gray-600 rounded-lg bg-gray-700 bg-opacity-50 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              />
              <div className="flex space-x-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleUpdateClass}
                  className="px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg shadow hover:from-green-700 hover:to-green-800 transition-all"
                >
                  Update
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setEditingClassId('');
                    setEditingClassName('');
                  }}
                  className="px-4 py-3 bg-gray-700 text-white rounded-lg shadow hover:bg-gray-600 transition-all"
                >
                  Cancel
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Search */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 mb-8"
        >
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Search Classes
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by class name"
                className="block w-full pl-10 pr-3 py-3 border border-gray-600 rounded-lg bg-gray-700 bg-opacity-50 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>
        </motion.div>

        {/* Classes Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {error && (
            <div className="col-span-full rounded-md bg-red-900 bg-opacity-50 p-4 border border-red-700">
              <div className="text-sm text-red-200">{error}</div>
            </div>
          )}
          
          {loading ? (
            <div className="col-span-full flex justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
            </div>
          ) : filteredClasses.length === 0 ? (
            <div className="col-span-full text-center py-8 bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700">
              <FiBook className="mx-auto h-12 w-12 text-gray-500" />
              <h3 className="mt-2 text-sm font-medium text-gray-300">No classes found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm 
                  ? 'No classes match your search criteria' 
                  : 'Get started by adding a new class'}
              </p>
              <div className="mt-6">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsAddingClass(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <FiPlus className="-ml-1 mr-2 h-5 w-5" />
                  Add Class
                </motion.button>
              </div>
            </div>
          ) : (
            filteredClasses.map((classItem, index) => {
              const studentCount = getStudentCount(classItem.id);
              
              return (
                <motion.div
                  key={classItem.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6 hover:shadow-xl transition-all duration-300"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-white">{classItem.name}</h3>
                      <div className="flex items-center mt-2 text-gray-400">
                        <FiUsers className="mr-2" />
                        <span>{studentCount} students</span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleEditClass(classItem.id, classItem.name)}
                        className="text-indigo-400 hover:text-indigo-300"
                      >
                        <FiEdit className="h-5 w-5" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDeleteClass(classItem.id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <FiTrash2 className="h-5 w-5" />
                      </motion.button>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate(`/classes/${classItem.id}/students`)}
                      className="flex-1 py-2 px-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg shadow hover:from-blue-700 hover:to-blue-800 transition-all"
                    >
                      View Students
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate(`/attendance/mark?classId=${classItem.id}`)}
                      className="flex-1 py-2 px-4 bg-gradient-to-r from-indigo-600 to-purple-700 text-white rounded-lg shadow hover:from-indigo-700 hover:to-purple-800 transition-all"
                    >
                      Mark Attendance
                    </motion.button>
                  </div>
                </motion.div>
              );
            })
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ClassesOverviewView;