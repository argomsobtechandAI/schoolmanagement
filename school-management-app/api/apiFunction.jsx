import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

export const apiFunction = async (
  api,
  params = [],
  data = {},
  type = "get",
  withAuth = false
) => {
  try {
    const url = `${api}${params.length ? "/" + params.join("/") : ""}`;

    const config = {};

    // Attach token if required
    if (withAuth) {
        const token = await AsyncStorage.getItem("token");
      config.headers = {
        Authorization: `Bearer ${token}`, 
      };
    }
  

    let response;
  

    switch (type.toLowerCase()) {
      case "get":
        response = await axios.get(url, config);
        break;

      case "post":
        response = await axios.post(url, {data}, config);
        
        break;

      case "put":
        response = await axios.put(url, {data}, config);
        break;

      case "delete":
        response = await axios.delete(url, config);
        break;

      default:
        throw new Error("Invalid request type");
    }


    return response.data;
  } catch (error) {
    console.error("API Error:", error.response?.data || error.message);
    return error.response?.data
   
  }
};
