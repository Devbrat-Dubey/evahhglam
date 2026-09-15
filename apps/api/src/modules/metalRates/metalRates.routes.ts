import { Router } from 'express';

import { asyncHandler } from '../../common/async-handler';
import { metalRatesController } from './metalRates.controller';

export const metalRatesRouter = Router();

metalRatesRouter.get('/latest', asyncHandler(metalRatesController.latest));
