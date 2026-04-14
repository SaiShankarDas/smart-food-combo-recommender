/**
 * Smart Food Combo Recommender System - Logic
 * Features: Weighted scoring, Filtering, Dark Mode, LocalStorage, Simulation
 */

// --- Restaurant Dataset ---
const restaurants = [
    {
        id: 1,
        name: "Spice Garden",
        type: "Veg",
        distance: 2.5,
        avgPrice: 350,
        rating: 4.8,
        combo: "Maharaja Thali + Butter Milk",
        image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&q=80&w=800"
    },
    {
        id: 2,
        name: "The Grill House",
        type: "Non-Veg",
        distance: 4.2,
        avgPrice: 550,
        rating: 4.5,
        combo: "Peri-Peri Chicken + Garlic Bread",
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800"
    },
    {
        id: 3,
        name: "Sweet Cravings",
        type: "Dessert",
        distance: 1.8,
        avgPrice: 200,
        rating: 4.9,
        combo: "Death by Chocolate + Vanilla Scoop",
        image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&q=80&w=800"
    },
    {
        id: 4,
        name: "Green Plate",
        type: "Veg",
        distance: 0.8,
        avgPrice: 150,
        rating: 4.2,
        combo: "Classic Vada Pav + Masala Chai",
        image: "https://images.unsplash.com/photo-1601050690597-df056fb1cd24?auto=format&fit=crop&q=80&w=800"
    },
    {
        id: 5,
        name: "Urban Kebab",
        type: "Non-Veg",
        distance: 6.5,
        avgPrice: 400,
        rating: 4.7,
        combo: "Chicken Seekh + Butter Naan",
        image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&q=80&w=800"
    },
    {
        id: 6,
        name: "Waffle Wonders",
        type: "Dessert",
        distance: 3.1,
        avgPrice: 280,
        rating: 4.6,
        combo: "Nutella Waffle + Cold Coffee",
        image: "https://images.unsplash.com/photo-1585501946343-bb95123b73bc?auto=format&fit=crop&q=80&w=800"
    },
    {
        id: 7,
        name: "Royal Biryani",
        type: "Non-Veg",
        distance: 5.0,
        avgPrice: 450,
        rating: 4.4,
        combo: "Hyderabadi Biryani + Salan",
        image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&q=80&w=800"
    },
    {
        id: 8,
        name: "Healthy Hub",
        type: "Veg",
        distance: 2.2,
        avgPrice: 300,
        rating: 4.3,
        combo: "Quinoa Bowl + Fresh Juice",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800"
    },
    {
        id: 9,
        name: "Pasta Paradise",
        type: "Veg",
        distance: 4.8,
        avgPrice: 420,
        rating: 4.5,
        combo: "Arrabbiata Pasta + Cheese Garlic Bread",
        image: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&q=80&w=800"
    },
    {
        id: 10,
        name: "Tandoori Treat",
        type: "Non-Veg",
        distance: 3.5,
        avgPrice: 380,
        rating: 4.6,
        combo: "Tandoori Chicken + Mint Chutney",
        image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&q=80&w=800"
    }
];

// --- State Variables ---
let currentTheme = localStorage.getItem('theme') || 'light';
let currentView = 'grid';

// --- DOM Elements ---
const budgetInput = document.getElementById('budget');
const typeSelect = document.getElementById('type');
const distanceInput = document.getElementById('distance');
const distValLabel = document.getElementById('distVal');
const findBtn = document.getElementById('findBtn');
const themeToggle = document.getElementById('themeToggle');
const loader = document.getElementById('loader');
const resultsGrid = document.getElementById('resultsGrid');
const resultsTable = document.getElementById('resultsTable');
const tableBody = document.getElementById('tableBody');
const noResults = document.getElementById('noResults');
const gridViewBtn = document.getElementById('gridViewBtn');
const tableViewBtn = document.getElementById('tableViewBtn');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // Apply saved theme
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon();
    
    // Load last preferences
    const lastPrefs = JSON.parse(localStorage.getItem('prefs'));
    if (lastPrefs) {
        budgetInput.value = lastPrefs.budget;
        typeSelect.value = lastPrefs.type;
        distanceInput.value = lastPrefs.distance;
        distValLabel.textContent = lastPrefs.distance;
    }

    // Event Listeners
    distanceInput.addEventListener('input', (e) => {
        distValLabel.textContent = e.target.value;
    });

    findBtn.addEventListener('click', handleFindRecommendations);
    themeToggle.addEventListener('click', toggleTheme);
    gridViewBtn.addEventListener('click', () => switchView('grid'));
    tableViewBtn.addEventListener('click', () => switchView('table'));
});

