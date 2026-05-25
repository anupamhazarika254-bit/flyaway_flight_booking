// ============================
// GLOBAL VARIABLES
// ============================
let tripType = "one";
let selectedFlight = null;

// ============================
// NAVBAR SCROLL EFFECT
// ============================
window.addEventListener("scroll", () => {
    const navbar = document.getElementById("navbar");
    if (window.scrollY > 50) {
        navbar.classList.add("scrolled");
    } else {
        navbar.classList.remove("scrolled");
    }
});

// ============================
// MOBILE MENU
// ============================
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");

if (hamburger) {
    hamburger.onclick = () => {
        navLinks.classList.toggle("open");
    };
}

// ============================
// TRIP TYPE
// ============================
function setTrip(type) {
    tripType = type;

    document.querySelectorAll(".tab").forEach(btn => btn.classList.remove("active"));
    event.target.classList.add("active");

    const returnGroup = document.getElementById("returnGroup");

    if (type === "round") {
        returnGroup.style.display = "block";
    } else {
        returnGroup.style.display = "none";
    }
}

// ============================
// SWAP CITIES
// ============================
function swapCities() {
    const from = document.getElementById("from");
    const to = document.getElementById("to");

    let temp = from.value;
    from.value = to.value;
    to.value = temp;
}

// ============================
// SEARCH FLIGHTS
// ============================
function searchFlights() {
    const from = document.getElementById("from").value;
    const to = document.getElementById("to").value;
    const depart = document.getElementById("depart").value;

    if (!from || !to || !depart) {
        alert("Please fill all required fields!");
        return;
    }

    const flights = generateFlights(from, to);

    const resultsSection = document.getElementById("results");
    const flightCards = document.getElementById("flightCards");

    flightCards.innerHTML = "";

    flights.forEach(flight => {
        const card = document.createElement("div");
        card.className = "flight-card";

        card.innerHTML = `
      <div class="flight-airline">
        ${flight.airline}
        <small>${flight.number}</small>
      </div>

      <div class="flight-route">
        <div class="flight-city">
          <div class="time">${flight.departTime}</div>
          <div class="code">${from}</div>
        </div>

        <div class="flight-arrow">
          <span class="flight-duration">${flight.duration}</span>
          <i class="fas fa-arrow-right"></i>
        </div>

        <div class="flight-city">
          <div class="time">${flight.arriveTime}</div>
          <div class="code">${to}</div>
        </div>
      </div>

      <div>
        <div class="flight-price">₹${flight.price}</div>
        <div class="flight-seats">${flight.seats} seats left</div>
      </div>

      <button class="btn-book" onclick='openBooking(${JSON.stringify(flight)})'>
        Book
      </button>
    `;

        flightCards.appendChild(card);
    });

    resultsSection.style.display = "block";
}

// ============================
// GENERATE DUMMY FLIGHTS
// ============================
function generateFlights(from, to) {
    return [
        {
            airline: "IndiGo",
            number: "6E-245",
            departTime: "08:30",
            arriveTime: "11:00",
            duration: "2h 30m",
            price: 4500,
            seats: 5
        },
        {
            airline: "Air India",
            number: "AI-102",
            departTime: "12:00",
            arriveTime: "14:45",
            duration: "2h 45m",
            price: 5200,
            seats: 3
        },
        {
            airline: "SpiceJet",
            number: "SG-876",
            departTime: "18:15",
            arriveTime: "20:45",
            duration: "2h 30m",
            price: 4800,
            seats: 7
        }
    ];
}

// ============================
// BOOKING MODAL
// ============================
function openBooking(flight) {
    selectedFlight = flight;

    const modal = document.getElementById("modalOverlay");
    const info = document.getElementById("modalFlightInfo");

    info.innerHTML = `
    ${flight.airline} (${flight.number})<br>
    ${flight.departTime} → ${flight.arriveTime} | ₹${flight.price}
  `;

    modal.classList.add("active");
}

function closeModal() {
    document.getElementById("modalOverlay").classList.remove("active");
}

// ============================
// CONFIRM BOOKING
// ============================
function confirmBooking(e) {
    e.preventDefault();

    closeModal();

    const toast = document.getElementById("toast");
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// ============================
// LOGIN / REGISTER TOGGLE
// ============================
function toggle() {
    const loginBox = document.getElementById("loginBox");
    const registerBox = document.getElementById("registerBox");

    if (loginBox.style.display === "none") {
        loginBox.style.display = "block";
        registerBox.style.display = "none";
    } else {
        loginBox.style.display = "none";
        registerBox.style.display = "block";
    }
}

// ============================
// REGISTER USER
// ============================
function registerUser(e) {
    e.preventDefault();

    const inputs = e.target.querySelectorAll("input");
    const name = inputs[0].value;
    const email = inputs[1].value;
    const phone = inputs[2].value;
    const password = inputs[3].value;
    const confirm = inputs[4].value;

    if (password !== confirm) {
        alert("Passwords do not match!");
        return;
    }

    const user = { name, email, phone, password };
    localStorage.setItem("user", JSON.stringify(user));

    alert("Registration successful!");
    toggle();
}

// ============================
// LOGIN USER
// ============================
function loginUser(e) {
    e.preventDefault();

    const inputs = e.target.querySelectorAll("input");
    const email = inputs[0].value;
    const password = inputs[1].value;

    const storedUser = JSON.parse(localStorage.getItem("user"));

    if (!storedUser) {
        alert("No user found! Please register.");
        return;
    }

    if (storedUser.email === email && storedUser.password === password) {
        alert("Login successful!");
        window.location.href = "index.html";
    } else {
        alert("Invalid credentials!");
    }
}