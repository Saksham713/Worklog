import client from "./client";

export const getMyProfileRequest = () => client.get("/students/me");
export const updateMyProfileRequest = (payload) => client.put("/students/me", payload);
