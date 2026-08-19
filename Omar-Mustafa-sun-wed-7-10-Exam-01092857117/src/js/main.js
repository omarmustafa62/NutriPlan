/**
 * NutriPlan - Main Entry Point
 * Main entry point for the application.
 */

// ======================================================
// 1. Loading Page
// ======================================================

let appLoadingOverlay = document.getElementById("app-loading-overlay");

appLoadingOverlay.classList.remove("loading");

setTimeout(function () {
    appLoadingOverlay.style.opacity = "0";
    setTimeout(function () {
        appLoadingOverlay.classList.add("loading");
    }, 500);
}, 500);

// ======================================================
// 2. Page Elements & Global Variables
// ======================================================

// Main Sections
let searchFiltersSection = document.getElementById("search-filters-section");
let mealCategoriesSection = document.getElementById("meal-categories-section");
let allRecipesSection = document.getElementById("all-recipes-section");
let mealDetails = document.getElementById("meal-details");
let productsSection = document.getElementById("products-section");
let foodlogSection = document.getElementById("foodlog-section");

// Meal Elements
let recipesGrid = document.getElementById("recipes-grid");
let recipesCount = document.getElementById("recipes-count");
let searchInput = document.getElementById("search-input");
let backToMealsBtn = document.getElementById("back-to-meals-btn");

// Area & Category Elements
let areaButtonsContainer = document.getElementById("area-buttons-container");
let categoriesGrid = document.getElementById("categories-grid");

// View Buttons
let gridViewBtn = document.getElementById("grid-view-btn");
let listViewBtn = document.getElementById("list-view-btn");

// Nutrition / Log Meal Elements
let logMealBtn = document.getElementById("log-meal-btn");
let logMealModal = document.getElementById("log-meal-modal");
let decreaseServingsBtn = document.getElementById("decrease-servings");
let increaseServingsBtn = document.getElementById("increase-servings");
let mealServingsInput = document.getElementById("meal-servings");
let cancelLogMealBtn = document.getElementById("cancel-log-meal");
let confirmLogMealBtn = document.getElementById("confirm-log-meal");

// Global Data
let mealsFromApi = [];
let currentMeals = [];
let currentFilterName = "";

let currentNutritionData = null;
let currentMeal = null;
let currentServings = 1;
let isNutritionCalculating = false;

// ======================================================
// 3. Initial Section State
// ======================================================

mealDetails.classList.add("hidden");
productsSection.classList.add("hidden");
foodlogSection.classList.add("hidden");
logMealModal.classList.add("hidden");

// ======================================================
// 4. Show Meals
// ======================================================

function showMeals(meals) {
    let box = "";

    if (currentFilterName) {
        recipesCount.textContent = `Showing ${meals.length} ${currentFilterName} recipes`;
    } else {
        recipesCount.textContent = `Showing ${meals.length} recipes`;
    }

    if (meals.length === 0) {
        box = `
            <div class="flex flex-col items-center justify-center py-12 text-center">
                <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <i class="fa-solid fa-magnifying-glass text-2xl text-gray-400"></i>
                </div>
                <p class="text-gray-500 text-lg">
                    No recipes found. Try a different search term.
                </p>
            </div>
        `;

        recipesGrid.innerHTML = box;
        return;
    }

    for (let i = 0; i < meals.length; i++) {
        let mealInfo = meals[i];

        box += `
            <div
                class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                data-meal-id="${mealInfo.id}">
                <div class="relative h-48 overflow-hidden">
                    <img
                        class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        src="${mealInfo.thumbnail}"
                        alt="${mealInfo.name}"
                        loading="lazy"
                    />
                    <div class="absolute bottom-3 left-3 flex gap-2">
                        <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">
                            ${mealInfo.category || ""}
                        </span>
                        ${mealInfo.area ? `
                            <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-lg">
                                <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                                ${mealInfo.area}
                            </span>
                        ` : ""}
                    </div>
                </div>
                <div class="p-4">
                    <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
                        ${mealInfo.name}
                    </h3>
                    <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                        ${mealInfo.instructions || ""}
                    </p>
                    <div class="flex items-center justify-between text-xs">
                        <span class="font-semibold text-gray-900">
                            <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                            ${mealInfo.category || ""}
                        </span>
                        <span class="font-semibold text-gray-500">
                            <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                            ${mealInfo.area || "international"}
                        </span>
                    </div>
                </div>
            </div>
        `;
    }

    recipesGrid.innerHTML = box;

    let recipeCards = document.querySelectorAll(".recipe-card");

    recipeCards.forEach(function (card) {
        card.addEventListener("click", function () {
            let mealId = card.dataset.mealId;
            showMealDetails(mealId);
        });
    });
}

// ======================================================
// 5. Get Initial Meals From API
// ======================================================

async function getAllMeals() {
    try {
        let res = await fetch("https://nutriplan-api.vercel.app/api/meals/search?q=chicken&page=1&limit=25");

        mealsFromApi = await res.json();

        currentMeals = mealsFromApi.results;
        currentFilterName = "";

        showMeals(currentMeals);
    } catch (error) {
        console.log(error);
    }
}

// ======================================================
// 6. Search Meals
// ======================================================

searchInput.addEventListener("input", function () {
    let searchValue = searchInput.value.toLowerCase().trim();

    let filteredMeals = currentMeals.filter(function (meal) {
        return meal.name.toLowerCase().includes(searchValue);
    });

    showMeals(filteredMeals);
});

// ======================================================
// 7. Area Filters
// ======================================================

areaButtonsContainer.innerHTML = `
    <button
        class="area-filter-btn px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all"
        data-area="all">
        All Cuisines
    </button>
`;

