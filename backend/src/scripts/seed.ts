import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { connectDatabase } from "../config/database.js";
import { User } from "../modules/auth/model.js";
import { Product } from "../modules/products/model.js";
import { seedProducts } from "./seed-data.js";

const seedOwner = {
  name: "Kapaz Seed Seller",
  phone: "+15550000000",
  password: "Password123!",
};

async function upsertSeedOwner() {
  const passwordHash = await bcrypt.hash(seedOwner.password, 12);

  return User.findOneAndUpdate(
    { phone: seedOwner.phone },
    {
      $setOnInsert: {
        name: seedOwner.name,
        phone: seedOwner.phone,
        passwordHash,
      },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    },
  );
}

async function seed() {
  await connectDatabase();

  const owner = await upsertSeedOwner();

  if (!owner) {
    throw new Error("Seed owner could not be created.");
  }

  let inserted = 0;
  let updated = 0;

  for (const product of seedProducts) {
    const result = await Product.updateOne(
      {
        ownerId: owner._id,
        name: product.name,
      },
      {
        $set: {
          ...product,
          ownerId: owner._id,
        },
      },
      {
        upsert: true,
      },
    );

    if (result.upsertedCount > 0) {
      inserted += result.upsertedCount;
    } else {
      updated += result.modifiedCount > 0 ? 1 : 0;
    }
  }

  console.log(
    `Seed complete: ${seedProducts.length} products checked, ${inserted} inserted, ${updated} updated.`,
  );
}

seed()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Seed failed.");
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
