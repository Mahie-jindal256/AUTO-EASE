// ======= Mobile menu toggle =======
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");

if (hamburger && navMenu) {
  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("active");
    navMenu.classList.toggle("active");
  });

  document.querySelectorAll(".nav-link").forEach((link) =>
    link.addEventListener("click", () => {
      hamburger.classList.remove("active");
      navMenu.classList.remove("active");
    })
  );
}

// ======= DOM Loaded =======
document.addEventListener("DOMContentLoaded", () => {
  // Animate reveal items
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.animationDelay = i * 60 + "ms";
  });

  // Smooth image loading
  document.querySelectorAll(".card img, .car-image img").forEach((img) => {
    if (img.complete) {
      img.classList.add("loaded");
    } else {
      img.addEventListener("load", () => {
        img.classList.add("loaded");
      });
    }
  });

  // Auto-hide alerts
  document.querySelectorAll(".success, .error").forEach((alert) => {
    setTimeout(() => {
      alert.style.opacity = "0";
      setTimeout(() => alert.remove(), 300);
    }, 4000);
  });

  // Date minimum today
  const today = new Date().toISOString().split("T")[0];

  document.querySelectorAll('input[type="date"]').forEach((input) => {
    input.min = today;
  });

  // Hover effect
  document
    .querySelectorAll(".car-card, .booking-card, .feature-card")
    .forEach((card) => {
      card.addEventListener("mouseenter", () => {
        card.style.transform = "translateY(-5px)";
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "translateY(0)";
      });
    });

  // Navbar Login / Logout
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (token) {
    document.getElementById("login-link")?.style.setProperty("display", "none");
    document.getElementById("signup-link")?.style.setProperty("display", "none");
    document.getElementById("logout-link")?.style.setProperty("display", "block");

    if (role === "admin" || role === "superadmin") {
      document.getElementById("admin-link")?.style.setProperty("display", "block");
    }

    if (role === "superadmin") {
      document.getElementById("superadmin-link")?.style.setProperty("display", "block");
    }
  }

  // Escape closes modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal").forEach((modal) => {
        modal.style.display = "none";
      });
    }
  });
});

// ======= Validation =======
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password) {
  return password.length >= 6;
}

function validateDates(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (end <= start) {
    return {
      valid: false,
      message: "End date must be after start date",
    };
  }

  return { valid: true };
}

// ======= API Call =======
async function apiCall(url, options = {}) {
  const token = localStorage.getItem("token");

  const defaultOptions = {
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (token) {
    defaultOptions.headers.Authorization = `Bearer ${token}`;
  }

  const mergedOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  const response = await fetch(url, mergedOptions);

  if (response.status === 401) {
    logout();
    throw new Error("Session expired");
  }

  return response;
}

// ======= Logout =======
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");

  window.location.href = "/login";
}

// ======= LOCATION FEATURE =======
function getUserLocation() {
  if (!navigator.geolocation) {
    alert("Geolocation not supported");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
        );

        const data = await response.json();

        const city =
          data.address.city ||
          data.address.town ||
          data.address.village ||
          "";

        const locationInput = document.getElementById("locationInput");

        if (locationInput) {
          locationInput.value = city;
        }

        showLocationBanner(city);
      } catch (err) {
        console.error(err);
      }
    },
    (err) => {
      console.error(err);
      alert("Location access denied");
    }
  );
}

// ======= Location banner =======
function showLocationBanner(city) {
  const existing = document.querySelector(".location-banner");

  if (existing) existing.remove();

  const banner = document.createElement("div");

  banner.className = "location-banner";

  banner.innerHTML = `
    📍 Showing cars near <strong>${city}</strong>
  `;

  Object.assign(banner.style, {
    position: "fixed",
    top: "20px",
    right: "20px",
    background: "#2563eb",
    color: "#fff",
    padding: "12px 18px",
    borderRadius: "12px",
    zIndex: "9999",
    boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
    animation: "fadeIn 0.4s ease",
  });

  document.body.appendChild(banner);

  setTimeout(() => {
    banner.remove();
  }, 4000);
}

// ======= Use my location button =======
const locationBtn = document.getElementById("useLocationBtn");

if (locationBtn) {
  locationBtn.addEventListener("click", getUserLocation);
}