async function getAreas() {
    try {
        let res = await fetch(
            "https://nutriplan-api.vercel.app/api/meals/areas"
        );

        let data = await res.json();
        let areas = data.results;

        for (let i = 0; i < 10; i++) {
            areaButtonsContainer.innerHTML += `
                <button
                    class="area-filter-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all"
                    data-area="${areas[i].name}">
                    ${areas[i].name}
                </button>
            `;
        }

        let areaButtons = document.querySelectorAll(".area-filter-btn");

        areaButtons.forEach(function (button) {
            button.addEventListener("click", async function () {
                let selectedArea = button.dataset.area;

                if (selectedArea === "all") {
                    currentMeals = mealsFromApi.results;
                    currentFilterName = "";
                    searchInput.value = "";
                    showMeals(currentMeals);
                    return;
                }

                try {
                    areaButtons.forEach(function (btn) {
                        btn.classList.remove("bg-emerald-600", "text-white");
                        btn.classList.add("bg-gray-100", "text-gray-700");
                    });

                    button.classList.remove("bg-gray-100", "text-gray-700");
                    button.classList.add("bg-emerald-600", "text-white");

                    let res = await fetch(
                        `https://nutriplan-api.vercel.app/api/meals/filter?area=${selectedArea}&page=1&limit=25`
                    );

                    let areaMeals = await res.json();

                    if (Array.isArray(areaMeals)) {
                        currentMeals = areaMeals;
                    } else if (Array.isArray(areaMeals.results)) {
                        currentMeals = areaMeals.results;
                    } else {
                        currentMeals = [];
                    }

                    searchInput.value = "";
                    currentFilterName = selectedArea;

                    showMeals(currentMeals);
                } catch (error) {
                    console.log(error);
                }
            });
        });
    } catch (error) {
        console.log(error);
    }
}

// ======================================================
// 8. Meal Categories
// ======================================================

let categoryStyles = {
    Beef: {
        icon: "fa-drumstick-bite",
        bg: "from-red-50 to-rose-50",
        border: "border-red-200",
        hover: "hover:border-red-400",
        iconBg: "from-red-400 to-rose-500"
    },
    Chicken: {
        icon: "fa-drumstick-bite",
        bg: "from-orange-50 to-amber-50",
        border: "border-amber-200",
        hover: "hover:border-amber-400",
        iconBg: "from-orange-400 to-amber-500"
    },
    Dessert: {
        icon: "fa-cake-candles",
        bg: "from-pink-50 to-rose-50",
        border: "border-pink-200",
        hover: "hover:border-pink-400",
        iconBg: "from-pink-400 to-rose-500"
    },
    Lamb: {
        icon: "fa-drumstick-bite",
        bg: "from-orange-50 to-yellow-50",
        border: "border-orange-200",
        hover: "hover:border-orange-400",
        iconBg: "from-orange-400 to-yellow-500"
    },
    Miscellaneous: {
        icon: "fa-bowl-rice",
        bg: "from-slate-50 to-gray-50",
        border: "border-slate-200",
        hover: "hover:border-slate-400",
        iconBg: "from-slate-400 to-gray-500"
    },
    Pasta: {
        icon: "fa-bowl-food",
        bg: "from-yellow-50 to-amber-50",
        border: "border-yellow-200",
        hover: "hover:border-yellow-400",
        iconBg: "from-yellow-400 to-amber-500"
    },
    Pork: {
        icon: "fa-bacon",
        bg: "from-red-50 to-rose-50",
        border: "border-red-200",
        hover: "hover:border-red-400",
        iconBg: "from-red-400 to-rose-500"
    },
    Seafood: {
        icon: "fa-fish",
        bg: "from-cyan-50 to-teal-50",
        border: "border-cyan-200",
        hover: "hover:border-cyan-400",
        iconBg: "from-cyan-400 to-teal-500"
    },
    Side: {
        icon: "fa-plate-wheat",
        bg: "from-emerald-50 to-green-50",
        border: "border-emerald-200",
        hover: "hover:border-emerald-400",
        iconBg: "from-emerald-400 to-green-500"
    },
    Starter: {
        icon: "fa-utensils",
        bg: "from-cyan-50 to-teal-50",
        border: "border-cyan-200",
        hover: "hover:border-cyan-400",
        iconBg: "from-cyan-400 to-teal-500"
    },
    Vegan: {
        icon: "fa-leaf",
        bg: "from-green-50 to-emerald-50",
        border: "border-green-200",
        hover: "hover:border-emerald-400",
        iconBg: "from-green-400 to-emerald-500"
    },
    Vegetarian: {
        icon: "fa-seedling",
        bg: "from-lime-50 to-green-50",
        border: "border-lime-200",
        hover: "hover:border-lime-400",
        iconBg: "from-lime-400 to-green-500"
    }
};

async function getCategories() {
    try {
        let res = await fetch(
            "https://nutriplan-api.vercel.app/api/meals/categories"
        );

        let data = await res.json();
        let categories = data.results;

        categoriesGrid.innerHTML = "";

        for (let i = 0; i < 12; i++) {
            let category = categories[i];
            let style = categoryStyles[category.name];

            categoriesGrid.innerHTML += `
                <div
                    class="category-card bg-gradient-to-br ${style.bg} rounded-xl p-3 border ${style.border} ${style.hover} hover:shadow-md cursor-pointer transition-all group"
                    data-category="${category.name}">
                    <div class="flex items-center gap-2.5">
                        <div
                            class="text-white w-9 h-9 bg-gradient-to-br ${style.iconBg} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                            <i class="fa-solid ${style.icon}"></i>
                        </div>
                        <div>
                            <h3 class="text-sm font-bold text-gray-900">
                                ${category.name}
                            </h3>
                        </div>
                    </div>
                </div>
            `;
        }

        let categoryCards = document.querySelectorAll(".category-card");

        categoryCards.forEach(function (card) {
            card.addEventListener("click", async function () {
                let selectedCategory = card.dataset.category;

                try {
                    categoryCards.forEach(function (item) {
                        item.classList.remove("ring-emerald-500");
                    });

                    card.classList.add("ring-emerald-500");

                    let res = await fetch(
                        `https://nutriplan-api.vercel.app/api/meals/filter?category=${encodeURIComponent(selectedCategory)}&page=1&limit=20`
                    );

                    let categoryMeals = await res.json();

                    if (Array.isArray(categoryMeals)) {
                        currentMeals = categoryMeals;
                    } else if (Array.isArray(categoryMeals.results)) {
                        currentMeals = categoryMeals.results;
                    } else {
                        currentMeals = [];
                    }

                    searchInput.value = "";
                    currentFilterName = selectedCategory;

                    showMeals(currentMeals);
                } catch (error) {
                    console.log(error);
                }
            });
        });
    } catch (error) {
        console.log(error);
    }
}

