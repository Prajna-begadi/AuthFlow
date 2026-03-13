const BASE_URL = "https://microsporic-unwithstanding-deeann.ngrok-free.dev";

export const sendOTP = async (phone) => {
  try {

    const response = await fetch(`${BASE_URL}/api/otp/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        phone: phone
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to send OTP");
    }

    return data;

  } catch (error) {
    throw error;
  }
};


export const verifyOTP = async (phone, otp) => {
  try {

    const response = await fetch(`${BASE_URL}/api/otp/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        phone: phone,
        otp: otp
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "OTP verification failed");
    }

    return data;

  } catch (error) {
    throw error;
  }
};