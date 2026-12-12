import { app } from "./app";
import { connectDb } from "./config/db";
import { env } from "./config/env";

connectDb(env.MONGODB_URI)
  .then(() => app.listen(env.PORT, () => console.log(`API ready on http://localhost:${env.PORT}`)))
  .catch((err) => {
    console.error("Could not connect to MongoDB. Is it running as a replica set?", err.message);
    process.exit(1);
  });
