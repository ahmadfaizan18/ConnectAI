require("dotenv").config();

const mongoose = require("mongoose");

const migrateEmailIndex = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI must be set before running this migration.");
  }

  await mongoose.connect(process.env.MONGODB_URI, { autoIndex: false });

  const users = mongoose.connection.collection("users");
  const indexes = await users.indexes();
  const emailIndex = indexes.find(
    (index) => index.key?.email === 1 && Object.keys(index.key).length === 1
  );

  if (emailIndex?.unique && emailIndex?.sparse) {
    console.log("The sparse unique email index is already in place.");
    return;
  }

  if (emailIndex) {
    await users.dropIndex(emailIndex.name);
    console.log(`Dropped existing email index: ${emailIndex.name}`);
  }

  const indexName = await users.createIndex(
    { email: 1 },
    { name: "email_1", unique: true, sparse: true }
  );
  console.log(`Created sparse unique email index: ${indexName}`);
};

migrateEmailIndex()
  .catch((error) => {
    console.error("Email index migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
