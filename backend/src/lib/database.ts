
import mongoose from "mongoose";
import { env } from "../config/env.js";

const connectDatabase = async (): Promise<void> => {
  try {
    await mongoose.connect(
      env.MONGODB_URI as string
    );

    console.log("MongoDB Connected Successfully");
  } catch (error) {
    console.error("MongoDB Connection Failed:", error);
    process.exit(1);
  }
};

export default connectDatabase;
