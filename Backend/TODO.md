# Prisma Schema Correction - TODO

## ✅ Completed
- [x] Analyzed current Prisma schema and application requirements
- [x] Identified missing models and fields from controllers
- [x] Created comprehensive Prisma schema with all required models

## 📋 Next Steps
- [ ] Run `npx prisma generate` to generate Prisma Client
- [ ] Run `npx prisma db push` or `npx prisma migrate dev` to update database
- [ ] Update .env file with correct DATABASE_URL if needed
- [ ] Test the schema with existing controllers
- [ ] Update any hardcoded SQL queries to use Prisma Client

## 🔧 Schema Changes Made
1. **User model**: Added all required fields including role-based authentication
2. **Student model**: Added for student-specific data
3. **Faculty model**: Added for faculty-specific data
4. **Subject model**: Added for course/subject management
5. **FeedbackQuestion model**: Added for feedback questions
6. **FeedbackSubmission model**: Added for tracking feedback submissions
7. **FeedbackResponse model**: Added for individual question responses
8. **SystemLog model**: Added for audit logging
9. **Role enum**: Added for user role management

## 🗄️ Database Relations
- User has one-to-one with Student/Faculty
- Student/Faculty has many FeedbackSubmissions
- Subject has many FeedbackSubmissions
- FeedbackSubmission has many FeedbackResponses
- FeedbackQuestion has many FeedbackResponses
