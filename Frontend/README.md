# Online Student Feedback Management System

A comprehensive web-based application for managing student feedback in educational institutions. Built with React.js frontend, Node.js + Express.js backend, and MySQL database.

##  Features

### For Students
- **Anonymous Feedback Submission**: Submit feedback on faculty members using 15 standardized questions
- **Feedback History**: View previously submitted feedback with ratings and comments
- **Dashboard**: Personal dashboard with statistics and quick actions
- **Profile Management**: Update personal information and change password

### For Faculty
- **Performance Dashboard**: View overall ratings and feedback statistics
- **Detailed Analytics**: Comprehensive analysis of feedback with filtering options
- **Subject-wise Performance**: Track performance across different subjects
- **Rating Distribution**: Visual representation of feedback ratings

### For Administrators
- **System Overview**: Complete dashboard with system statistics and health monitoring
- **User Management**: Add, edit, and manage students, faculty, and admin users
- **System Logs**: Monitor all system activities and user actions
- **Department Analytics**: View performance across different departments

##  Tech Stack

- **Frontend**: React.js with vanilla CSS (no frameworks)
- **Backend**: Node.js + Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcrypt, helmet, CORS, rate limiting

##  Prerequisites

- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- npm or yarn package manager

##  Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd onlinestudentfeedbacksystem
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file in backend directory:
```env
PORT=3001
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=student_feedback_db

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=24h

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 3. Database Setup
```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE student_feedback_db;

# Import schema
mysql -u root -p student_feedback_db < database/schema.sql
```

### 4. Frontend Setup
```bash
cd frontend
npm install
```

The frontend `.env` file is already configured:
```env
REACT_APP_API_URL=http://localhost:3001
REACT_APP_APP_NAME=Student Feedback Management System
REACT_APP_VERSION=1.0.0
```

##  Running the Application

### Start Backend Server
```bash
cd backend
npm run dev
```
Backend will run on http://localhost:3001

### Start Frontend Application
```bash
cd frontend
npm start
```
Frontend will run on http://localhost:3000

##  Default Users

After running the database schema, you'll have these default users:

### Admin User
- **Email**: admin@university.edu
- **Password**: admin123
- **Role**: Administrator

### Sample Faculty
- **Email**: john.doe@university.edu
- **Password**: faculty123
- **Role**: Faculty

### Sample Student
- **Email**: jane.smith@university.edu
- **Password**: student123
- **Role**: Student

##  Database Schema

The system uses 8 main tables:
- `users` - Main user authentication table
- `students` - Student-specific information
- `faculty` - Faculty-specific information
- `subjects` - Course/subject information
- `faculty_subjects` - Faculty-subject relationships
- `feedback_questions` - 15 standardized feedback questions
- `feedback_submissions` - Feedback submission records
- `feedback_responses` - Individual question responses
- `system_logs` - System activity logging

##  Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **Rate Limiting**: Protection against brute force attacks
- **CORS Protection**: Cross-origin resource sharing configuration
- **Input Validation**: Comprehensive input validation and sanitization
- **Role-based Access Control**: Different access levels for different user roles

##  UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Modern Interface**: Clean and intuitive user interface
- **Vanilla CSS**: No external CSS frameworks, custom styling throughout
- **Interactive Elements**: Star ratings, progress bars, and visual feedback
- **Loading States**: User-friendly loading indicators
- **Error Handling**: Comprehensive error messages and validation

##  API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Feedback
- `GET /api/feedback/questions` - Get feedback questions
- `GET /api/feedback/faculty` - Get faculty list
- `POST /api/feedback/submit` - Submit feedback
- `GET /api/feedback/analytics` - Get feedback analytics

### Student Routes
- `GET /api/student/dashboard` - Student dashboard data
- `GET /api/student/feedback-history` - Feedback history

### Faculty Routes
- `GET /api/faculty/dashboard` - Faculty dashboard data
- `GET /api/faculty/analytics` - Faculty analytics

### Admin Routes
- `GET /api/admin/dashboard` - Admin dashboard data
- `GET /api/admin/users` - User management
- `POST /api/admin/users` - Create user
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/system-logs` - System logs

##  Development Workflow

1. **Backend Development**: API endpoints with proper validation and error handling
2. **Frontend Development**: React components with vanilla CSS styling
3. **Integration**: Connect frontend with backend APIs
4. **Testing**: Test all user flows and edge cases
5. **Deployment**: Deploy to production environment

##  Future Enhancements

- Email notifications for feedback submissions
- Advanced analytics with charts and graphs
- Bulk user import functionality
- Mobile app development
- Multi-language support
- Advanced reporting with PDF export

##  Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Create a Pull Request

##  License

This project is licensed under the MIT License - see the LICENSE file for details.

##  Support

For support and questions, please contact:
- **Email**: support@university.edu
- **Documentation**: Check the `/docs` folder for detailed documentation

---

**Built with ❤️ for educational institutions to improve teaching quality through anonymous student feedback.**
