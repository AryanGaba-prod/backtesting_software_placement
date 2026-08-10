import { publicAPI } from "../../../api/baseClient";
import { DASHBOARD_ENDPOINTS } from "./dashboardEndPoints";

export const dashboardService = {
  getAllStocks: async () => {
    const response = await publicAPI.get(DASHBOARD_ENDPOINTS.GET_ALL_STOCKS);
    return response.data;
  },

  getExpiries: async (stockName) => {
    const response = await publicAPI.get(
      `${DASHBOARD_ENDPOINTS.GET_ALL_EXPIRIES}/${stockName}`,
    );
    return response.data;
  },

  dateRange: async () => {
    const response = await publicAPI.get(DASHBOARD_ENDPOINTS.DATE_RANGE);
    return response.data;
  },

  getStockData: async (data) => {
    const response = await publicAPI.post(
      DASHBOARD_ENDPOINTS.GET_STOCK_DATA,
      data,
    );
    return response.data;
  },
};
