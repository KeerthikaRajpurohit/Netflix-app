/* ============================================
   Netflix-Style Web App - JavaScript Logic
   ============================================ */

const API_KEY = "4efb0efc";
const USERS_KEY = "netflix_users";
const CURRENT_USER_KEY = "netflix_current_user";

/* ---------- Helper: Base64 Encode Password ---------- */
function encodePassword(password) {
    return btoa(password);
}

/* ---------- Helper: Get All Users from localStorage ---------- */
function getUsers() {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
}

/* ---------- Helper: Save Users to localStorage ---------- */
function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/* ---------- Helper: Set Current Logged-in User ---------- */
function setCurrentUser(username) {
    localStorage.setItem(CURRENT_USER_KEY, username);
}

/* ---------- Helper: Get Current User ---------- */
function getCurrentUser() {
    return localStorage.getItem(CURRENT_USER_KEY);
}

/* ---------- Helper: Clear Current User (Sign Out) ---------- */
function clearCurrentUser() {
    localStorage.removeItem(CURRENT_USER_KEY);
}

/* ============================================
   AUTH PAGE - Login & Registration
   ============================================ */
function initAuthPage() {
    const loginSection = document.getElementById("login-section");
    const registerSection = document.getElementById("register-section");
    const showRegisterBtn = document.getElementById("show-register");
    const showLoginBtn = document.getElementById("show-login");
    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");
    const loginError = document.getElementById("login-error");
    const registerError = document.getElementById("register-error");

    if (!loginSection) return; // Not on auth page

    /* Toggle between Login and Register forms */
    showRegisterBtn.addEventListener("click", function () {
        loginSection.classList.add("hidden");
        registerSection.classList.remove("hidden");
        loginError.textContent = "";
        registerError.textContent = "";
    });

    showLoginBtn.addEventListener("click", function () {
        registerSection.classList.add("hidden");
        loginSection.classList.remove("hidden");
        loginError.textContent = "";
        registerError.textContent = "";
    });

    /* Handle Login */
    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();
        loginError.textContent = "";

        const username = document.getElementById("login-username").value.trim();
        const password = document.getElementById("login-password").value;

        const users = getUsers();
        const encodedPassword = encodePassword(password);

        const user = users.find(function (u) {
            return u.username === username && u.password === encodedPassword;
        });

        if (user) {
            setCurrentUser(username);
            window.location.href = "browse.html";
        } else {
            loginError.textContent = "Invalid username or password. Please try again.";
        }
    });

    /* Handle Registration */
    registerForm.addEventListener("submit", function (e) {
        e.preventDefault();
        registerError.textContent = "";

        const username = document.getElementById("register-username").value.trim();
        const email = document.getElementById("register-email").value.trim();
        const password = document.getElementById("register-password").value;

        const users = getUsers();

        if (users.some(function (u) { return u.username === username; })) {
            registerError.textContent = "Username already exists. Please choose another.";
            return;
        }

        const newUser = {
            username: username,
            email: email,
            password: encodePassword(password)
        };

        users.push(newUser);
        saveUsers(users);
        setCurrentUser(username);
        window.location.href = "browse.html";
    });
}

/* ============================================
   BROWSE PAGE - Movies
   ============================================ */
function initBrowsePage() {
    const usernameDisplay = document.getElementById("username-display");
    const moviePosters = document.getElementById("movie-posters");
    const moviePosters2 = document.getElementById("movie-posters-2");

    if (!moviePosters) return; // Not on browse page

    /* Check if user is logged in */
    const currentUser = getCurrentUser();
    if (!currentUser) {
        window.location.href = "index.html";
        return;
    }

    if (usernameDisplay) {
        usernameDisplay.textContent = "Hi, " + currentUser;
    }

    /* Sign Out - clear user and redirect */
    const signOutBtn = document.querySelector(".btn-signout");
    if (signOutBtn) {
        signOutBtn.addEventListener("click", function (e) {
            e.preventDefault();
            clearCurrentUser();
            window.location.href = "index.html";
        });
    }

    /* Fetch movies from OMDb API */
    async function fetchMovies(searchTerm) {
        const url = `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(searchTerm)}&type=movie`;
        const response = await fetch(url);
        const data = await response.json();
        return data.Search || [];
    }

    /* Create poster card HTML */
    function createPosterCard(movie) {
        const posterUrl = movie.Poster && movie.Poster !== "N/A" ? movie.Poster : "";
        const title = movie.Title || "Unknown";

        const card = document.createElement("div");
        card.className = "poster-card";

        if (posterUrl) {
            card.innerHTML = `<img src="${posterUrl}" alt="${title}"><h3>${title}</h3>`;
        } else {
            card.innerHTML = `
                <div class="poster-placeholder">No Poster<br>${title}</div>
                <h3>${title}</h3>
            `;
        }
        return card;
    }

    /* Load movies into a row */
    async function loadMoviesIntoRow(searchTerm, container) {
        try {
            const movies = await fetchMovies(searchTerm);
            container.innerHTML = "";

            if (movies.length === 0) {
                container.innerHTML = '<p class="loading">No movies found.</p>';
                return;
            }

            movies.forEach(function (movie) {
                container.appendChild(createPosterCard(movie));
            });
        } catch (err) {
            container.innerHTML = '<p class="loading">Failed to load movies. Please try again later.</p>';
        }
    }

    /* Load both rows - use search terms that return good results from OMDb */
    loadMoviesIntoRow("avengers", moviePosters);
    loadMoviesIntoRow("action", moviePosters2);
}

/* ============================================
   Initialize based on current page
   ============================================ */
if (document.getElementById("login-section")) {
    initAuthPage();
} else if (document.getElementById("movie-posters")) {
    initBrowsePage();
}