// ======================================================
// 9. Grid / List View
// ======================================================

listViewBtn.addEventListener("click", function () {
    let recipeCard = document.querySelectorAll(".recipe-card");
    let recipeCardFirstChild = document.querySelectorAll(".recipe-card div:first-child");
    let recipeCardFirstChildAbsolute = document.querySelectorAll(".recipe-card div:first-child .absolute");

    recipesGrid.classList.replace("grid-cols-4", "grid-cols-2");
    recipesGrid.classList.replace("gap-5", "gap-4");

    gridViewBtn.classList.remove("bg-white", "rounded-md", "shadow-sm");
    listViewBtn.classList.add("bg-white", "rounded-md", "shadow-sm");

    recipeCard.forEach(function (card) {
        card.classList.add("flex", "flex-row", "h-40");
    });

    recipeCardFirstChild.forEach(function (element) {
        element.classList.remove("h-48");
        element.classList.add("w-2/5", "h-full", "shrink-0");
    });

    recipeCardFirstChildAbsolute.forEach(function (imageHidden) {
        imageHidden.classList.add("hidden");
    });
});

gridViewBtn.addEventListener("click", function () {
    let recipeCard = document.querySelectorAll(".recipe-card");
    let recipeCardFirstChild = document.querySelectorAll(".recipe-card div:first-child");
    let recipeCardFirstChildAbsolute = document.querySelectorAll(".recipe-card div:first-child .absolute");

    recipesGrid.classList.replace("grid-cols-2", "grid-cols-4");
    recipesGrid.classList.replace("gap-4", "gap-5");

    gridViewBtn.classList.add("bg-white", "rounded-md", "shadow-sm");
    listViewBtn.classList.remove("bg-white", "rounded-md", "shadow-sm");

    recipeCard.forEach(function (card) {
        card.classList.remove("flex", "flex-row", "h-40");
    });

    recipeCardFirstChild.forEach(function (element) {
        element.classList.add("h-48");
        element.classList.remove("w-2/5", "h-full", "shrink-0");
    });

    recipeCardFirstChildAbsolute.forEach(function (imageHidden) {
        imageHidden.classList.remove("hidden");
    });
});

// ======================================================
// 10. Meal Details
// ======================================================

async function showMealDetails(mealId) {
    try {
        let res = await fetch(
            `https://nutriplan-api.vercel.app/api/meals/${mealId}`
        );

        let data = await res.json();
        let meal = data.result;
        if (window.location.hash !== "#details") {
            window.history.pushState({}, "", "#details");
        }

        searchFiltersSection.classList.add("hidden");
        mealCategoriesSection.classList.add("hidden");
        allRecipesSection.classList.add("hidden");
        mealDetails.classList.remove("hidden");

        // Hero
        document.getElementById("meal-detail-image").src = meal.thumbnail;
        document.getElementById("meal-detail-image").alt = meal.name;
        document.getElementById("meal-detail-name").textContent = meal.name;

        // Tags
        let tagsContainer = document.getElementById("meal-detail-tags");

        tagsContainer.innerHTML = "";

        tagsContainer.innerHTML += `
            <span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">
                ${meal.category}
            </span>
        `;

        tagsContainer.innerHTML += `
            <span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">
                ${meal.area}
            </span>
        `;

        if (meal.tags) {
            for (let i = 0; i < meal.tags.length; i++) {
                tagsContainer.innerHTML += `
                    <span class="px-3 py-1 bg-purple-500 text-white text-sm font-semibold rounded-full">
                        ${meal.tags[i]}
                    </span>
                `;
            }
        }

        // Ingredients
        let ingredientsContainer = document.getElementById("ingredients-container");
        let ingredientsCount = document.getElementById("ingredients-count");

        ingredientsContainer.innerHTML = "";
        ingredientsCount.textContent = `${meal.ingredients.length} items`;

        for (let i = 0; i < meal.ingredients.length; i++) {
            let ingredient = meal.ingredients[i];

            ingredientsContainer.innerHTML += `
                <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
                    <input
                        type="checkbox"
                        class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300"
                    />
                    <span class="text-gray-700">
                        <span class="font-medium text-gray-900">
                            ${ingredient.measure}
                        </span>
                        ${ingredient.ingredient}
                    </span>
                </div>
            `;
        }

        // Instructions
        let instructionsContainer = document.getElementById("instructions-container");

        instructionsContainer.innerHTML = "";

        for (let i = 0; i < meal.instructions.length; i++) {
            instructionsContainer.innerHTML += `
                <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
                    <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
                        ${i + 1}
                    </div>
                    <p class="text-gray-700 leading-relaxed pt-2">
                        ${meal.instructions[i]}
                    </p>
                </div>
            `;
        }

        // YouTube Video
        let video = document.getElementById("meal-video");

        if (meal.youtube) {
            let videoId = new URL(meal.youtube).searchParams.get("v");
            video.src = `https://www.youtube.com/embed/${videoId}`;
            video.parentElement.parentElement.classList.remove("hidden");
        } else {
            video.src = "";
            video.parentElement.parentElement.classList.add("hidden");
        }

        // Prepare Nutrition
        logMealBtn.dataset.mealId = meal.id;
        currentMeal = meal;
        removeNutritionExtras();
        showRecipeSourceCard(meal);
        currentNutritionData = null;
        currentServings = 1;
        mealServingsInput.value = 1;

        document.getElementById("meals-header").classList.add("hidden");
        document.getElementById("details-header").classList.remove("hidden");

        await selfMealNutrition(meal);

    } catch (error) {
        console.log(error);
    }
}

// ======================================================
// 11. Back To Meals
// ======================================================

backToMealsBtn.addEventListener("click", function () {
    window.history.back();
});

