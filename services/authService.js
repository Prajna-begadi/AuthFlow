import * as SecureStore from 'expo-secure-store';
import { encode, decode } from 'base-64';

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";



const generateFakeJWT = (phone) => {
  const header = encode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = encode(JSON.stringify({
    sub: phone,
    iat: Date.now(),
    exp: Date.now() + (1 * 60 * 1000)
  }));
  const signature = "simulated-signature";

  return `${header}.${payload}.${signature}`;
};

const generateFakeRefreshToken = (phone) => {
  return `refresh_${phone}_${Date.now()}`;
};

export const loginUser = async (phone) => {
  const accessToken = generateFakeJWT(phone);
  const refreshToken = generateFakeRefreshToken(phone);

  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);

  console.log("ACCESS TOKEN:", accessToken);
  console.log("REFRESH TOKEN:", refreshToken);

  return accessToken;
};

export const getAccessToken = async () => {
  return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
};
export const isTokenExpired = async () => {
  const token = await getAccessToken();
  if (!token) return true;

  const payload = JSON.parse(decode(token.split('.')[1]));
  return Date.now() > payload.exp;
};

export const logoutUser = async () => {
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
};