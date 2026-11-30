import express from "express";
import cors from "cors";
import { AppDataSource } from "./data-source";
import authRoutes from "./routes/authRoutes";
import farmerRoutes from "./routes/farmerRoutes";
import technicianRoutes from "./routes/technicianRoutes";
import programRoutes from "./routes/programRoutes";
import enrollmentRoutes from "./routes/enrollmentRoutes";
import formRoutes from "./routes/formRoutes";
import responseRoutes from "./routes/responseRoutes";


const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/farmers", farmerRoutes);
app.use("/api/technicians", technicianRoutes);
app.use("/api/programs", programRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/forms", formRoutes);
app.use("/api/enrollments", responseRoutes);

AppDataSource.initialize().then(() => {
    app.get("/", (req, res) => {
        res.send("Hello World!");
    });

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
})
    .catch((error) => {
        console.error("Database connected failed", error);
    });