// ======================================================
// 12. Nutrition API
// ======================================================

function getNutritionCard() {
    let caloriesElement = document.getElementById("nutrition-calories");
    return caloriesElement.closest(".bg-white");
}

function showRecipeSourceCard(meal) {
    let nutritionCard = getNutritionCard();
    let sourceUrl = meal.source || meal.sourceUrl;
    let sourceCard = document.getElementById("recipe-source-card");
    if (!nutritionCard || !sourceUrl) {
        if (sourceCard) {
            sourceCard.remove();
        }
        return;
    }
    if (!sourceCard) {
        sourceCard = document.createElement("div");
        sourceCard.id = "recipe-source-card";
        sourceCard.className = "bg-white rounded-2xl p-5 shadow-sm mt-4";
        nutritionCard.insertAdjacentElement("afterend", sourceCard);
    }
    sourceCard.innerHTML = `
        <p class="font-semibold text-sm text-gray-800 mb-3">
            Recipe Source
        </p>
        <a
            href="${sourceUrl}"
            target="_blank"
            class="text-emerald-600 hover:text-emerald-700 text-sm"
        >
            <i class="fa-solid fa-arrow-up-right-from-square mr-2"></i>
            View Original Recipe
        </a>
    `;
}

function showNutritionLoadingOverlay() {
    let nutritionCard = getNutritionCard();
    if (!nutritionCard) {
        return;
    }
    nutritionCard.style.removeProperty("position");
    let oldOverlay = document.getElementById("nutrition-loading-overlay");
    if (oldOverlay) {
        oldOverlay.remove();
    }
    let loadingOverlay = document.createElement("div");
    loadingOverlay.id = "nutrition-loading-overlay";
    loadingOverlay.style.position = "absolute";
    loadingOverlay.style.top = "64px";
    loadingOverlay.style.right = "0";
    loadingOverlay.style.bottom = "0";
    loadingOverlay.style.left = "0";
    loadingOverlay.style.backgroundColor = "white";
    loadingOverlay.style.zIndex = "5";
    loadingOverlay.style.display = "flex";
    loadingOverlay.style.flexDirection = "column";
    loadingOverlay.style.alignItems = "center";
    loadingOverlay.style.justifyContent = "center";
    loadingOverlay.style.borderRadius = "16px";
    loadingOverlay.innerHTML = `
        <div style="
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: #d1fae5;
            color: #10b981;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 14px;
        ">
            <i class="fa-solid fa-calculator"></i>
        </div>
        <p style="font-weight: 600; color: #4b5563;">
            Calculating Nutrition
        </p>
        <p style="font-size: 13px; color: #9ca3af; margin-top: 5px;">
            Analyzing ingredients...
        </p>
<div style="display:flex; gap:5px; margin-top:14px;">
    <span class="loading-dot" style="width:6px; height:6px; background:#10b981; border-radius:50%;"></span>
    <span class="loading-dot" style="width:6px; height:6px; background:#10b981; border-radius:50%;"></span>
    <span class="loading-dot" style="width:6px; height:6px; background:#10b981; border-radius:50%;"></span>
</div>
    `;
    nutritionCard.appendChild(loadingOverlay);
    let dots = loadingOverlay.querySelectorAll(".loading-dot");

    dots.forEach(function (dot, index) {
        dot.animate(
            [
                { transform: "translateY(0)", opacity: "0.4" },
                { transform: "translateY(-7px)", opacity: "1" },
                { transform: "translateY(0)", opacity: "0.4" }
            ],
            {
                duration: 700,
                delay: index * 150,
                iterations: Infinity
            }
        );
    });
}

function hideNutritionLoadingOverlay() {
    let loadingOverlay = document.getElementById("nutrition-loading-overlay");
    if (loadingOverlay) {
        loadingOverlay.remove();
    }
}

function removeNutritionExtras() {
    let nutritionCard = getNutritionCard();
    if (!nutritionCard) {
        return;
    }
    let allElements = nutritionCard.querySelectorAll("*");
    let vitaminsTitle = null;
    allElements.forEach(function (element) {
        if (
            element.children.length === 0 &&
            element.textContent.includes("Vitamins & Minerals")
        ) {
            vitaminsTitle = element;
        }
    });
    if (vitaminsTitle) {
        let vitaminsSection =
            vitaminsTitle.closest(".border-t") ||
            vitaminsTitle.parentElement;
        vitaminsSection.remove();
    }
}

