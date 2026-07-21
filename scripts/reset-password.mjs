import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/p-music-store";

async function main() {
  const client = await MongoClient.connect(uri);
  const db = client.db();

  const email = "pratyushmaharjan90@gmail.com";
  const newHash =
    "18acf37ef91a52d738564969ec61b65a:9cde5b2ead26ac5a68aa5586524889651d45ff6489854d2db7a6ca9bef47a8a19a947566f13457cc8492d9e76e62402b8ea49c9533c193e12d76ae792db85792";

  const result = await db
    .collection("users")
    .updateOne({ email }, { $set: { passwordHash: newHash } });

  console.log(`Matched: ${result.matchedCount}, Modified: ${result.modifiedCount}`);

  if (result.matchedCount === 0) {
    console.log(`No user found with email: ${email}`);
  }

  await client.close();
}

main().catch(console.error);
