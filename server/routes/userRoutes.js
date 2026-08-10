import express from 'express';
import { validate } from '../middlewares/validateRequest.js';
import { verifyToken } from '../middlewares/verifyToken.js';
import { getProfile } from '../controllers/UserController.js';


const router = express.Router();

router.use(verifyToken);

router.get('/profile',getProfile)

export default router;