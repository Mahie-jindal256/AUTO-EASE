// =========================
// AUTHENTICATION SYSTEM
// =========================

// Check if user is logged in
function isLoggedIn() {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");

  return !!(token && user);
}

// Get logged in user data
function getUserData() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch (err) {
    console.error("User parse error:", err);
    return {};
  }
}

// Logout user
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");

  // Nice logout message
  const body = document.body;

  const popup = document.createElement("div");

  popup.innerHTML = `
    <div style="
      position:fixed;
      top:20px;
      right:20px;
      background:linear-gradient(135deg,#ff5252,#d32f2f);
      color:white;
      padding:16px 22px;
      border-radius:14px;
      box-shadow:0 10px 25px rgba(0,0,0,0.2);
      z-index:99999;
      font-weight:bold;
      animation:slideIn .4s ease;
    ">
      👋 Logged out successfully
    </div>
  `;

  body.appendChild(popup);

  setTimeout(() => {
    popup.remove();
    window.location.href = "/";
  }, 1500);
}

// Update navbar according to user role
function updateNavigationForUser() {
  const loginLink = document.getElementById("login-link");
  const signupLink = document.getElementById("signup-link");
  const logoutLink = document.getElementById("logout-link");
  const bookingsLink = document.getElementById("bookings-link");
  const adminLink = document.getElementById("admin-link");
  const superAdminLink = document.getElementById("superadmin-link");
  const heroSignup = document.getElementById("hero-signup");

  // Logged in
  if (isLoggedIn()) {
    const user = getUserData();

    // Hide login/signup
    if (loginLink) loginLink.style.display = "none";
    if (signupLink) signupLink.style.display = "none";

    // Show logout/bookings
    if (logoutLink) logoutLink.style.display = "block";
    if (bookingsLink) bookingsLink.style.display = "block";

    // Hide hero signup
    if (heroSignup) heroSignup.style.display = "none";

    // Admin visibility
    if (adminLink) {
      adminLink.style.display =
        user.role === "admin" ||
        user.role === "superadmin"
          ? "block"
          : "none";
    }

    // Superadmin visibility
    if (superAdminLink) {
      superAdminLink.style.display =
        user.role === "superadmin"
          ? "block"
          : "none";
    }

  } else {

    // Show login/signup
    if (loginLink) loginLink.style.display = "block";
    if (signupLink) signupLink.style.display = "block";

    // Hide others
    if (logoutLink) logoutLink.style.display = "none";
    if (bookingsLink) bookingsLink.style.display = "none";
    if (adminLink) adminLink.style.display = "none";
    if (superAdminLink) superAdminLink.style.display = "none";

    // Show hero signup
    if (heroSignup) {
      heroSignup.style.display = "inline-block";
    }
  }
}

// =========================
// TOKEN EXPIRATION CHECK
// =========================

function checkTokenExpiration() {

  const token = localStorage.getItem("token");

  if (!token) return;

  try {

    const payload =
      JSON.parse(atob(token.split(".")[1]));

    const currentTime =
      Date.now() / 1000;

    // Token expired
    if (payload.exp < currentTime) {

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("role");

      alert("⚠️ Session expired. Please login again.");

      window.location.href = "/login";
    }

  } catch (err) {

    console.error("Invalid token:", err);

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
  }
}

// =========================
// AUTO RUN
// =========================

// Update navbar after page load
document.addEventListener(
  "DOMContentLoaded",
  () => {

    updateNavigationForUser();

    // Add animation style dynamically
    const style = document.createElement("style");

    style.innerHTML = `
      @keyframes slideIn {
        0% {
          transform: translateX(100%);
          opacity: 0;
        }

        100% {
          transform: translateX(0);
          opacity: 1;
        }
      }
    `;

    document.head.appendChild(style);
  }
);

// Check token every minute
setInterval(checkTokenExpiration, 60000);

// Initial token validation
checkTokenExpiration();

// =========================
// GLOBAL ACCESS
// =========================

window.logout = logout;
window.isLoggedIn = isLoggedIn;
window.getUserData = getUserData;