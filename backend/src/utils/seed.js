import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import User from "../models/User.js";

const seedUsers = [
  {
    employeeId: "ADM-001",
    fullName: "System Administrator",
    email: "admin@lesstaxi.com",
    password: "Admin@123",
    role: "ADMIN",
    status: "ACTIVE",
    mustChangePassword: false,
    phone: "+94 77 123 4567",
    department: "Administration",
    designation: "HR Administrator",
  },
  {
    employeeId: "EMP-001",
    fullName: "Kasun Perera",
    email: "employee@lesstaxi.com",
    password: "Employee@123",
    role: "EMPLOYEE",
    status: "ACTIVE",
    mustChangePassword: false,
    phone: "+94 71 234 5678",
    department: "Engineering",
    designation: "Software Engineer",
  },
  {
    employeeId: "EMP-002",
    fullName: "Nimali Silva",
    email: "new.employee@lesstaxi.com",
    password: "Temp@1234",
    role: "EMPLOYEE",
    status: "ACTIVE",
    mustChangePassword: true,
    phone: "+94 76 345 6789",
    department: "Operations",
    designation: "Operations Executive",
  },
];

const runSeed = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not defined in .env");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    for (const userData of seedUsers) {
      const exists = await User.findOne({ email: userData.email });
      if (exists) {
        console.log(`Skipped (already exists): ${userData.email}`);
        continue;
      }

      await User.create(userData);
      console.log(`Created ${userData.role}: ${userData.email}`);
    }

    console.log("Seeding completed successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
};

runSeed();