function setNutritionLoading() {
    isNutritionCalculating = true;
    logMealBtn.classList.remove(
        "bg-blue-600",
        "hover:bg-blue-700",
        "transition-all"
    );

    logMealBtn.classList.add(
        "bg-gray-400",
        "cursor-not-allowed",
        "pointer-events-none"
    );

    logMealBtn.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        <span>Calculating</span>
    `;
    showNutritionLoadingOverlay();
}

function resetNutritionButton() {
    isNutritionCalculating = false;
    logMealBtn.classList.remove(
        "bg-gray-400",
        "cursor-not-allowed",
        "pointer-events-none"
    );

    logMealBtn.classList.add(
        "bg-blue-600",
        "hover:bg-blue-700",
        "transition-all"
    );

    logMealBtn.innerHTML = `
        <i class="fa-solid fa-clipboard-list"></i>
        <span>Log This Meal</span>
    `;
}

async function selfMealNutrition(meal) {
    if (isNutritionCalculating) {
        return;
    }

    setNutritionLoading();

    try {
        let ingredients = [];
        for (let i = 0; i < meal.ingredients.length; i++) {
            ingredients.push(
                `${meal.ingredients[i].measure} ${meal.ingredients[i].ingredient}`
            );
        }

        let res = await fetch(
            "https://nutriplan-api.vercel.app/api/nutrition/analyze",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-api-key": "1KOYi8UbNk553Ka2NKBCaRErmzupddSbUto8snUv"
                },
                body: JSON.stringify({
                    recipeName: meal.name,
                    ingredients: ingredients
                })
            }
        );

        let result = await res.json();

        if (result.success) {
            currentNutritionData = result.data;
            updateNutritionUI(result.data);
        }

    } catch (error) {
        console.log(error);
    } finally {
        resetNutritionButton();
    }
}

// ======================================================
// 13. Update Nutrition UI
// ======================================================

function updateNutritionUI(nutritionData) {
    let perServing = nutritionData.perServing;
    let totals = nutritionData.totals;
    document.getElementById("nutrition-calories").textContent =
        `${perServing.calories}`;
    document.getElementById("nutrition-total-calories").textContent =
        `Total: ${totals.calories} cal`;
    document.getElementById("nutrition-protein").textContent =
        `${perServing.protein}g`;
    document.getElementById("nutrition-carbs").textContent =
        `${perServing.carbs}g`;
    document.getElementById("nutrition-fat").textContent =
        `${perServing.fat}g`;
    document.getElementById("nutrition-fiber").textContent =
        `${perServing.fiber}g`;
    document.getElementById("nutrition-sugar").textContent =
        `${perServing.sugar}g`;
    document.getElementById("nutrition-protein-bar").style.width =
        `${Math.min(perServing.protein / 50 * 100, 100)}%`;
    document.getElementById("nutrition-carbs-bar").style.width =
        `${Math.min(perServing.carbs / 250 * 100, 100)}%`;
    document.getElementById("nutrition-fat-bar").style.width =
        `${Math.min(perServing.fat / 65 * 100, 100)}%`;
    document.getElementById("nutrition-fiber-bar").style.width =
        `${Math.min(perServing.fiber / 28 * 100, 100)}%`;
    document.getElementById("nutrition-sugar-bar").style.width =
        `${Math.min(perServing.sugar / 50 * 100, 100)}%`;
    document.getElementById("hero-calories").textContent =
        `${perServing.calories} cal/serving`;
    document.getElementById("hero-servings").textContent =
        `${nutritionData.servings} servings`;
    document.getElementById("nutrition-cholesterol").textContent =
        `${perServing.cholesterol || 0}mg`;
    document.getElementById("nutrition-sodium").textContent =
        `${perServing.sodium || 0}mg`;
    hideNutritionLoadingOverlay();
}

// ======================================================
// 14. Log Meal Modal
// ======================================================

function updateLogMealModal() {
    if (!currentNutritionData) {
        return;
    }

    let perServing = currentNutritionData.perServing;

    let totalCalories = perServing.calories * currentServings;
    let totalProtein = perServing.protein * currentServings;
    let totalCarbs = perServing.carbs * currentServings;
    let totalFat = perServing.fat * currentServings;

    document.getElementById("modal-calories").textContent =
        `${Math.round(totalCalories)}`;

    document.getElementById("modal-protein").textContent =
        `${Math.round(totalProtein)}g`;

    document.getElementById("modal-carbs").textContent =
        `${Math.round(totalCarbs)}g`;

    document.getElementById("modal-fat").textContent =
        `${Math.round(totalFat)}g`;
}

function openLogMealModal() {
    if (isNutritionCalculating || !currentNutritionData || !currentMeal) {
        return;
    }

    currentServings = 1;
    mealServingsInput.value = currentServings;

    document.querySelector("#log-meal-modal img").src =
        currentMeal.thumbnail;

    document.querySelector("#log-meal-modal img").alt =
        currentMeal.name;

    document.querySelector("#log-meal-modal h3").textContent =
        "Log This Meal";

    document.querySelector("#log-meal-modal h3 + p").textContent =
        currentMeal.name;

    updateLogMealModal();

    logMealModal.classList.remove("hidden");
}

function closeLogMealModal() {
    logMealModal.classList.add("hidden");
}

logMealBtn.addEventListener("click", function () {
    openLogMealModal();
});

decreaseServingsBtn.addEventListener("click", function () {
    let newServings = currentServings - 0.5;

    if (newServings >= 0.5) {
        currentServings = newServings;
        mealServingsInput.value = currentServings;
        updateLogMealModal();
    }
});

increaseServingsBtn.addEventListener("click", function () {
    let newServings = currentServings + 0.5;

    if (newServings <= 10) {
        currentServings = newServings;
        mealServingsInput.value = currentServings;
        updateLogMealModal();
    }
});

mealServingsInput.addEventListener("input", function () {
    let value = Number(mealServingsInput.value);

    if (value < 0.5) {
        value = 0.5;
    }

    if (value > 10) {
        value = 10;
    }

    if (value % 0.5 !== 0) {
        value = Math.round(value * 2) / 2;
    }

    currentServings = value;
    mealServingsInput.value = value;

    updateLogMealModal();
});

cancelLogMealBtn.addEventListener("click", function () {
    closeLogMealModal();
});

confirmLogMealBtn.addEventListener("click", function () {
    if (!currentMeal || !currentNutritionData) {
        return;
    }

    let totalCalories = Math.round(
        currentNutritionData.perServing.calories * currentServings
    );

    let servingText =
        currentServings === 1 ? "serving" : "servings";

    saveLoggedMeal()
    closeLogMealModal();
    Swal.fire({
        icon: "success",
        title: "Meal Logged!",
        html: `
            ${currentMeal.name} (${currentServings} ${servingText})
            has been added to your daily log.
            <br><br>
            <strong style="color: #00a878;">
                +${totalCalories} calories
            </strong>
        `,
        showConfirmButton: false,
        timer: 2000
    });
});

// ======================================================
// 15. Navigation Between Sections + URL
// ======================================================

let navLinks = document.querySelectorAll(".nav-link");

let sectionRoutes = {
    meals: "#home",
    scanner: "#products",
    foodlog: "#foodlog"
};

function setActiveNavLink(selectedSection) {
    navLinks.forEach(function (item) {
        item.classList.remove("bg-emerald-50", "text-emerald-700");
        item.classList.add("text-gray-600");

        let span = item.querySelector("span");

        span.classList.remove("font-semibold");
        span.classList.add("font-medium");
    });

    let activeLink = document.querySelector(
        `.nav-link[data-section="${selectedSection}"]`
    );

    if (!activeLink) return;

    activeLink.classList.remove("text-gray-600");
    activeLink.classList.add("bg-emerald-50", "text-emerald-700");

    let activeSpan = activeLink.querySelector("span");

    activeSpan.classList.remove("font-medium");
    activeSpan.classList.add("font-semibold");
}

function showSection(selectedSection) {
    searchFiltersSection.classList.add("hidden");
    mealCategoriesSection.classList.add("hidden");
    allRecipesSection.classList.add("hidden");
    mealDetails.classList.add("hidden");
    productsSection.classList.add("hidden");
    foodlogSection.classList.add("hidden");

    if (selectedSection === "meals") {
        searchFiltersSection.classList.remove("hidden");
        mealCategoriesSection.classList.remove("hidden");
        allRecipesSection.classList.remove("hidden");
    }

    if (selectedSection === "scanner") {
        productsSection.classList.remove("hidden");
    }

    if (selectedSection === "foodlog") {
        foodlogSection.classList.remove("hidden");
        displayFoodLog();
    }

    setActiveNavLink(selectedSection);
}

function changeUrlForSection(selectedSection) {
    let route = sectionRoutes[selectedSection];

    if (route) {
        window.history.pushState({}, "", route);
    }
}

navLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
        event.preventDefault();

        let selectedSection = link.dataset.section;

        showSection(selectedSection);
        changeUrlForSection(selectedSection);
    });
});

function openSectionFromUrl() {
    let hash = window.location.hash.toLowerCase();
    if (hash === "#details") {
        mealDetails.classList.remove("hidden");
        searchFiltersSection.classList.add("hidden");
        mealCategoriesSection.classList.add("hidden");
        allRecipesSection.classList.add("hidden");
        productsSection.classList.add("hidden");
        foodlogSection.classList.add("hidden");
        document.getElementById("meals-header").classList.add("hidden");
        document.getElementById("details-header").classList.remove("hidden");
        return;
    }
    if (hash === "#products") {
        showSection("scanner");
        return;
    }
    if (hash === "#foodlog") {
        showSection("foodlog");
        return;
    }
    showSection("meals");
}
window.addEventListener("hashchange", function () {
    openSectionFromUrl();
});

// ======================================================
// 16. Start Application
// ======================================================

getAllMeals();
getAreas();
getCategories();

// ======================================================
// 17. Food Log Data + Settings
// ======================================================
let dailyGoals = {
    calories: 2000,
    protein: 50,
    carbs: 250,
    fat: 65
};

function getLoggedMeals() {
    return JSON.parse(localStorage.getItem("loggedMeals")) || [];
}

function roundOneDecimal(number) {
    return Math.round(number * 10) / 10;
}

function formatFoodLogTime(dateString) {
    return new Date(dateString).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function formatFoodLogDate(date) {
    return date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric"
    });
}

function isSameDay(firstDate, secondDate) {
    return (
        firstDate.getFullYear() === secondDate.getFullYear() &&
        firstDate.getMonth() === secondDate.getMonth() &&
        firstDate.getDate() === secondDate.getDate()
    );
}

function getPercent(value, goal) {
    return Math.round((value / goal) * 100);
}

function getProgressWidth(value, goal) {
    return Math.min((value / goal) * 100, 100);
}

// ======================================================
// 18. Save Meal In LocalStorage
// ======================================================
function saveLoggedMeal() {
    let loggedMeals = getLoggedMeals();

    let totalCalories = Math.round(
        currentNutritionData.perServing.calories * currentServings
    );

    let mealToSave = {
        id: currentMeal.id,
        name: currentMeal.name,
        thumbnail: currentMeal.thumbnail,
        servings: currentServings,
        calories: currentNutritionData.perServing.calories,
        totalCalories: totalCalories,
        protein: roundOneDecimal(
            currentNutritionData.perServing.protein * currentServings
        ),
        carbs: roundOneDecimal(
            currentNutritionData.perServing.carbs * currentServings
        ),
        fat: roundOneDecimal(
            currentNutritionData.perServing.fat * currentServings
        ),
        category: currentMeal.category,
        area: currentMeal.area,
        type: "Recipe",
        loggedAt: new Date().toISOString()
    };

    loggedMeals.push(mealToSave);
    localStorage.setItem("loggedMeals", JSON.stringify(loggedMeals));

    displayFoodLog();
}

// ======================================================
// 19. Calculate Today's Nutrition
// ======================================================
function getTodayTotals() {
    let loggedMeals = getLoggedMeals();
    let today = new Date();

    let totals = {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
    };

    loggedMeals.forEach(function (meal) {
        let mealDate = new Date(meal.loggedAt);

        if (isSameDay(mealDate, today)) {
            totals.calories += Number(meal.totalCalories) || 0;
            totals.protein += Number(meal.protein) || 0;
            totals.carbs += Number(meal.carbs) || 0;
            totals.fat += Number(meal.fat) || 0;
        }
    });

    totals.calories = Math.round(totals.calories);
    totals.protein = roundOneDecimal(totals.protein);
    totals.carbs = roundOneDecimal(totals.carbs);
    totals.fat = roundOneDecimal(totals.fat);

    return totals;
}

function createNutritionBox(title, value, goal, unit, colorClass) {
    let percent = getPercent(value, goal);
    let progressWidth = getProgressWidth(value, goal);

    return `
        <div class="bg-gray-50 rounded-xl p-3">
            <div class="flex items-center justify-between mb-2">
                <span class="text-sm font-medium text-gray-700">${title}</span>
                <span class="text-xs ${percent >= 100 ? "text-red-500" : "text-gray-400"}">
                    ${percent}%
                </span>
            </div>

            <div class="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div class="${colorClass} h-full rounded-full"
                    style="width: ${progressWidth}%"></div>
            </div>

            <div class="flex items-center justify-between mt-2">
                <span class="text-xs font-bold ${percent >= 100 ? "text-red-600" : "text-gray-800"}">
                    ${value}${unit}
                </span>
                <span class="text-xs text-gray-400">/ ${goal}${unit}</span>
            </div>
        </div>
    `;
}

function updateTodaysNutrition() {
    let totals = getTodayTotals();
    let progressContainer = document.querySelector(
        "#foodlog-today-section .grid"
    );

    if (!progressContainer) return;

    progressContainer.innerHTML = `
        ${createNutritionBox(
        "Calories",
        totals.calories,
        dailyGoals.calories,
        " kcal",
        totals.calories >= dailyGoals.calories ? "bg-red-500" : "bg-emerald-500"
    )}

        ${createNutritionBox(
        "Protein",
        totals.protein,
        dailyGoals.protein,
        " g",
        totals.protein >= dailyGoals.protein ? "bg-red-500" : "bg-blue-500"
    )}

        ${createNutritionBox(
        "Carbs",
        totals.carbs,
        dailyGoals.carbs,
        " g",
        totals.carbs >= dailyGoals.carbs ? "bg-red-500" : "bg-amber-500"
    )}

        ${createNutritionBox(
        "Fat",
        totals.fat,
        dailyGoals.fat,
        " g",
        totals.fat >= dailyGoals.fat ? "bg-red-500" : "bg-purple-500"
    )}
    `;
}
// ======================================================
// 20. Show Logged Meals
// ======================================================
function displayFoodLog() {
    let loggedMeals = getLoggedMeals();
    let today = new Date();

    let todayMeals = loggedMeals.filter(function (meal) {
        return isSameDay(new Date(meal.loggedAt), today);
    });

    let loggedItemsList = document.getElementById("logged-items-list");
    let loggedItemsTitle = loggedItemsList.previousElementSibling.querySelector("h4");
    let clearFoodLogButton = document.getElementById("clear-foodlog");
    let foodLogDate = document.getElementById("foodlog-date");

    foodLogDate.textContent = formatFoodLogDate(today);
    loggedItemsTitle.textContent = `Logged Items (${todayMeals.length})`;
    loggedItemsList.innerHTML = "";

    if (todayMeals.length === 0) {
        clearFoodLogButton.style.display = "none";
        loggedItemsList.innerHTML = `
        <div class="min-h-52 flex flex-col items-center justify-center text-center py-8">
            <div class="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <i class="fa-solid fa-utensils text-xl text-gray-300"></i>
            </div>
            <p class="font-medium text-sm text-gray-700">
                No food logged today
            </p>
            <p class="text-xs text-gray-400 mt-2">
                Start tracking your nutrition by logging meals or scanning products
            </p>
            <div class="flex items-center gap-2 mt-4">
                <button
                    class="foodlog-browse-recipes bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
                >
                    <i class="fa-solid fa-plus mr-1"></i>
                    Browse Recipes
                </button>
                <button
                    class="foodlog-scan-product bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
                >
                    <i class="fa-solid fa-barcode mr-1"></i>
                    Scan Product
                </button>
            </div>
        </div>
    `;
    } else {
        clearFoodLogButton.style.display = "block";
        todayMeals.forEach(function (meal) {
            let originalIndex = loggedMeals.indexOf(meal);
            loggedItemsList.innerHTML += `
                <div class="bg-gray-50 rounded-xl px-3 py-3 flex items-center gap-3">
                    <img
                        src="${meal.thumbnail}"
                        alt="${meal.name}"
                        class="w-12 h-12 rounded-xl object-cover shrink-0"
                    >

                    <div class="min-w-0 flex-1">
                        <h5 class="font-semibold text-sm text-gray-900 truncate">
                            ${meal.name}
                        </h5>

                        <p class="text-xs text-gray-500">
                            ${meal.servings} serving${meal.servings > 1 ? "s" : ""}
                            <span class="mx-1">&bull;</span>
                            <span class="text-emerald-600">
                                ${meal.type || "Recipe"}
                            </span>
                        </p>

                        <p class="text-xs text-gray-400 mt-1">
                            ${formatFoodLogTime(meal.loggedAt)}
                        </p>
                    </div>

                    <div class="flex items-center gap-3 shrink-0">
                        <div class="text-right">
                            <p class="font-bold text-emerald-600">
                                ${meal.totalCalories}
                            </p>
                            <p class="text-[10px] text-gray-500">kcal</p>
                        </div>

                        <div class="flex items-center gap-2">
                            <span class="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded">
                                ${meal.protein}g P
                            </span>

                            <span class="text-xs px-2 py-1 bg-amber-50 text-amber-600 rounded">
                                ${meal.carbs}g C
                            </span>

                            <span class="text-xs px-2 py-1 bg-purple-50 text-purple-600 rounded">
                                ${meal.fat}g F
                            </span>
                        </div>

                        <button
                            class="delete-logged-meal text-gray-400 hover:text-red-500 transition-colors"
                            data-index="${originalIndex}"
                            title="Delete meal"
                        >
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });
    }

    updateTodaysNutrition();
    updateWeeklyOverview();
    updateFoodLogStats();
}

