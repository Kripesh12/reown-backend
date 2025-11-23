import axios from "axios";

const TOXIC_API_URL = "http://localhost:8000/predict";

export async function checkToxicity(text: string): Promise<boolean> {
  try {
    const response = await axios.post(TOXIC_API_URL, { text });
    const { prediction, probability } = response.data;
    return prediction === 1;
  } catch (error) {
    return false;
  }
}
