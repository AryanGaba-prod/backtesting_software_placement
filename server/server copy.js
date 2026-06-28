import express from 'express'
import corsOptions from './config/corsOption.js';
import cors from "cors"
import dotenv from "dotenv"
import errorHandler from './middlewares/errorHandler.js';
import authRoutes from './routes/authRoutes.js'
import cookieParser from 'cookie-parser';



dotenv.config()

const app = express();
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());


app.use('/api/auth', authRoutes);







app.use(errorHandler);
// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});