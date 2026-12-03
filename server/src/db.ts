import { MongoClient, type Db } from 'mongodb';

/** One client for the whole process. Operations fail after 3 seconds when MongoDB is down. */
export async function connect(uri: string): Promise<{ client: MongoClient; db: Db }> {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 3000 });
  await client.connect();
  return { client, db: client.db() };
}

/** Creates every index the app relies on. Later tasks add the collections and their indexes. */
export async function ensureIndexes(_db: Db): Promise<void> {}
