import { useState, useCallback } from "react";
import { dashboardService } from "../services/dashboardService"; // Adjust import path
import { customToast } from "../../../toast/toastService";
import { MESSAGES } from "../../../constants/toastMessage";

export function useDashboard() {
  const [stocks, setStocks] = useState([]);
  const [expiries, setExpiries] = useState([]);
  const [dateRange, setDateRange] = useState(null);
  const [stockData, setStockData] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAllStocks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await dashboardService.getAllStocks();
      setStocks(data);
      return data;
    } catch (err) {
      const errorMsg = err?.response?.data?.message || MESSAGES.DASHBOARD.FETCH_STOCKS_FAILED;
      setError(errorMsg);
      customToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchExpiries = useCallback(async (stockName) => {
    setLoading(true);
    setError(null);
    try {
      const data = await dashboardService.getExpiries(stockName);
      setExpiries(data);
      return data;
    } catch (err) {
      const errorMsg =
        err?.response?.data?.message || MESSAGES.DASHBOARD.FETCH_EXPIRIES_FAILED;
      setError(errorMsg);
      customToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDateRange = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await dashboardService.dateRange();
      setDateRange(data);
      return data;
    } catch (err) {
      const errorMsg =
        err?.response?.data?.message || MESSAGES.DASHBOARD.FETCH_DATE_RANGE_FAILED;
      setError(errorMsg);
      customToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStockData = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      const res = await dashboardService.getStockData(payload);

      // Save the backend payload ({ firstline, data }) to state
      setStockData(res);

      return res?.data;
    } catch (err) {
      const errorMsg =
        err?.response?.data?.message || MESSAGES.DASHBOARD.FETCH_STOCK_DATA_FAILED;
      setError(errorMsg);
      customToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  return {
    stocks,
    expiries,
    dateRange,
    stockData,

    loading,
    error,

    fetchAllStocks,
    fetchExpiries,
    fetchDateRange,
    fetchStockData,
  };
}
