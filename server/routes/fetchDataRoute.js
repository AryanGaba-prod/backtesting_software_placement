import express from "express"
import { getStockData, getAllStocks, getAllExpiries, dateRange } from "../controllers/fetchDataController.js"
import { validate } from "../middlewares/validateRequest.js";
import { getStockDataSchema } from "../../shared/src/validators/fetchDataValidator.js";
// const { saveTrade } = require("../controller/dataContoller2");

const router = express.Router();

// router.route('/').post(getStockData)
router.post('/',getStockData)
router.route('/all-stocks').get(getAllStocks)
router.route('/all-expiries/:stockName').get(getAllExpiries)
router.route('/date/:stockName/:expiry').get(dateRange)
// router.route('/save-trade').post(saveTrade)

export default router;
