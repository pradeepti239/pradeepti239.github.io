import { readFile } from 'node:fs/promises';

const FILE = new URL('../data/portfolio.json', import.meta.url);
const readLocal = async () => JSON.parse(await readFile(FILE, 'utf8'));

// Returns a function that loads the portfolio.
// Without a MongoDB address it reads the local file on every request, so edits show on refresh.
export async function openStore(uri) {
  if (!uri) return { source: 'data/portfolio.json', load: readLocal };

  const { MongoClient } = await import('mongodb');
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  const portfolios = client.db('portfolio').collection('portfolios');
  // The local file stays the one place to edit: it replaces the stored copy at startup.
  await portfolios.replaceOne({ _id: 'main' }, await readLocal(), { upsert: true });
  return {
    source: 'MongoDB, copied from data/portfolio.json',
    load: () => portfolios.findOne({ _id: 'main' }, { projection: { _id: 0 } })
  };
}
