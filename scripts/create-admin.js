// انشاء حساب المدير الاول في قاعدة بيانات جديدة
// node --env-file=.env.cloud.local scripts/create-admin.js admin@example.com password
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

async function main() {
  const [email, password] = process.argv.slice(2);
  if (!email || !password || password.length < 8) {
    throw new Error("اكتب الايميل وكلمة سر من 8 احرف على الاقل");
  }
  const prisma = new PrismaClient();
  try {
    await prisma.user.create({
      data: { name: "admin", email, password: await bcrypt.hash(password, 10), role: "ADMIN" },
    });
    console.log("تم انشاء حساب المدير:", email);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("خطأ:", error.code === "P2002" ? "الايميل مسجل مسبقا" : error.message);
  process.exitCode = 1;
});
