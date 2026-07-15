// Seeds the database with one demo student and one demo faculty account
// so you can log in immediately after setup. Run with `npm run seed`.
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const studentPassword = await bcrypt.hash("student123", 10);
  const facultyPassword = await bcrypt.hash("faculty123", 10);

  await prisma.user.upsert({
    where: { email: "student@brcm.edu" },
    update: {},
    create: {
      email: "student@brcm.edu",
      passwordHash: studentPassword,
      role: "STUDENT",
      student: {
        create: {
          name: "Saksham Patel",
          company: "Zota Healthcare Limited",
          internshipStart: new Date("2026-06-01"),
          internshipEnd: new Date("2026-11-30"),
          totalWeeks: 24,
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: "faculty@brcm.edu" },
    update: {},
    create: {
      email: "faculty@brcm.edu",
      passwordHash: facultyPassword,
      role: "FACULTY",
    },
  });

  // eslint-disable-next-line no-console
  console.log("Seed complete.");
  // eslint-disable-next-line no-console
  console.log("Student login -> student@brcm.edu / student123");
  // eslint-disable-next-line no-console
  console.log("Faculty login -> faculty@brcm.edu / faculty123");
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
