const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding feedback questions...');

  const feedbackQuestions = [
    {
      question_text: "The faculty member demonstrates subject knowledge and expertise.",
      question_order: 1
    },
    {
      question_text: "The faculty member communicates clearly and effectively.",
      question_order: 2
    },
    {
      question_text: "The faculty member uses appropriate teaching methods and techniques.",
      question_order: 3
    },
    {
      question_text: "The faculty member encourages student participation and interaction.",
      question_order: 4
    },
    {
      question_text: "The faculty member provides adequate examples and illustrations.",
      question_order: 5
    },
    {
      question_text: "The faculty member is punctual and maintains regularity in classes.",
      question_order: 6
    },
    {
      question_text: "The faculty member is accessible for consultation outside of class hours.",
      question_order: 7
    },
    {
      question_text: "The faculty member provides clear instructions for assignments and assessments.",
      question_order: 8
    },
    {
      question_text: "The faculty member fairly evaluates student performance.",
      question_order: 9
    },
    {
      question_text: "The faculty member completes the syllabus within the stipulated time.",
      question_order: 10
    },
    {
      question_text: "The faculty member uses appropriate teaching aids and technology.",
      question_order: 11
    },
    {
      question_text: "The faculty member maintains discipline in the classroom.",
      question_order: 12
    },
    {
      question_text: "The faculty member shows respect and fairness towards all students.",
      question_order: 13
    },
    {
      question_text: "The faculty member provides constructive feedback on student work.",
      question_order: 14
    },
    {
      question_text: "Overall, I am satisfied with the faculty member's teaching.",
      question_order: 15
    }
  ];

  // Check if questions already exist
  const existingQuestions = await prisma.feedbackQuestion.findMany();

  if (existingQuestions.length === 0) {
    // Insert feedback questions
    for (const question of feedbackQuestions) {
      await prisma.feedbackQuestion.create({
        data: { ...question, is_active: true }
      });
    }
    console.log('Successfully seeded feedback questions');
  } else {
    console.log('Feedback questions already exist, skipping seed');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
