import { MongoClient } from "mongodb";
import { readFileSync } from "fs";

const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/p-music-store";

async function main() {
  const client = await MongoClient.connect(uri);
  const db = client.db();

  const raw = readFileSync(new URL("../data/users.json", import.meta.url), "utf-8");
  const users = JSON.parse(raw);

  for (const user of users) {
    const existing = await db.collection("users").findOne({ email: user.email });
    if (existing) {
      console.log(`Skipping ${user.email} — already exists`);
    } else {
      await db.collection("users").insertOne(user);
      console.log(`Inserted ${user.email}`);
    }
  }

  console.log("Done.");
  await client.close();
}

main().catch(console.error);
