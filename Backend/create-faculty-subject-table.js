const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createFacultySubjectTable() {
  try {
    console.log('Creating FacultySubject table...');
    
    // Create the FacultySubject table manually
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS FacultySubject (
        id INT AUTO_INCREMENT PRIMARY KEY,
        faculty_id INT NOT NULL,
        subject_id INT NOT NULL,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        UNIQUE KEY unique_faculty_subject (faculty_id, subject_id),
        INDEX faculty_id_idx (faculty_id),
        INDEX subject_id_idx (subject_id),
        FOREIGN KEY (faculty_id) REFERENCES Faculty(id) ON DELETE CASCADE,
        FOREIGN KEY (subject_id) REFERENCES Subject(id) ON DELETE CASCADE
      )
    `;
    
    console.log('FacultySubject table created successfully!');
    
  } catch (error) {
    console.error('Error creating FacultySubject table:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createFacultySubjectTable();
