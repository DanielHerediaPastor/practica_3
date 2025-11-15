import { MongoClient, Db } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

let client: MongoClient;
let db: Db;

export const connectToMongoDB = async (): Promise<void> => {
  try {
    const uri = `mongodb+srv://${process.env.MONGO_USER}:${process.env.MONGO_PASSWORD}@${process.env.CLUSTER}.mongodb.net/?retryWrites=true&w=majority`;

    client = new MongoClient(uri);
    await client.connect();

    db = client.db("practica_3"); 

    console.log("Conectado correctamente a MongoDB");
  } catch (err) {
    console.error("Error conectando a MongoDB:", err);
    process.exit(1); // detiene el servidor si falla
  }
};

export const getDB = (): Db => db;
