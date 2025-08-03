const mealsContainer = document.getElementById("mealsContainer");
const searchBtn = document.getElementById("searchBtn");
const randomBtn = document.getElementById("randomBtn");
const searchInput = document.getElementById("searchInput");
const categories = document.getElementById("categories");
const mealModal = document.getElementById("mealModal");
const modalDetails = document.getElementById("modalDetails");
const closeModal = document.getElementById("closeModal");
const viewFavoritesBtn = document.getElementById("viewFavoritesBtn");
const FAVORITES_KEY = 'favoriteMeals';


// Load meal categories and create category filter buttons
async function loadCategories() {
    const res = await fetch("https://www.themealdb.com/api/json/v1/1/categories.php");
    const data = await res.json();
    data.categories.forEach(cat => {
        const btn = document.createElement("button");
        btn.textContent = cat.strCategory;
        btn.onclick = () => loadByCategory(cat.strCategory);
        categories.appendChild(btn);
    });
}

// Load meals by selected category
async function loadByCategory(category) {
    mealsContainer.innerHTML = "";
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`);
    const data = await res.json();
    showMeals(data.meals);
}

// Search meals by name
searchBtn.onclick = async () => {
    const query = searchInput.value.trim();
    if (!query) return;
    mealsContainer.innerHTML = "";
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`);
    const data = await res.json();
    if (data.meals) {
        showMeals(data.meals);
    } else {
        mealsContainer.innerHTML = "<p>No meals found.</p>";
    }
};

// Load a random meal and display
randomBtn.onclick = async () => {
    mealsContainer.innerHTML = "";
    const res = await fetch("https://www.themealdb.com/api/json/v1/1/random.php");
    const data = await res.json();
    showMeals(data.meals);
};

// Show meal cards
function showMeals(meals) {
    mealsContainer.innerHTML = "";
    meals.forEach(meal => {
        const div = document.createElement("div");
        div.className = "meal";
        div.innerHTML = `
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <h3>${meal.strMeal}</h3>
            <button class="fav-btn">Fav</button>
        `;
        div.querySelector(".fav-btn").onclick = (e) => {
            e.stopPropagation(); 
            addToFavorites(meal);
        };
        div.onclick = () => loadMealDetails(meal.idMeal);
        mealsContainer.appendChild(div);
    });
}


// Load full details of a meal into modal
async function loadMealDetails(id) {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
    const data = await res.json();
    const meal = data.meals[0];
    modalDetails.innerHTML = `
        <h2>${meal.strMeal}</h2>
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
        <p><strong>Category:</strong> ${meal.strCategory}</p>
        <p><strong>Area:</strong> ${meal.strArea}</p>
        <p><strong>Instructions:</strong> ${meal.strInstructions}</p>
    `;
    mealModal.style.display = "block";
}

// Add a meal to local favorites
function addToFavorites(meal) {
    let favorites = JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
    if (!favorites.find(m => m.idMeal === meal.idMeal)) {
        favorites.push(meal);
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
        alert(`${meal.strMeal} added to favorites!`);
    } else {
        alert(`${meal.strMeal} is already in favorites.`);
    }
}

// Show favorite meals saved in localStorage
function showFavorites() {
    const favorites = JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
    if (favorites.length === 0) {
        mealsContainer.innerHTML = "<p>No favorite meals yet.</p>";
    } else {
        showMeals(favorites);
    }
}

viewFavoritesBtn.onclick = showFavorites;

// Close modal
closeModal.onclick = () => {
    mealModal.style.display = "none";
};

window.onclick = (e) => {
    if (e.target === mealModal) {
        mealModal.style.display = "none";
    }
};

// Load initial categories on page load
loadCategories();
