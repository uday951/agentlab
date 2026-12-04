import type { IStorageStore } from './storage.ts';
import { MongoStore } from './mongoStore.ts';
import mongoose from 'mongoose';

export async function createStorageStore(): Promise<IStorageStore> {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    const errorMsg =
      'MONGODB_URI is not set in environment. MongoDB connection is required for persistent operations. Mock fallback is disabled per strict production guidelines.';
    console.error(`⚠️ [Storage] Configuration Error: ${errorMsg}`);
    return new MongoStore(false, errorMsg);
  }

  try {
    console.log(`🔌 [Storage] Attempting MongoDB connection to ${mongoUri.replace(/:([^:@]+)@/, ':****@')}...`);

    // Configure connection settings
    mongoose.set('strictQuery', true);
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });

    console.log('✅ [Storage] Successfully connected to MongoDB database');
    const store = new MongoStore(true);

    // Register connection state listeners
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ [Storage] MongoDB disconnected');
      store.setConnectionState(false, 'MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 [Storage] MongoDB reconnected');
      store.setConnectionState(true, null);
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ [Storage] MongoDB connection error:', err.message);
      store.setConnectionState(false, err.message);
    });

    // Seed default baseline data if collections are empty
    await store.seedDefaultDataIfNeeded();

    return store;
  } catch (err: any) {
    const errorMsg = `MongoDB connection failed: ${err.message}. Retrying in the background…`;
    console.error(`❌ [Storage] ${errorMsg}`);
    const store = new MongoStore(false, errorMsg);
    retryInBackground(mongoUri, store);
    return store;
  }
}

/** Keeps retrying a failed initial MongoDB connection (e.g. Atlas cold start / flaky network). */
function retryInBackground(mongoUri: string, store: MongoStore, attempt = 1) {
  const delay = Math.min(30000, 5000 * attempt);
  setTimeout(async () => {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 8000, connectTimeoutMS: 8000 });
      store.setConnectionState(true, null);
      console.log(`✅ [Storage] MongoDB connected on retry #${attempt}`);
      mongoose.connection.on('disconnected', () => store.setConnectionState(false, 'MongoDB disconnected'));
      mongoose.connection.on('reconnected', () => store.setConnectionState(true, null));
      await store.seedDefaultDataIfNeeded();
    } catch (err: any) {
      console.warn(`⚠️ [Storage] MongoDB retry #${attempt} failed: ${err.message}`);
      store.setConnectionState(false, `MongoDB unreachable (retry #${attempt}): ${err.message}`);
      retryInBackground(mongoUri, store, attempt + 1);
    }
  }, delay);
}
