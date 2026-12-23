// npm run admin   Creates the admin in .env or resets its password
import { connectDB, disconnectDB } from "../config/db.js";
import { ensureAdmin } from "../utils/ensureAdmin.js";

await connectDB();
console.log(await ensureAdmin({ resetPassword: true }));
await disconnectDB();
