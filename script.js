const API_URL = "https://api.unsplash.com/search/photos";

const queryInput = document.getElementById("query");
const results = document.getElementById("results");
const statusEl = document.getElementById("status");
const keyInput = document.getElementById("api-key");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");

// ---------- API key ----------
function getKey() {
    const saved = localStorage.getItem("unsplashKey");
    if (saved) return saved;
    if (typeof UNSPLASH_ACCESS_KEY !== "undefined" && !UNSPLASH_ACCESS_KEY.startsWith("PASTE")) {
        return UNSPLASH_ACCESS_KEY;
    }
    return null;
}

document.getElementById("save-key").addEventListener("click", () => {
    const key = keyInput.value.trim();
    if (key) {
        localStorage.setItem("unsplashKey", key);
        keyInput.value = "";
        statusEl.textContent = "API key saved.";
    }
});

function buildUrl(query) {
    return `${API_URL}?query=${encodeURIComponent(query)}&per_page=12`;
}

function getQuery() {
    const q = queryInput.value.trim();
    if (!q) {
        statusEl.textContent = "Please type something to search for.";
        return null;
    }
    if (!getKey()) {
        statusEl.textContent = "Add your Unsplash Access Key first (API key settings).";
        return null;
    }
    return q;
}

// ---------- 1) XMLHttpRequest ----------
function searchWithXHR() {
    const q = getQuery();
    if (!q) return;
    statusEl.textContent = "Loading with XHR...";
    const xhr = new XMLHttpRequest();
    xhr.open("GET", buildUrl(q));
    xhr.setRequestHeader("Authorization", `Client-ID ${getKey()}`);
    xhr.onload = () => {
        if (xhr.status === 200) {
            const data = JSON.parse(xhr.responseText);
            render(data.results, "XHR");
        } else {
            statusEl.textContent = `XHR error: ${xhr.status} ${xhr.statusText}`;
        }
    };
    xhr.onerror = () => (statusEl.textContent = "XHR network error");
    xhr.send();
}

// ---------- 2) fetch with Promises ----------
function searchWithFetch() {
    const q = getQuery();
    if (!q) return;
    statusEl.textContent = "Loading with fetch (Promises)...";
    fetch(buildUrl(q), { headers: { Authorization: `Client-ID ${getKey()}` } })
        .then(response => {
            if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
            return response.json();
        })
        .then(data => render(data.results, "fetch (Promises)"))
        .catch(error => (statusEl.textContent = `fetch error: ${error.message}`));
}

// ---------- 3) fetch with async/await ----------
async function searchWithAsync() {
    const q = getQuery();
    if (!q) return;
    statusEl.textContent = "Loading with async/await...";
    try {
        const response = await fetch(buildUrl(q), {
            headers: { Authorization: `Client-ID ${getKey()}` }
        });
        if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
        const data = await response.json();
        render(data.results, "async/await");
    } catch (error) {
        statusEl.textContent = `async/await error: ${error.message}`;
    }
}

// ---------- DOM rendering ----------
function render(photos, method) {
    results.innerHTML = "";
    statusEl.textContent = `${photos.length} photos loaded using ${method}.`;
    photos.forEach(photo => {
        const figure = document.createElement("figure");
        figure.className = "photo";

        const img = document.createElement("img");
        img.src = photo.urls.small;
        img.alt = photo.alt_description || "Unsplash photo";
        img.dataset.full = photo.urls.regular;
        img.dataset.caption = `Photo by ${photo.user.name} on Unsplash`;

        const caption = document.createElement("figcaption");
        caption.textContent = photo.user.name;

        figure.append(img, caption);
        results.appendChild(figure);
    });
}

// ---------- Mouse events ----------
document.getElementById("btn-xhr").addEventListener("click", searchWithXHR);
document.getElementById("btn-fetch").addEventListener("click", searchWithFetch);
document.getElementById("btn-async").addEventListener("click", searchWithAsync);

// Click a photo to open it larger (event delegation)
results.addEventListener("click", event => {
    if (event.target.tagName !== "IMG") return;
    lightboxImg.src = event.target.dataset.full;
    lightboxImg.alt = event.target.alt;
    lightboxCaption.textContent = event.target.dataset.caption;
    lightbox.classList.remove("hidden");
});
lightbox.addEventListener("click", () => lightbox.classList.add("hidden"));

// ---------- Keyboard events ----------
queryInput.addEventListener("keydown", event => {
    if (event.key === "Enter") searchWithAsync();
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape") lightbox.classList.add("hidden");
});
