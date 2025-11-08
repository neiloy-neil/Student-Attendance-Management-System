# EduTrack - Student Attendance Management System V2

A completely redesigned student attendance management system with a modern dark theme UI, enhanced user experience, and improved visual design while maintaining the same core functionality.

## 🎨 Key Design Improvements

### New Visual Identity
- Modern dark theme with purple/indigo accent colors
- Glassmorphism design elements with backdrop blur effects
- Smooth animations and transitions using Framer Motion
- Improved typography with better hierarchy and spacing
- Consistent design language across all components

### Enhanced User Experience
- Intuitive navigation with clear visual hierarchy
- Responsive design that works on all device sizes
- Improved data visualization with interactive charts
- Better form handling and user feedback
- Streamlined workflows for common tasks

## 🚀 Technology Stack

### Frontend
- React 19 with TypeScript
- Vite for fast development and building
- Tailwind CSS for styling
- Framer Motion for animations
- React Icons for consistent iconography
- Recharts for data visualization

### Backend
- Node.js with Express 5
- MongoDB with Mongoose ODM
- JWT for authentication
- RESTful API architecture

## 📁 Project Structure

```
src/
├── views/                 # Page-level components organized by feature
│   ├── auth/
│   ├── dashboard/
│   ├── attendance/
│   ├── students/
│   └── classes/
├── providers/             # React context providers
├── services/              # API service layer
├── assets/                # Icons, images, and other static assets
├── components/            # Reusable UI components
└── types/                 # TypeScript type definitions
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js v14 or higher
- MongoDB instance running locally or remote connection

### Installation
```bash
# Clone the repository
git clone <repository-url>

# Install dependencies
npm install
```

### Environment Setup
Create a `.env` file in the root directory:
```env
MONGODB_URI=mongodb://localhost:27017/attendance_system_v2
JWT_SECRET=your_secure_jwt_secret_here
PORT=5001
```

### Running the Application
```bash
# Start the backend server
npm run dev:server

# In a separate terminal, start the frontend development server
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3023
- Backend API: http://localhost:5001

### Seeding Initial Data
```bash
npm run seed
```

## 🎯 Features

### Authentication
- Secure JWT-based login system
- Role-based access control
- Session management

### Dashboard
- Real-time attendance analytics
- Interactive charts and graphs
- Key performance indicators
- Recent activity feed

### Attendance Management
- Class-based attendance tracking
- Date-specific attendance records
- Bulk attendance marking
- Attendance history and reporting

### Student Management
- Student profiles with class assignments
- Search and filtering capabilities
- CRUD operations for student records

### Class Management
- Class creation and organization
- Student enrollment management
- Class-specific analytics

## 📊 Data Visualization

The dashboard includes several interactive charts:
- Attendance trend over time
- Class performance comparison
- Top performing students
- Class distribution pie chart

## 🔐 Security

- Password hashing with bcrypt
- JWT token authentication
- CORS protection
- Input validation and sanitization

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop browsers
- Tablet devices
- Mobile phones

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support, please open an issue on the GitHub repository or contact the development team.