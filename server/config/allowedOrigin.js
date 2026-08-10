import dotenv from "dotenv";
dotenv.config();
const allowedOrigin =[
    process.env.FRONTEND_URL
]

export default allowedOrigin