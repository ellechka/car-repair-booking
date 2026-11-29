import express from 'express';
import {postBooking} from '../controllers/booking-controller.js';

const bookingRouter = express.Router();

bookingRouter
  .route('/')
  .post(
    postBooking
  );

  export default bookingRouter;
