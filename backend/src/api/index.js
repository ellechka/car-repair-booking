import express from 'express';
import userRouter from './routes/user-router.js';
import authRouter from './routes/auth-router.js';
import serviceRouter from './routes/service-router.js';
import bookingRouter from './routes/booking-router.js';
import HolidayRouter from './routes/holiday-router.js';

const router = express.Router();

router.use('/users', userRouter);
router.use('/auth', authRouter);
router.use('/services', serviceRouter);
router.use('/bookings', bookingRouter);
router.use('/holidays', HolidayRouter); 

export default router;
