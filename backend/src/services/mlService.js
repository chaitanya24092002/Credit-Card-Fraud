import axios from "axios";

export const getFraudPrediction = async (payload) => {
  const mlUrl = `${process.env.ML_SERVICE_URL}/predict`;

  try {
    const { data } = await axios.post(mlUrl, payload, { timeout: 10000 });
    return data;
  } catch (error) {
    const message =
      error.response?.data?.detail || "ML service unavailable. Please try again shortly.";
    throw new Error(message);
  }
};
