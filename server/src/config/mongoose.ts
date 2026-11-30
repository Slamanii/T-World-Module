import mongoose from 'mongoose';
import { config } from './config';

//Datebase initializer, called by the server on restart
export async function connectToMongoDB() {
  try {
    await mongoose.connect(config.DATABASE_URL);
    console.log("You successfully connected to MongoDB!");
    return mongoose;
  } catch (err) {
    console.dir(err);
  }
}

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
  await mongoose.connection.close();
}