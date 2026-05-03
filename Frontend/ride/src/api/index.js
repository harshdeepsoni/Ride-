const BASE = "http://localhost:5000";
console.log("BASE URL:", BASE);

// ── User token ────────────────────────────────────────
export const getToken   = ()    => localStorage.getItem("token");
export const setToken   = (t)   => localStorage.setItem("token", t);
export const clearToken = ()    => localStorage.removeItem("token");

// ── Family token (separate login) ─────────────────────
export const getFamilyToken   = ()    => localStorage.getItem("family_token");
export const setFamilyToken   = (t)   => localStorage.setItem("family_token", t);
export const clearFamilyToken = ()    => localStorage.removeItem("family_token");

// ── Base fetch helper ─────────────────────────────────
async function req(path, method = "GET", body = null, useFamily = false) {
  const headers = { "Content-Type": "application/json" };
  const token   = useFamily ? getFamilyToken() : getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

// ── AUTH ──────────────────────────────────────────────
export const authAPI = {
  register:  (body) => req("/api/auth/register",   "POST", body),
  login:     (body) => req("/api/auth/login",       "POST", body),
  sendOtp:   (body) => req("/api/auth/send-otp",   "POST", body),
  verifyOtp: (body) => req("/api/auth/verify-otp", "POST", body),
};

// ── USER ──────────────────────────────────────────────
export const userAPI = {
  getProfile:      ()     => req("/api/user/profile"),
  getStats:        ()     => req("/api/user/stats"),
  updateProfile:   (body) => req("/api/user/profile",   "PUT", body),
  updateEmergency: (body) => req("/api/user/emergency", "PUT", body),
};

// ── RIDES ─────────────────────────────────────────────
export const rideAPI = {
  book:    (body)       => req("/api/ride/book",         "POST", body),
  history: ()           => req("/api/ride/history"),
  cancel:  (id)         => req(`/api/ride/${id}/cancel`, "PUT"),
  rate:    (id, rating) => req(`/api/ride/${id}/rate`,   "POST", { rating }),
};

// ── WALLET (Feature 4) ────────────────────────────────
export const walletAPI = {
  getBalance:      ()     => req("/api/wallet/balance"),
  getHistory:      ()     => req("/api/wallet/history"),
  payRide:         (body) => req("/api/wallet/pay-ride",       "POST", body),

  // Family actions (use family JWT)
  topup:           (body) => req("/api/wallet/topup",          "POST", body, true),
  getSeniorBalance:()     => req("/api/wallet/senior/balance", "GET",  null, true),
};

// ── FAMILY (Feature 3) ────────────────────────────────
export const familyAPI = {
  register:         (body) => req("/api/family/register",       "POST", body),
  login:            (body) => req("/api/family/login",          "POST", body),
  getSeniorProfile: ()     => req("/api/family/senior/profile", "GET",  null, true),
  getSeniorRides:   ()     => req("/api/family/senior/rides",   "GET",  null, true),
  bookForSenior:    (body) => req("/api/family/book",           "POST", body, true),
};

// ── SOS (Feature 2) ───────────────────────────────────
export const sosAPI = {
  trigger:   (body) => req("/api/sos/trigger",   "POST", body),
  deviation: (body) => req("/api/sos/deviation", "POST", body),
};
