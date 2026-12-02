import "dotenv/config";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

await connectDatabase();

// 1. Etkinlikleri ve kullanıcıları temizle
await Event.deleteMany({});
await User.deleteMany({});

// 2. Seed kullanıcısı: parolası rastgele, veritabanında hash olarak durur
const parola = crypto.randomBytes(16).toString("hex");
const seedUser = await User.create({
  name: "Kampüs Etkinlik Ekibi",
  email: "seed@kampus-etkinlik.local",
  passwordHash: await bcrypt.hash(parola, 10),
});

// 3-4. Bütün örnek etkinliklerin sahibi seed kullanıcısı
const created = await Event.insertMany(
  seedEvents.map((e) => ({ ...e, owner: seedUser._id }))
);
console.log(`1 kullanıcı ve ${created.length} etkinlik eklendi`);
await mongoose.disconnect();