// ======= Attractive Booking Popup =======
function showBookingSuccess(carName) {
  const popup = document.createElement("div");

  popup.innerHTML = `
    <div style="
      background: white;
      padding: 30px;
      border-radius: 18px;
      text-align: center;
      width: 350px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      animation: popIn 0.3s ease;
    ">
      <h2 style="color:#16a34a;">✅ Booking Confirmed</h2>
      <p style="margin-top:10px;">
        Your booking for <strong>${carName}</strong> is successful.
      </p>

      <img 
        src="https://cdn-icons-png.flaticon.com/512/845/845646.png"
        width="90"
        style="margin-top:15px;"
      />

      <button id="closePopupBtn" style="
        margin-top:20px;
        padding:10px 20px;
        border:none;
        background:#2563eb;
        color:white;
        border-radius:8px;
        cursor:pointer;
      ">
        Awesome 🚗
      </button>
    </div>
  `;

  Object.assign(popup.style, {
    position: "fixed",
    top: "0",
    left: "0",
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: "10000",
  });

  document.body.appendChild(popup);

  document
    .getElementById("closePopupBtn")
    .addEventListener("click", () => {
      popup.remove();
    });
}

// ======= Booking Buttons =======
document.addEventListener("click", (e) => {
  const bookBtn = e.target.closest(".book-btn");

  if (bookBtn) {
    const carName = bookBtn.getAttribute("data-car") || "Car";

    showBookingSuccess(carName);
  }
});

// ======= Add Car =======
const addCarForm = document.getElementById("addCarForm");

if (addCarForm) {
  addCarForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
      model: addCarForm.model.value,
      type: addCarForm.type.value,
      pricePerDay: parseFloat(addCarForm.pricePerDay.value),
      location: addCarForm.location.value,
      imageUrl: addCarForm.imageUrl.value,
    };

    try {
      const res = await apiCall("/api/cars", {
        method: "POST",
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (res.ok) {
        alert("Car added successfully");

        addCarForm.reset();

        loadAdminCars();
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to add car");
    }
  });
}

// ======= Load Admin Cars =======
async function loadAdminCars() {
  try {
    const res = await apiCall("/api/admin/cars");

    const cars = await res.json();

    const container = document.getElementById("adminCarsContainer");

    if (!container) return;

    container.innerHTML = cars
      .map(
        (car) => `
      <div class="admin-car-card">
        <img 
          src="${car.imageUrl}" 
          alt="${car.model}"
          style="
            width:100%;
            height:200px;
            object-fit:cover;
            border-radius:12px;
          "
        />

        <h3>${car.model}</h3>

        <p>${car.type}</p>

        <p>📍 ${car.location || "Delhi"}</p>

        <p>💰 $${car.pricePerDay}/day</p>

        <button 
          class="delete-car"
          data-id="${car._id}"
        >
          Delete
        </button>
      </div>
    `
      )
      .join("");
  } catch (err) {
    console.error(err);
  }
}

// ======= Delete Car =======
document.addEventListener("click", async (e) => {
  const delBtn = e.target.closest(".delete-car");

  if (!delBtn) return;

  const id = delBtn.getAttribute("data-id");

  if (!confirm("Delete this car?")) return;

  try {
    const res = await apiCall(`/api/cars/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      loadAdminCars();
    }
  } catch (err) {
    console.error(err);
  }
});

// ======= Load Admin Cars Automatically =======
if (document.getElementById("adminCarsContainer")) {
  loadAdminCars();
}

// ======= SOCKET.IO =======
(function () {
  if (typeof io === "undefined") return;

  try {
    const socket = io();

    socket.on("connect", () => {
      console.log("Socket connected");
    });

    socket.on("booking:created", (booking) => {
      const banner = document.createElement("div");

      banner.innerHTML = `
        🚗 New Booking for ${booking.carModel || "Car"}
      `;

      Object.assign(banner.style, {
        position: "fixed",
        right: "20px",
        bottom: "20px",
        background: "#16a34a",
        color: "#fff",
        padding: "14px 18px",
        borderRadius: "10px",
        zIndex: "9999",
      });

      document.body.appendChild(banner);

      setTimeout(() => {
        banner.remove();
      }, 4000);
    });
  } catch (err) {
    console.error(err);
  }
})();