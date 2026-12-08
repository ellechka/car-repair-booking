import express from 'express';
import userRouter from './routes/user-router.js';
import authRouter from './routes/auth-router.js';
import serviceRouter from './routes/service-router.js';
import bookingRouter from './routes/booking-router.js';
import holidayRouter from './routes/holiday-router.js';
import vehicleRouter from './routes/vehicle-router.js';
import contactRouter from './routes/contact-router.js';
import adminUserRouter from './routes/admin-user-router.js';
import adminBookingRouter from './routes/admin-booking-router.js';
import adminClosedDayRouter from './routes/closed-day-router.js';


const router = express.Router();

router.use('/users', userRouter);
router.use('/auth', authRouter);
router.use('/services', serviceRouter);
router.use('/bookings', bookingRouter);
router.use('/holidays', holidayRouter);
router.use('/users/me/vehicles', vehicleRouter);
router.use('/contact', contactRouter);
router.use('/admin/users', adminUserRouter);
router.use('/admin/bookings', adminBookingRouter);
router.use('/admin/closed-days', adminClosedDayRouter);


export default router;