// ======================================================
// 21. Delete And Clear Food Log
// ======================================================
function deleteLoggedMeal(index) {
    let loggedMeals = getLoggedMeals();

    loggedMeals.splice(index, 1);

    localStorage.setItem("loggedMeals", JSON.stringify(loggedMeals));

    displayFoodLog();
}

function clearFoodLog() {
    let loggedMeals = getLoggedMeals();

    if (loggedMeals.length === 0) {
        return;
    }

    Swal.fire({
        icon: "warning",
        title: "Clear Today's Log?",
        text: "This will remove all logged food items for today.",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        cancelButtonColor: "#6b7280",
        confirmButtonText: "Yes, clear it!",
        cancelButtonText: "Cancel",
        reverseButtons: false
    }).then(function (result) {
        if (result.isConfirmed) {
            localStorage.removeItem("loggedMeals");

            displayFoodLog();

            Swal.fire({
                icon: "success",
                title: "Cleared!",
                text: "Your food log has been cleared.",
                showConfirmButton: false,
                timer: 1700
            });

            showFoodLogToast("Today's log cleared");
        }
    });
}

function showFoodLogToast(message) {
    let oldToast = document.getElementById("foodlog-toast");

    if (oldToast) {
        oldToast.remove();
    }

    let toast = document.createElement("div");

    toast.id = "foodlog-toast";
    toast.textContent = message;

    toast.style.position = "fixed";
    toast.style.right = "24px";
    toast.style.bottom = "24px";
    toast.style.zIndex = "9999";
    toast.style.backgroundColor = "#2563eb";
    toast.style.color = "white";
    toast.style.padding = "16px 24px";
    toast.style.borderRadius = "10px";
    toast.style.fontWeight = "600";
    toast.style.boxShadow = "0 10px 25px rgba(0, 0, 0, 0.18)";
    toast.style.transform = "translateY(130px)";
    toast.style.opacity = "0";
    toast.style.transition = "transform 0.35s ease, opacity 0.35s ease";

    document.body.appendChild(toast);

    setTimeout(function () {
        toast.style.transform = "translateY(0)";
        toast.style.opacity = "1";
    }, 50);

    setTimeout(function () {
        toast.style.transform = "translateY(130px)";
        toast.style.opacity = "0";
    }, 2500);

    setTimeout(function () {
        toast.remove();
    }, 2900);
}