// --- Core Logic ---

/**
 * Handle the search process with simulation
 */
function handleFindRecommendations() {
    const budget = parseFloat(budgetInput.value);
    const type = typeSelect.value;
    const distance = parseFloat(distanceInput.value);

    if (!budget || budget <= 0) {
        alert("Please enter a valid budget.");
        return;
    }

    // Save preferences
    localStorage.setItem('prefs', JSON.stringify({ budget, type, distance }));

    // Show loading simulation
    resultsGrid.innerHTML = '';
    tableBody.innerHTML = '';
    noResults.style.display = 'none';
    loader.style.display = 'flex';
    resultsGrid.style.display = 'none';
    resultsTable.style.display = 'none';

    setTimeout(() => {
        const filtered = filterRestaurants(budget, type, distance);
        const scored = scoreAndSort(filtered, distance);
        const top3 = scored.slice(0, 3);

        loader.style.display = 'none';
        
        if (top3.length === 0) {
            noResults.style.display = 'block';
        } else {
            renderResults(top3);
        }
    }, 1500);
}

/**
 * Filter based on hard constraints
 */
function filterRestaurants(maxBudget, preferredType, maxDistance) {
    return restaurants.filter(res => {
        const budgetMatch = res.avgPrice <= maxBudget;
        const typeMatch = preferredType === 'All' || res.type === preferredType;
        const distanceMatch = res.distance <= maxDistance;
        return budgetMatch && typeMatch && distanceMatch;
    });
}

/**
 * Smart Weighted Scoring Algorithm
 * Weight: Rating (70%), Distance (30% - Inverse)
 */
function scoreAndSort(list, maxDist) {
    return list.map(res => {
        const ratingScore = (res.rating / 5) * 100;
        const distanceScore = (1 - (res.distance / maxDist)) * 100;
        const finalScore = (ratingScore * 0.7) + (distanceScore * 0.3);
        return { ...res, finalScore };
    }).sort((a, b) => b.finalScore - a.finalScore);
}

/**
 * Update the DOM with results
 */
function renderResults(list) {
    // Render Grid Cards
    list.forEach(res => {
        const card = document.createElement('div');
        card.className = 'restaurant-card';
        card.innerHTML = `
            <div class="card-img">
                <img src="${res.image}" alt="${res.name}">
                <div class="rating-badge">
                    <i class="fas fa-star" style="color: #fbbf24;"></i> ${res.rating}
                </div>
            </div>
            <div class="card-content">
                <h3 class="restaurant-name">${res.name}</h3>
                <div class="card-info">
                    <span><i class="fas fa-map-marker-alt"></i> ${res.distance} km</span>
                    <span><i class="fas fa-tag"></i> ₹${res.avgPrice} avg.</span>
                </div>
                <div class="combo-section">
                    <div class="combo-label">Best Combo</div>
                    <div class="combo-text">${res.combo}</div>
                </div>
            </div>
        `;
        resultsGrid.appendChild(card);

        // Render Table Row
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${res.name}</strong><br><small>${res.type}</small></td>
            <td>${res.distance} km</td>
            <td>₹${res.avgPrice}</td>
            <td><i class="fas fa-star" style="color: #fbbf24;"></i> ${res.rating}</td>
            <td>${res.combo}</td>
        `;
        tableBody.appendChild(row);
    });

    switchView(currentView);
}

/**
 * Toggle Grid/Table views
 */
function switchView(view) {
    currentView = view;
    if (view === 'grid') {
        resultsGrid.style.display = 'grid';
        resultsTable.style.display = 'none';
        gridViewBtn.classList.add('active');
        tableViewBtn.classList.remove('active');
    } else {
        resultsGrid.style.display = 'none';
        resultsTable.style.display = 'block';
        tableViewBtn.classList.add('active');
        gridViewBtn.classList.remove('active');
    }
}

/**
 * Theme Toggle Logic
 */
function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);
    updateThemeIcon();
}

function updateThemeIcon() {
    const icon = themeToggle.querySelector('i');
    if (currentTheme === 'dark') {
        icon.className = 'fas fa-sun';
    } else {
        icon.className = 'fas fa-moon';
    }
}

// --- Geolocation Mock ---
function simulateGeolocation() {
    console.log("Simulating geolocation detection...");
    // In a real app, this would use navigator.geolocation.getCurrentPosition
}
