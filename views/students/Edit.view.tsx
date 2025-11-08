import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../providers/AppProvider';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiHash, FiBook, FiArrowLeft } from 'react-icons/fi';

const EditStudentView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    students,
    classes,
    fetchStudents,
    fetchClasses,
    editStudent,
    loading,
    error,
  } = useApp();
  
  const navigate = useNavigate();
  
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [email, setEmail] = useState('');
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [formError, setFormError] = useState('');

  // Fetch data on component mount
  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, [fetchStudents, fetchClasses]);

  // Populate form when student data is available
  useEffect(() => {
    if (id && students.length > 0) {
      const student = students.find(s => s.id === id);
      if (student) {
        setName(student.name);
        setRollNumber(student.rollNumber);
        setEmail(student.email);
        setSelectedClassIds(student.classIds || (student.classId ? [student.classId] : []));
      }
    }
  }, [id, students]);

  const validateForm = () => {
    if (!name.trim()) {
      setFormError('Name is required');
      return false;
    }
    if (!rollNumber.trim()) {
      setFormError('Roll number is required');
      return false;
    }
    if (!email.trim()) {
      setFormError('Email is required');
      return false;
    }
    if (selectedClassIds.length === 0) {
      setFormError('At least one class must be selected');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    try {
      await editStudent(id!, {
        name: name.trim(),
        rollNumber: rollNumber.trim(),
        email: email.trim(),
        classId: selectedClassIds[0] || '',
        classIds: selectedClassIds
      });
      
      navigate('/students');
    } catch (err) {
      setFormError('Failed to update student. Please try again.');
      console.error('Error updating student:', err);
    }
  };

  const handleCancel = () => {
    navigate('/students');
  };

  // Find the current student
  const currentStudent = id ? students.find(s => s.id === id) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center mb-8"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleCancel}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 mr-4"
          >
            <FiArrowLeft className="h-6 w-6" />
          </motion.button>
          <div>
            <h1 className="text-3xl font-bold text-white">Edit Student</h1>
            <p className="mt-2 text-gray-400">Update student information</p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6"
        >
          {error && (
            <div className="rounded-md bg-red-900 bg-opacity-50 p-4 mb-6 border border-red-700">
              <div className="text-sm text-red-200">{error}</div>
            </div>
          )}
          
          {formError && (
            <div className="rounded-md bg-red-900 bg-opacity-50 p-4 mb-6 border border-red-700">
              <div className="text-sm text-red-200">{formError}</div>
            </div>
          )}
          
          {loading && !currentStudent ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter student's full name"
                    className="block w-full pl-10 pr-3 py-3 border border-gray-600 rounded-lg bg-gray-700 bg-opacity-50 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Roll Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiHash className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="Enter roll number"
                    className="block w-full pl-10 pr-3 py-3 border border-gray-600 rounded-lg bg-gray-700 bg-opacity-50 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiMail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email address"
                    className="block w-full pl-10 pr-3 py-3 border border-gray-600 rounded-lg bg-gray-700 bg-opacity-50 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Classes
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 pt-3 flex items-start pointer-events-none">
                    <FiBook className="h-5 w-5 text-gray-400" />
                  </div>
                  <div className="pl-10 pr-3 py-3 border border-gray-600 rounded-lg bg-gray-700 bg-opacity-50">
                    {classes.length === 0 ? (
                      <p className="text-gray-400">No classes available</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {classes.map(classItem => (
                          <div key={classItem.id} className="flex items-center">
                            <input
                              type="checkbox"
                              id={`class-${classItem.id}`}
                              checked={selectedClassIds.includes(classItem.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedClassIds([...selectedClassIds, classItem.id]);
                                } else {
                                  setSelectedClassIds(selectedClassIds.filter(id => id !== classItem.id));
                                }
                              }}
                              className="h-4 w-4 text-purple-600 rounded focus:ring-purple-500"
                            />
                            <label 
                              htmlFor={`class-${classItem.id}`} 
                              className="ml-2 text-gray-300"
                            >
                              {classItem.name}
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-4 pt-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={handleCancel}
                  className="px-6 py-3 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-700 text-white rounded-lg shadow hover:from-indigo-700 hover:to-purple-800 transition-all"
                >
                  Update Student
                </motion.button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default EditStudentView;