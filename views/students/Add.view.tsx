import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../providers/AppProvider';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiHash, FiBook, FiSave, FiArrowLeft } from 'react-icons/fi';

const AddStudentView: React.FC = () => {
  const {
    classes,
    fetchClasses,
    addStudent,
    loading,
    error,
  } = useApp();
  
  const navigate = useNavigate();
  
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [email, setEmail] = useState('');
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]); // Changed from single class to array
  const [formError, setFormError] = useState('');

  // Fetch classes on component mount
  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    
    // Validation
    if (!name.trim()) {
      setFormError('Please enter student name');
      return;
    }
    
    if (!rollNumber.trim()) {
      setFormError('Please enter roll number');
      return;
    }
    
    if (!email.trim()) {
      setFormError('Please enter email');
      return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setFormError('Please enter a valid email address');
      return;
    }
    
    if (selectedClassIds.length === 0) { // Changed validation to check for at least one class
      setFormError('Please select at least one class');
      return;
    }
    
    try {
      await addStudent({
        name: name.trim(),
        rollNumber: rollNumber.trim(),
        email: email.trim(),
        classId: selectedClassIds[0] || '', // For backward compatibility
        classIds: selectedClassIds, // For many-to-many relationship
      });
      
      // Show success message and navigate back to students list
      alert('Student added successfully!');
      navigate('/students');
    } catch (err: any) {
      setFormError(err.message || 'Failed to add student');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Add New Student</h1>
            <p className="mt-2 text-gray-400">Fill in the details to add a new student</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/students')}
            className="flex items-center px-4 py-2 bg-gray-700 text-white rounded-lg shadow hover:bg-gray-600 transition-all"
          >
            <FiArrowLeft className="mr-2" />
            Back
          </motion.button>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-700 p-6"
        >
          {formError && (
            <div className="rounded-md bg-red-900 bg-opacity-50 p-4 mb-6 border border-red-700">
              <div className="text-sm text-red-200">{formError}</div>
            </div>
          )}
          
          {error && (
            <div className="rounded-md bg-red-900 bg-opacity-50 p-4 mb-6 border border-red-700">
              <div className="text-sm text-red-200">{error}</div>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Student Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiUser className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter student name"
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
                Select Classes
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
            
            <div className="flex justify-end">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                disabled={loading}
                className="flex items-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-700 text-white rounded-lg shadow hover:from-indigo-700 hover:to-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <FiSave className="mr-2" />
                {loading ? 'Adding...' : 'Add Student'}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default AddStudentView;