// ======================================================
// 22. Weekly Overview
// ======================================================
function getLastSevenDays() {
    let days = [];
    let today = new Date();

    for (let index = 6; index >= 0; index--) {
        let day = new Date();

        day.setDate(today.getDate() - index);
        day.setHours(0, 0, 0, 0);

        days.push(day);
    }

    return days;
}

function getMealsForDay(day) {
    let loggedMeals = getLoggedMeals();

    return loggedMeals.filter(function (meal) {
        return isSameDay(new Date(meal.loggedAt), day);
    });
}

function getCaloriesForDay(day) {
    let dayMeals = getMealsForDay(day);

    return dayMeals.reduce(function (total, meal) {
        return total + (Number(meal.totalCalories) || 0);
    }, 0);
}

function updateWeeklyOverview() {
    let weeklyChart = document.getElementById("weekly-chart");
    let today = new Date();
    let days = getLastSevenDays();

    weeklyChart.className = "grid grid-cols-7 gap-3";
    weeklyChart.innerHTML = "";

    days.forEach(function (day) {
        let dayMeals = getMealsForDay(day);
        let dayCalories = getCaloriesForDay(day);
        let isToday = isSameDay(day, today);

        weeklyChart.innerHTML += `
            <div class="text-center py-3 px-2 rounded-xl ${isToday ? "bg-indigo-100" : ""
            }">
                <p class="text-xs text-gray-500">
                    ${day.toLocaleDateString("en-US", { weekday: "short" })}
                </p>

                <p class="text-sm font-medium text-gray-700">
                    ${day.getDate()}
                </p>

                <p class="text-lg font-bold mt-2 ${dayCalories > 0 ? "text-emerald-600" : "text-gray-300"
            }">
                    ${dayCalories}
                </p>

                <p class="text-xs text-gray-400">kcal</p>

                <p class="text-xs text-gray-400 mt-1">
                    ${dayMeals.length} item${dayMeals.length !== 1 ? "s" : ""}
                </p>
            </div>
        `;
    });
}

