const { MongoClient, ServerApiVersion } = require("mongodb");
const dotenv = require("dotenv");
dotenv.config();

let client = null;
let db = null;
let isConnecting = false;

const connectDatabase = async () => {
  try {
    // Prevent duplicate connections
    if (db) {
      console.log("⚡ MongoDB already connected");
      return db;
    }
    if (isConnecting) {
      // Wait until an ongoing connection finishes
      await new Promise(resolve => setTimeout(resolve, 300));
      return db;
    }

    isConnecting = true;

    const mongoUri =
      process.env.MONGODB_URI ||
      "mongodb+srv://roopansh_testing:OQxQrwkNb3S2z8Zt@cluster0.ekeortx.mongodb.net/?appName=Cluster0&retryWrites=true&w=majority&tls=true";

    client = new MongoClient(mongoUri, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      }
    });

    await client.connect();
    await client.db("admin").command({ ping: 1 });

    db = client.db("voiceowl");

    // Create indexes safely
    const transcriptions = db.collection("transcriptions");
    await transcriptions.createIndex({ createdAt: -1 });
    await transcriptions.createIndex({ audioUrl: 1 });

    console.log("✅ Connected to MongoDB");

    // Event handling
    client.on("error", (err) => console.error("❌ MongoDB error:", err));
    client.on("close", () => console.warn("⚠️ MongoDB connection closed"));

    isConnecting = false;
    return db;
  } catch (error) {
    isConnecting = false;
    console.error("❌ MongoDB connection failed:", error.message);
    console.warn("⚠️ Database operations will fail until connection is fixed.");
    return null;
  }
};

const getDatabase = () => {
  if (!db) {
    throw new Error(
      "❌ Database not connected. Call connectDatabase() before using DB."
    );
  }
  return db;
};

const getClient = () => client;

const closeConnection = async () => {
  if (client) {
    await client.close();
    console.log("🔌 MongoDB connection closed manually");
  }
};

module.exports = {
  connectDatabase,
  getDatabase,
  getClient,
  closeConnection,
};
