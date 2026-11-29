import express from 'express';
import {getServices} from '../controllers/service-controller.js';

const serviceRouter = express.Router();

serviceRouter
  .route('/')
  .get(
    getServices
  );

  export default serviceRouter;
