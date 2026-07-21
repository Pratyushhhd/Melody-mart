import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/p-music-store";

async function main() {
  const client = await MongoClient.connect(uri);
  const db = client.db();

  const users = await db.collection("users").find().toArray();
  console.log("Users in MongoDB:");
  users.forEach((u) => {
    console.log(`  - ${u.email} (role: ${u.role}, id: ${u.id})`);
  });

  if (users.length === 0) {
    console.log("  (empty collection)");
  }

  await client.close();
}

main().catch(console.error);
