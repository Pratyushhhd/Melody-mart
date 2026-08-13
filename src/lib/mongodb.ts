import { MongoClient, Db } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI;

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  if (!MONGODB_URI) {
    throw new Error(
      "MONGODB_URI environment variable is not set. Add it to your .env.local file."
    );
  }

  const client = await MongoClient.connect(MONGODB_URI);
  const db = client.db();

  cachedClient = client;
  cachedDb = db;

  return { client, db };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getCollection<T extends Record<string, any> = Record<string, any>>(name: string) {
  const { db } = await connectToDatabase();
  return db.collection<T>(name);
}
