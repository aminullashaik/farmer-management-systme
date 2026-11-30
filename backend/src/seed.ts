import dotenv from "dotenv";
dotenv.config();
import { AppDataSource } from "./data-source";
import { User } from "./entity/User";
import bcrypt from "bcryptjs";

AppDataSource.initialize().then(async () => {
    console.log("Database Connected");

    const email = process.env.ADMIN_EMAIL as string;
    const password = process.env.ADMIN_PASSWORD as string;
    const userRepository = AppDataSource.getRepository(User);

    const existingUser = await userRepository.findOneBy({ email: email });
    if (existingUser) {
        console.log("Admin already exists");
        process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = new User();
    admin.email = email;
    admin.passwordHash = hashedPassword;

    await userRepository.save(admin);

    console.log("Admin created successfully");
    console.log(`email: ${email}`);
    console.log(`password: ${password}`);

    process.exit(0);

}).catch(error => {
    console.error("Error inserting data", error);
    process.exit(1);
});