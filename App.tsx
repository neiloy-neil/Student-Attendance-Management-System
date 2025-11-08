import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './providers/AppProvider';
import SignInView from './views/auth/SignIn.view';
import DashboardView from './views/dashboard/Dashboard.view';
import MarkAttendanceView from './views/attendance/Mark.view';
import StudentsListView from './views/students/List.view';
import ClassesOverviewView from './views/classes/Overview.view';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AddStudentView from './views/students/Add.view'; // Import the new AddStudentView
import ReportsView from './views/reports/Reports.view'; // Import the new ReportsView
import EditStudentView from './views/students/Edit.view'; // Import the new EditStudentView
import ClassStudentsView from './views/classes/Students/List.view'; // Import the new ClassStudentsView

// Protected route component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? <>{children}</> : <Navigate to="/login" replace />;
};

const App: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleSidebarCollapseChange = (collapsed: boolean) => {
    setIsSidebarCollapsed(collapsed);
  };

  // Calculate main content margin based on sidebar state
  const mainContentMargin = isSidebarCollapsed ? 'md:ml-20' : 'md:ml-64';

  return (
    <AppProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<SignInView />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <div className="flex">
                    <Sidebar onCollapseChange={handleSidebarCollapseChange} />
                    <div className={`flex-1 ${mainContentMargin} mt-16 transition-all duration-300`}>
                      <Header onMenuClick={toggleSidebar} />
                      <DashboardView />
                    </div>
                  </div>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/attendance/mark" 
              element={
                <ProtectedRoute>
                  <div className="flex">
                    <Sidebar onCollapseChange={handleSidebarCollapseChange} />
                    <div className={`flex-1 ${mainContentMargin} mt-16 transition-all duration-300`}>
                      <Header onMenuClick={toggleSidebar} />
                      <MarkAttendanceView />
                    </div>
                  </div>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/students" 
              element={
                <ProtectedRoute>
                  <div className="flex">
                    <Sidebar onCollapseChange={handleSidebarCollapseChange} />
                    <div className={`flex-1 ${mainContentMargin} mt-16 transition-all duration-300`}>
                      <Header onMenuClick={toggleSidebar} />
                      <StudentsListView />
                    </div>
                  </div>
                </ProtectedRoute>
              } 
            />
            {/* Add route for student creation */}
            <Route 
              path="/students/new" 
              element={
                <ProtectedRoute>
                  <div className="flex">
                    <Sidebar onCollapseChange={handleSidebarCollapseChange} />
                    <div className={`flex-1 ${mainContentMargin} mt-16 transition-all duration-300`}>
                      <Header onMenuClick={toggleSidebar} />
                      <AddStudentView />
                    </div>
                  </div>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/classes" 
              element={
                <ProtectedRoute>
                  <div className="flex">
                    <Sidebar onCollapseChange={handleSidebarCollapseChange} />
                    <div className={`flex-1 ${mainContentMargin} mt-16 transition-all duration-300`}>
                      <Header onMenuClick={toggleSidebar} />
                      <ClassesOverviewView />
                    </div>
                  </div>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/reports" 
              element={
                <ProtectedRoute>
                  <div className="flex">
                    <Sidebar onCollapseChange={handleSidebarCollapseChange} />
                    <div className={`flex-1 ${mainContentMargin} mt-16 transition-all duration-300`}>
                      <Header onMenuClick={toggleSidebar} />
                      <ReportsView />
                    </div>
                  </div>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/students/:id/edit" 
              element={
                <ProtectedRoute>
                  <div className="flex">
                    <Sidebar onCollapseChange={handleSidebarCollapseChange} />
                    <div className={`flex-1 ${mainContentMargin} mt-16 transition-all duration-300`}>
                      <Header onMenuClick={toggleSidebar} />
                      <EditStudentView />
                    </div>
                  </div>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/classes/:id/students" 
              element={
                <ProtectedRoute>
                  <div className="flex">
                    <Sidebar onCollapseChange={handleSidebarCollapseChange} />
                    <div className={`flex-1 ${mainContentMargin} mt-16 transition-all duration-300`}>
                      <Header onMenuClick={toggleSidebar} />
                      <ClassStudentsView />
                    </div>
                  </div>
                </ProtectedRoute>
              } 
            />
            {/* Catch all unmatched routes */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
    </AppProvider>
  );
};

export default App;