// ======================================================
// 23. Bottom Food Log Statistics
// ======================================================
function updateFoodLogStats() {
    let statsContainer = document.getElementById("foodlog-stats");

    if (!statsContainer) {
        statsContainer = document.querySelector(
            "#foodlog-section .quick-log-btn"
        ).parentElement;

        statsContainer.id = "foodlog-stats";
    }

    let days = getLastSevenDays();
    let weeklyCalories = 0;
    let weeklyItems = 0;
    let daysOnGoal = 0;

    days.forEach(function (day) {
        let dayMeals = getMealsForDay(day);
        let dayCalories = getCaloriesForDay(day);

        weeklyCalories += dayCalories;
        weeklyItems += dayMeals.length;

        if (
            dayCalories >= dailyGoals.calories * 0.9 &&
            dayCalories <= dailyGoals.calories * 1.1
        ) {
            daysOnGoal++;
        }
    });

    let weeklyAverage = Math.round(weeklyCalories / 7);

    statsContainer.innerHTML = `
        <div class="bg-white rounded-xl p-4 border border-gray-200 flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                <i class="fa-solid fa-chart-line text-emerald-600 text-xl"></i>
            </div>

            <div>
                <p class="text-xs text-gray-500">Weekly Average</p>
                <p class="font-bold text-lg text-gray-900">
                    ${weeklyAverage} kcal
                </p>
            </div>
        </div>

        <div class="bg-white rounded-xl p-4 border border-gray-200 flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <i class="fa-solid fa-utensils text-blue-600 text-xl"></i>
            </div>

            <div>
                <p class="text-xs text-gray-500">Total Items This Week</p>
                <p class="font-bold text-lg text-gray-900">
                    ${weeklyItems} items
                </p>
            </div>
        </div>

        <div class="bg-white rounded-xl p-4 border border-gray-200 flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                <i class="fa-solid fa-bullseye text-purple-600 text-xl"></i>
            </div>

            <div>
                <p class="text-xs text-gray-500">Days On Goal</p>
                <p class="font-bold text-lg text-gray-900">
                    ${daysOnGoal} / 7
                </p>
            </div>
        </div>
    `;
}

// ======================================================
// 24. Food Log Events
// ======================================================
document.getElementById("clear-foodlog").addEventListener("click", function () {
    clearFoodLog();
});

document.getElementById("logged-items-list").addEventListener("click", function (event) {
    let deleteButton = event.target.closest(".delete-logged-meal");
    let browseRecipesButton = event.target.closest(".foodlog-browse-recipes");
    let scanProductButton = event.target.closest(".foodlog-scan-product");

    if (deleteButton) {
        deleteLoggedMeal(Number(deleteButton.dataset.index));
    }

    if (browseRecipesButton) {
        window.location.href = "/#meals";
    }

    if (scanProductButton) {
        window.location.href = "/#products";
    }
});

displayFoodLog();
openSectionFromUrl();

