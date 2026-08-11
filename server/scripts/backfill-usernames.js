require("dotenv").config();
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const User = require("../models/user.model");

mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    backfillUsernames();
  })
  .catch((error) => {
    console.log("Error connecting to MongoDB:", error.message);
  });

const MAX_BASE_LENGTH = 18;

const sanitizeBase = (localPart) => {
  let base = localPart
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");

  if (!base) {
    base = "user";
  }

  if (base.length < 3) {
    base = base.padEnd(3, "s");
  }

  if (base.length > MAX_BASE_LENGTH) {
    base = base.slice(0, MAX_BASE_LENGTH);
  }

  return base;
};

async function backfillUsernames() {
  try {
    const existingUsernames = await User.find({
      username: { $exists: true, $ne: null },
    }).distinct("username");

    const usedUsernames = new Set(existingUsernames.filter(Boolean));

    const usersWithoutUsername = await User.find({
      $or: [
        { username: { $exists: false } },
        { username: null },
        { username: "" },
      ],
    }).sort({ _id: 1 });

    let updated = 0;
    let skipped = 0;

    for (const user of usersWithoutUsername) {
      const email = user.email;

      if (!email) {
        skipped += 1;
        continue;
      }

      const localPart = email.split("@")[0];
      const base = sanitizeBase(localPart);
      const username = await assignUniqueUsername(user, base, usedUsernames);

      if (username) {
        updated += 1;
        console.log(`Assigned username "${username}" to ${email}`);
      } else {
        skipped += 1;
      }
    }

    console.log(
      `Backfill complete: ${updated} updated, ${skipped} skipped.`
    );
  } catch (error) {
    console.log("Error during backfill:", error.message);
  } finally {
    mongoose.connection.close();
  }
}

const assignUniqueUsername = async (user, base, usedUsernames) => {
  let candidate = base;
  let suffix = 2;

  while (true) {
    if (!usedUsernames.has(candidate)) {
      try {
        const result = await User.updateOne(
          { _id: user._id },
          { $set: { username: candidate } }
        );
        usedUsernames.add(candidate);
        return result.modifiedCount === 1 ? candidate : null;
      } catch (error) {
        if (!error.message.includes("duplicate key error")) {
          throw error;
        }
      }
    }

    const suffixText = `_${suffix}`;
    candidate = `${base.slice(0, MAX_BASE_LENGTH - suffixText.length)}${suffixText}`;
    suffix += 1;
  }
};
