import React from 'react';
import { FiBell, FiUser, FiMenu } from 'react-icons/fi';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-20 bg-gray-800 bg-opacity-50 backdrop-blur-lg border-b border-gray-700 md:ml-64">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center">
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700"
          >
            <FiMenu className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold text-white ml-2 md:ml-0">Student Attendance System</h1>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 relative">
            <FiBell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
          </button>
          <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center">
              <FiUser className="h-5 w-5 text-white" />
            </div>
            <span className="ml-2 text-sm font-medium text-white hidden md:block">Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;