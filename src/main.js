// =====================================================================
// NOM — local-first PWA interaction layer.
// Keeps the original visual design, but backs it with state, rendering,
// persistence, sharing, CRUD forms, meal planning, and shopping lists.
// =====================================================================

(function () {
  'use strict';

  const STORAGE_KEY = 'nom.pwa.state.v2';
  const CLIENT_ID_KEY = 'nom.pwa.clientId.v1';
  const CLIENT_COOKIE = 'nom_client_id';
  const CLIENT_COOKIE_MAX_AGE = 60 * 60 * 24 * 730;
  const PROFILE_ENDPOINT = '/.netlify/functions/nom-profile';
  const UNITS = ['g', 'kg', 'ml', 'tbsp', 'tsp', 'items', 'tins', 'servings'];
  const AISLES = ['Fruit & veg', 'Pantry', 'Free-from', 'Chilled', 'Bakery', 'Frozen', 'Drinks', 'Household'];
  const DEFAULT_ITEMS = [
    ['Cherries', 'g', 'Fruit & veg', '🍒'],
    ['Strawberries', 'g', 'Fruit & veg', '🍓'],
    ['Blueberries', 'g', 'Fruit & veg', '🫐'],
    ['Raspberries', 'g', 'Fruit & veg', '🍓'],
    ['Grapes', 'g', 'Fruit & veg', '🍇'],
    ['Bananas', 'items', 'Fruit & veg', '🍌'],
    ['Apples', 'items', 'Fruit & veg', '🍎'],
    ['Pineapple', 'items', 'Fruit & veg', '🍍'],
    ['Pears', 'items', 'Fruit & veg', '🍐'],
    ['Oranges', 'items', 'Fruit & veg', '🍊'],
    ['Kiwi', 'items', 'Fruit & veg', '🥝'],
    ['Watermelon', 'items', 'Fruit & veg', '🍉'],
    ['Peaches', 'items', 'Fruit & veg', '🍑'],
    ['Nectarines', 'items', 'Fruit & veg', '🍑'],
    ['Dates', 'g', 'Fruit & veg', '🌴'],
    ['Lemons', 'items', 'Fruit & veg', '🍋'],
    ['Lime', 'items', 'Fruit & veg', '🍋'],
    ['Plums', 'g', 'Fruit & veg', '🟣'],
    ['Mango', 'items', 'Fruit & veg', '🥭'],
    ['Melon', 'items', 'Fruit & veg', '🍈'],
    ['Pomegranate', 'items', 'Fruit & veg', '🔴'],
    ['Spinach', 'g', 'Fruit & veg', '🥬'],
    ['Bell Peppers', 'items', 'Fruit & veg', '🫑'],
    ['Broccoli', 'g', 'Fruit & veg', '🥦'],
    ['Courgette', 'items', 'Fruit & veg', '🥒'],
    ['Mushrooms', 'g', 'Fruit & veg', '🍄'],
    ['Cucumber', 'items', 'Fruit & veg', '🥒'],
    ['Chillies', 'items', 'Fruit & veg', '🌶️'],
    ['Potatoes', 'g', 'Fruit & veg', '🥔'],
    ['Sweet Potatoes', 'g', 'Fruit & veg', '🍠'],
    ['Onions', 'items', 'Fruit & veg', '🧅'],
    ['Garlic', 'items', 'Fruit & veg', '🧄'],
    ['Ginger', 'g', 'Fruit & veg', '🫚'],
    ['Salad Leaves', 'g', 'Fruit & veg', '🥗'],
    ['Avocado', 'items', 'Fruit & veg', '🥑'],
    ['Green Beans', 'g', 'Fruit & veg', '🫛'],
    ['Cauliflower', 'g', 'Fruit & veg', '🥦'],
    ['Spring Onions', 'g', 'Fruit & veg', '🧅'],
    ['Tomatoes', 'g', 'Fruit & veg', '🍅'],
    ['Carrot', 'g', 'Fruit & veg', '🥕'],
    ['Fresh Parsley', 'g', 'Fruit & veg', '🌿'],
    ['Fresh Dill', 'g', 'Fruit & veg', '🌿'],
    ['Fresh Basil', 'g', 'Fruit & veg', '🌿'],
    ['Fresh Coriander', 'g', 'Fruit & veg', '🌿'],
    ['Aubergine', 'items', 'Fruit & veg', '🍆'],
    ['Cabbage', 'items', 'Fruit & veg', '🥬'],
    ['Kale', 'g', 'Fruit & veg', '🥬'],
    ['Leeks', 'items', 'Fruit & veg', '🧅'],
    ['Celery', 'g', 'Fruit & veg', '🥬'],
    ['Beetroot', 'g', 'Fruit & veg', '🟣'],
    ['Butternut Squash', 'items', 'Fruit & veg', '🎃'],
    ['Peas', 'g', 'Frozen', '🟢'],
    ['Sweetcorn', 'g', 'Frozen', '🌽'],
    ['Frozen Mixed Berries', 'g', 'Frozen', '🫐'],
    ['Frozen Spinach', 'g', 'Frozen', '🥬'],
    ['Frozen Broccoli', 'g', 'Frozen', '🥦'],
    ['Frozen Chips', 'g', 'Frozen', '🍟'],
    ['Chickpeas', 'tins', 'Pantry', '🫘'],
    ['Dry Chickpeas', 'g', 'Pantry', '🫘'],
    ['Red Lentils', 'tins', 'Pantry', '🍲'],
    ['Dry Red Lentils', 'g', 'Pantry', '🍲'],
    ['Green Lentils', 'tins', 'Pantry', '🍲'],
    ['Dry Green Lentils', 'g', 'Pantry', '🍲'],
    ['Kidney Beans', 'tins', 'Pantry', '🫘'],
    ['Black Beans', 'tins', 'Pantry', '🫘'],
    ['Butter Beans', 'tins', 'Pantry', '🫘'],
    ['Baked Beans', 'tins', 'Pantry', '🫘'],
    ['Coconut Milk', 'tins', 'Pantry', '🥥'],
    ['Chopped Tomatoes', 'tins', 'Pantry', '🍅'],
    ['Tomato Puree', 'g', 'Pantry', '🍅'],
    ['Passata', 'g', 'Pantry', '🍅'],
    ['Pasta', 'g', 'Pantry', '🍝'],
    ['Rice', 'g', 'Pantry', '🍚'],
    ['Noodles', 'g', 'Pantry', '🍜'],
    ['Couscous', 'g', 'Pantry', '🌾'],
    ['Quinoa', 'g', 'Pantry', '🌾'],
    ['Oats', 'g', 'Pantry', '🥣'],
    ['Flour', 'g', 'Pantry', '🌾'],
    ['Sugar', 'g', 'Pantry', '🧂'],
    ['Peanut Butter', 'g', 'Pantry', '🥜'],
    ['Tahini', 'g', 'Pantry', '🌰'],
    ['Jam', 'g', 'Pantry', '🍓'],
    ['Yeast Extract', 'g', 'Pantry', '🫙'],
    ['Olive Oil', 'ml', 'Pantry', '🫒'],
    ['Vegetable Oil', 'ml', 'Pantry', '🛢️'],
    ['Soy Sauce', 'ml', 'Pantry', '🧂'],
    ['Vinegar', 'ml', 'Pantry', '🧴'],
    ['Vegetable Stock Cubes', 'items', 'Pantry', '🧊'],
    ['Nutritional Yeast', 'g', 'Pantry', '🧀'],
    ['Curry Powder', 'g', 'Pantry', '🍛'],
    ['Cumin', 'g', 'Pantry', '🧂'],
    ['Paprika', 'g', 'Pantry', '🌶️'],
    ['Turmeric', 'g', 'Pantry', '🟡'],
    ['Cinnamon', 'g', 'Pantry', '🧂'],
    ['Salt', 'g', 'Pantry', '🧂'],
    ['Black Pepper', 'g', 'Pantry', '⚫'],
    ['Firm Tofu', 'g', 'Chilled', '◻️'],
    ['Silken Tofu', 'g', 'Free-from', '◻️'],
    ['Seitan', 'g', 'Chilled', '🌾'],
    ['Tempeh', 'g', 'Chilled', '🫘'],
    ['Plant-Based Yoghurt', 'g', 'Free-from', '🥣'],
    ['Plant-Based Cheese', 'g', 'Free-from', '🧀'],
    ['Plant-Based Mince', 'g', 'Chilled', '🍽️'],
    ['Oat Milk', 'ml', 'Free-from', '🥛'],
    ['Soy Milk', 'ml', 'Free-from', '🥛'],
    ['Almond Milk', 'ml', 'Free-from', '🥛'],
    ['Bread', 'items', 'Bakery', '🍞'],
    ['Pitta', 'items', 'Bakery', '🫓'],
    ['Wraps', 'items', 'Bakery', '🌯'],
    ['Bagels', 'items', 'Bakery', '🥯'],
    ['Crumpets', 'items', 'Bakery', '🥞'],
    ['Tortilla Chips', 'g', 'Pantry', '🔺'],
    ['Crackers', 'g', 'Pantry', '🍘'],
    ['Tea Bags', 'items', 'Drinks', '🫖'],
    ['Coffee', 'g', 'Drinks', '☕'],
    ['Squash', 'ml', 'Drinks', '🧃'],
    ['Washing Up Liquid', 'ml', 'Household', '🫧'],
    ['Kitchen Roll', 'items', 'Household', '🧻']
  ];
  const EMOJI_CHOICES = ['🍜', '🥪', '🥣', '🥗', '🍲', '🫘', '🍋', '🥜', '🌾', '🥛', '🥬', '🫓', '🥕', '🫐', '🥒', '🍅', '🍎', '🍌', '🥑', '🥦', '🍄', '🧄', '🧅', '🥔', '🍠', '🌶️', '🫑', '🥥', '🍞', '🥖', '🥯', '🧀', '🍚', '🍛', '🍝', '🍽️', '✨'];
  const MEALS = [
    { id: 'breakfast', label: 'Breakfast', addLabel: 'Add to breakfast', icon: 'ic-sun' },
    { id: 'lunch', label: 'Lunch', addLabel: 'Add to lunch', icon: 'ic-lunch' },
    { id: 'dinner', label: 'Dinner', addLabel: 'Add to dinner', icon: 'ic-dinner' },
    { id: 'snacks', label: 'Snacks', addLabel: 'Add a snack', icon: 'ic-snack' }
  ];
  const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const PAGE_NAMES = {
    planner: 'Meal planner',
    recipes: 'Recipes',
    items: 'Items',
    shopping: 'Shopping list',
    settings: 'Settings'
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
  const numberValue = (value, fallback = 0) => {
    const parsed = Number.parseFloat(String(value).replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : fallback;
  };
  const niceQty = (value) => {
    const n = numberValue(value, 0);
    if (!Number.isFinite(n)) return '0';
    return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  };
  const servingLabel = (value) => numberValue(value, 0) === 1 ? 'serving' : 'servings';
  const titleCase = (value) => String(value || '').trim().replace(/\s+/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
  const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '');

  let state = loadState();
  let currentPage = 'planner';
  let selectedDay = todayKey();
  let modalContext = {};
  let currentIngredientDraft = [];
  let currentShareText = '';
  let currentShoppingChoice = 'add';
  let remoteSyncTimer = null;
  let remoteSyncPromise = null;
  let isRestoringRemote = false;

  const navButtons = $$('.nav-btn');
  const pages = $$('.page');
  const modalLayer = $('#modal-layer');

  init();

  async function init() {
    migrateState();
    applyTheme();
    selectedDay = state.selectedDay || todayKey();
    await restoreFromUrl();
    renderAll();
    bindEvents();
    registerServiceWorker();
    hydrateFromRemote();
  }

  function defaultState() {
    const today = todayKey();

    return {
      version: 1,
      theme: 'light',
      linkedAccount: null,
      selectedDay: today,
      items: seedDefaultItems(),
      recipes: [],
      plan: emptyPlan(),
      shopping: []
    };
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : defaultState();
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    state.selectedDay = selectedDay;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    scheduleRemoteSync();
  }

  function migrateState() {
    state.plan = state.plan || emptyPlan();
    for (const day of weekDays()) {
      state.plan[day.key] = state.plan[day.key] || emptyDayPlan();
    }
    state.shopping = state.shopping || [];
    state.items = state.items || [];
    if (!state.items.length) state.items = seedDefaultItems();
    state.recipes = state.recipes || [];
    if (state.accountLinked && !state.linkedAccount) state.linkedAccount = { email: '' };
    delete state.accountLinked;
  }

  function emptyPlan() {
    return Object.fromEntries(weekDays().map((day) => [day.key, emptyDayPlan()]));
  }

  function emptyDayPlan() {
    return Object.fromEntries(MEALS.map((meal) => [meal.id, []]));
  }

  function seedDefaultItems() {
    return DEFAULT_ITEMS.map(([name, unit, aisle, emoji], index) => ({
      id: `item-seed-${normalize(name)}`,
      name,
      unit,
      aisle,
      emoji,
      order: index
    }));
  }

  function todayKey() {
    const d = new Date();
    return dateKey(d);
  }

  function dateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  function weekDays() {
    const now = new Date();
    const monday = new Date(now);
    const offset = (now.getDay() + 6) % 7;
    monday.setDate(now.getDate() - offset);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return {
        key: dateKey(date),
        label: DAY_LABELS[date.getDay()],
        date: date.getDate(),
        full: date
      };
    });
  }

  function bindEvents() {
    navButtons.forEach((btn) => btn.addEventListener('click', () => goToPage(btn.dataset.page)));

    document.addEventListener('click', (event) => {
      const closeBtn = event.target.closest('[data-close-modal]');
      if (closeBtn) closeModal(closeBtn.closest('.modal-overlay'));

      const openTrigger = event.target.closest('[data-open-modal]');
      if (openTrigger) {
        event.preventDefault();
        routeModal(openTrigger);
      }

      const action = event.target.closest('[data-action]');
      if (action) {
        event.preventDefault();
        handleAction(action, event);
      }
    });

    document.addEventListener('input', (event) => {
      const target = event.target;
      if (target.matches('[data-search="recipes"]')) renderRecipes();
      if (target.matches('[data-search="items"]')) renderItems();
      if (target.matches('[data-search="pick"]')) renderPicker();
      if (target.matches('[data-search="shopping-pick"]')) renderShoppingPicker();
    });

    $$('.modal-overlay').forEach((overlay) => {
      overlay.addEventListener('click', (event) => {
        if (event.target === overlay) closeModal(overlay);
      });
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeModal($('.modal-overlay.open'));
    });
  }

  function handleAction(action, event) {
    const name = action.dataset.action;
    const handlers = {
      selectDay: () => {
        selectedDay = action.dataset.day;
        saveState();
        renderPlanner();
      },
      filterItems: () => {
        state.itemFilter = action.dataset.aisle;
        renderItems();
      },
      editRecipe: () => openRecipeModal(action.dataset.id),
      deleteRecipe: () => openConfirm('Delete this recipe?', 'This removes it from Recipes and the meal planner.', () => deleteRecipe(action.dataset.id)),
      saveRecipe: () => saveRecipeFromModal(),
      editItem: () => openItemModal(action.dataset.id),
      deleteItem: () => openConfirm('Delete this item?', 'Recipes using it will keep the item name, but future shopping calculations will skip it.', () => deleteItem(action.dataset.id)),
      saveItem: () => saveItemFromModal(),
      openIngredientPicker: () => openIngredientPicker(),
      pickIngredient: () => pickIngredient(action.dataset.type, action.dataset.id),
      addPickedIngredient: () => addPickedIngredient(),
      createIngredientItem: () => createIngredientItem(),
      removeIngredient: () => {
        currentIngredientDraft = currentIngredientDraft.filter((_, index) => index !== Number(action.dataset.index));
        renderIngredientDraft();
      },
      toggleEmojiPicker: () => toggleEmojiPicker(action.dataset.target),
      chooseEmoji: () => chooseEmoji(action.dataset.target, action.dataset.emoji),
      addMeal: () => openMealModal(action.dataset.meal),
      pickMeal: () => pickMeal(action.dataset.type, action.dataset.id),
      saveMeal: () => saveMealFromModal(),
      viewMeal: () => openMealView(action.dataset.day, action.dataset.meal, action.dataset.id),
      removeMeal: () => removeMeal(action.dataset.day, action.dataset.meal, action.dataset.id),
      generateShopping: () => openShoppingConfirm(),
      applyShoppingGenerate: () => applyGeneratedShopping(action.dataset.mode),
      toggleShop: () => toggleShop(action.dataset.id, event),
      editShop: () => openShopQtyModal(action.dataset.id),
      saveShop: () => saveShopFromModal(),
      deleteShop: () => deleteShop(action.dataset.id),
      clearShopping: () => openConfirm('Clear the whole list?', 'Every item, ticked or not, will be removed from your shopping list.', clearShopping),
      openAddShopping: () => openAddShoppingModal(),
      pickShoppingItem: () => pickShoppingItem(action.dataset.id),
      createShoppingItem: () => createShoppingItem(),
      saveShoppingItem: () => saveShoppingItemFromModal(),
      openShare: () => openShare(action.dataset.kind),
      shareTarget: () => shareTarget(action.dataset.target),
      linkAccount: () => linkAccount(),
      toggleDark: () => toggleDarkMode(),
      step: () => stepInput(action, Number(action.dataset.step || 1))
    };
    if (handlers[name]) handlers[name]();
  }

  function routeModal(trigger) {
    const id = trigger.dataset.openModal;
    if (id === 'modal-recipe-edit') return openRecipeModal(trigger.dataset.id);
    if (id === 'modal-item-edit') return openItemModal(trigger.dataset.id);
    if (id === 'modal-add-meal') return openMealModal(trigger.dataset.meal || 'lunch');
    if (id === 'modal-share') return openShare(trigger.dataset.kind || (currentPage === 'shopping' ? 'shopping' : 'plan'));
    if (id === 'modal-shopping-confirm') return openShoppingConfirm();
    if (id === 'modal-add-shopping') return openAddShoppingModal();
    openModal(id);
  }

  function renderAll() {
    updateHeadDate();
    renderPlanner();
    renderRecipes();
    renderItems();
    renderShopping();
    renderSettings();
    goToPage(currentPage);
  }

  function goToPage(pageName) {
    currentPage = pageName;
    pages.forEach((page) => page.classList.toggle('active', page.dataset.page === pageName));
    navButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.page === pageName));
    $('#app-main').scrollTo({ top: 0, behavior: 'instant' });
    document.title = `Nom — ${PAGE_NAMES[pageName] || 'meal planner'}`;
  }

  function updateHeadDate() {
    const today = new Date();
    $('#header-date').textContent = today.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function renderPlanner() {
    for (const day of weekDays()) state.plan[day.key] = state.plan[day.key] || emptyDayPlan();

    $('.day-tabs').innerHTML = weekDays().map((day) => `
      <button class="day-tab ${day.key === selectedDay ? 'active' : ''}" data-action="selectDay" data-day="${day.key}">
        ${escapeHtml(day.label)}<span>${day.date}</span>
      </button>
    `).join('');

    const dayPlan = state.plan[selectedDay] || emptyDayPlan();
    $('.meal-sections').innerHTML = MEALS.map((meal) => {
      const entries = dayPlan[meal.id] || [];
      return `
        <div class="meal-section">
          <div class="meal-section-head">
            <i class="ic ${meal.icon}"></i>
            <h2>${meal.label}</h2>
          </div>
          <div class="meal-items ${entries.length ? '' : 'empty'}">
            ${entries.length ? entries.map((entry) => mealEntryHtml(entry, meal.id)).join('') : '<p class="meal-empty-text">Nothing nommed yet</p>'}
          </div>
          <button class="add-meal-btn" data-action="addMeal" data-meal="${meal.id}">
            <i class="ic ic-plus"></i> ${meal.addLabel}
          </button>
        </div>
      `;
    }).join('');
  }

  function mealEntryHtml(entry, mealId) {
    const source = entry.type === 'recipe' ? findRecipe(entry.refId) : findItem(entry.refId);
    if (!source) return '';
    return `
      <button class="meal-item" data-action="viewMeal" data-day="${selectedDay}" data-meal="${mealId}" data-id="${entry.id}">
        <span class="meal-item-thumb">${escapeHtml(source.emoji || '🍽️')}</span>
        <span class="meal-item-info">
          <span class="meal-item-name">${escapeHtml(source.title || source.name)}</span>
          <span class="meal-item-servings">${niceQty(entry.servings)} ${entry.type === 'recipe' ? servingLabel(entry.servings) : source.unit}</span>
        </span>
        <i class="ic ic-chevron"></i>
      </button>
    `;
  }

  function renderRecipes() {
    const query = normalize($('[data-search="recipes"]')?.value || '');
    const recipes = sorted(state.recipes).filter((recipe) => !query || normalize(recipe.title).includes(query));
    $('#recipe-grid').innerHTML = recipes.length ? recipes.map((recipe) => `
      <article class="item-card draggable" data-id="${recipe.id}" data-kind="recipes">
        <div class="card-drag-handle" aria-hidden="true"></div>
        <div class="card-emoji">${escapeHtml(recipe.emoji || '🍽️')}</div>
        <div class="card-body">
          <h3>${escapeHtml(recipe.title)}</h3>
          <p class="card-meta">Serves ${niceQty(recipe.servings)} · ${recipe.ingredients.length} ingredients</p>
        </div>
        <div class="card-actions">
          <button class="icon-btn" aria-label="Edit recipe" data-action="editRecipe" data-id="${recipe.id}"><i class="ic ic-edit"></i></button>
          <button class="icon-btn" aria-label="Delete recipe" data-action="deleteRecipe" data-id="${recipe.id}"><i class="ic ic-trash"></i></button>
        </div>
      </article>
    `).join('') : emptyCard('No recipes yet', 'Add your first vegan recipe and it will appear here.');
    attachReorder($('#recipe-grid'), 'recipes');
  }

  function renderItems() {
    const query = normalize($('[data-search="items"]')?.value || '');
    const filter = state.itemFilter || 'All';
    const chips = ['All', ...AISLES];
    $('.chip-row').innerHTML = chips.map((aisle) => `
      <button class="chip ${filter === aisle ? 'active' : ''}" data-action="filterItems" data-aisle="${escapeHtml(aisle)}">${escapeHtml(aisle)}</button>
    `).join('');

    const items = sorted(state.items).filter((item) => {
      const matchesFilter = filter === 'All' || item.aisle === filter;
      const matchesQuery = !query || normalize(item.name).includes(query);
      return matchesFilter && matchesQuery;
    });

    $('#item-grid').innerHTML = items.length ? items.map((item) => `
      <article class="item-card draggable" data-id="${item.id}" data-kind="items">
        <div class="card-drag-handle" aria-hidden="true"></div>
        <div class="card-emoji">${escapeHtml(item.emoji || '🥕')}</div>
        <div class="card-body">
          <h3>${escapeHtml(item.name)}</h3>
          <p class="card-meta">${escapeHtml(item.aisle)} · ${escapeHtml(item.unit)}</p>
        </div>
        <div class="card-actions">
          <button class="icon-btn" aria-label="Edit item" data-action="editItem" data-id="${item.id}"><i class="ic ic-edit"></i></button>
          <button class="icon-btn" aria-label="Delete item" data-action="deleteItem" data-id="${item.id}"><i class="ic ic-trash"></i></button>
        </div>
      </article>
    `).join('') : emptyCard('No matching items', 'Try another search or add a new item.');
    attachReorder($('#item-grid'), 'items');
  }

  function renderShopping() {
    const byAisle = new Map();
    state.shopping.forEach((entry) => {
      const aisle = entry.aisle || 'Pantry';
      if (!byAisle.has(aisle)) byAisle.set(aisle, []);
      byAisle.get(aisle).push(entry);
    });

    const aisles = AISLES.filter((aisle) => byAisle.has(aisle));
    const html = aisles.length ? aisles.map((aisle) => `
      <div class="shopping-aisle">
        <h2 class="aisle-heading">${escapeHtml(aisle)}</h2>
        <div class="shopping-items">
          ${byAisle.get(aisle).map(shopCardHtml).join('')}
        </div>
      </div>
    `).join('') : `<div class="shopping-aisle shopping-empty">${emptyCard('Shopping list is clear', 'Generate one from the meal planner or add items manually.')}</div>`;

    $('#page-shopping').querySelectorAll('.shopping-aisle').forEach((node) => node.remove());
    $('#page-shopping').insertAdjacentHTML('beforeend', html);
  }

  function shopCardHtml(entry) {
    return `
      <label class="shop-card ${entry.obtained ? 'obtained' : ''}" data-action="toggleShop" data-id="${entry.id}">
        <input type="checkbox" ${entry.obtained ? 'checked' : ''}>
        <span class="shop-check"></span>
        <span class="shop-info">
          <span class="shop-name">${escapeHtml(entry.name)}</span>
          <span class="shop-qty">${niceQty(entry.qty)} ${escapeHtml(entry.unit)}</span>
        </span>
        <span class="shop-actions">
          <button class="icon-btn" aria-label="Edit item" data-action="editShop" data-id="${entry.id}"><i class="ic ic-edit"></i></button>
          <button class="icon-btn" aria-label="Remove item" data-action="deleteShop" data-id="${entry.id}"><i class="ic ic-trash"></i></button>
        </span>
      </label>
    `;
  }

  function renderSettings() {
    const linkedAccount = state.linkedAccount;
    $('#account-row-linked').style.display = linkedAccount ? 'flex' : 'none';
    $('#link-account-btn').style.display = linkedAccount ? 'none' : 'flex';
    $('#account-email').textContent = linkedAccount?.email || 'Wholegrain account';
    $('#dark-mode-toggle').classList.toggle('on', state.theme === 'dark');
    $('#dark-mode-toggle').setAttribute('aria-checked', String(state.theme === 'dark'));
  }

  function emptyCard(title, detail) {
    return `
      <article class="item-card empty-card">
        <div class="card-emoji">🍽️</div>
        <div class="card-body">
          <h3>${escapeHtml(title)}</h3>
          <p class="card-meta">${escapeHtml(detail)}</p>
        </div>
      </article>
    `;
  }

  function emojiField(id, value, placeholder) {
    return `
      <div class="emoji-field" data-emoji-field="${id}">
        <input type="text" id="${id}" class="text-field" maxlength="4" placeholder="${escapeHtml(placeholder)}" value="${escapeHtml(value)}">
        <button class="icon-btn emoji-picker-btn" type="button" aria-label="Choose emoji" data-action="toggleEmojiPicker" data-target="${id}">
          <span>${escapeHtml(value || placeholder)}</span>
        </button>
        <div class="emoji-picker" id="${id}-picker">
          ${EMOJI_CHOICES.map((emoji) => `<button type="button" data-action="chooseEmoji" data-target="${id}" data-emoji="${escapeHtml(emoji)}">${escapeHtml(emoji)}</button>`).join('')}
        </div>
      </div>
    `;
  }

  function toggleEmojiPicker(targetId) {
    const field = $(`[data-emoji-field="${targetId}"]`);
    if (!field) return;
    $$('.emoji-field.open').forEach((node) => {
      if (node !== field) node.classList.remove('open');
    });
    field.classList.toggle('open');
  }

  function chooseEmoji(targetId, emoji) {
    const input = document.getElementById(targetId);
    if (!input) return;
    input.value = emoji;
    const field = $(`[data-emoji-field="${targetId}"]`);
    field?.classList.remove('open');
    const buttonLabel = field?.querySelector('.emoji-picker-btn span');
    if (buttonLabel) buttonLabel.textContent = emoji;
    input.focus();
  }

  function openRecipeModal(recipeId) {
    const recipe = findRecipe(recipeId);
    currentIngredientDraft = recipe ? recipe.ingredients.map((ingredient) => ({ ...ingredient })) : [];
    modalContext = { recipeId: recipe?.id || null };
    const modal = $('#modal-recipe-edit');
    modal.querySelector('.modal-header h2').textContent = recipe ? 'Edit recipe' : 'New recipe';
    modal.querySelector('.modal-body').innerHTML = `
      <label class="field-label" for="recipe-title">Title</label>
      <input type="text" id="recipe-title" class="text-field" placeholder="Recipe name" value="${escapeHtml(recipe?.title || '')}">

      <label class="field-label" for="recipe-emoji">Emoji</label>
      ${emojiField('recipe-emoji', recipe?.emoji || '', '🍜')}

      <label class="field-label">Servings</label>
      <div class="stepper">
        <button class="stepper-btn" data-action="step" data-target="#recipe-servings" data-step="-0.5" aria-label="Decrease">−</button>
        <input type="text" id="recipe-servings" value="${niceQty(recipe?.servings || 2)}" inputmode="decimal">
        <button class="stepper-btn" data-action="step" data-target="#recipe-servings" data-step="0.5" aria-label="Increase">+</button>
      </div>

      <label class="field-label">Ingredients</label>
      <div class="ingredient-list" id="recipe-ingredient-list"></div>
      <button class="add-ingredient-btn" data-action="openIngredientPicker">
        <i class="ic ic-plus"></i> Add ingredient
      </button>
    `;
    modal.querySelector('.modal-footer').innerHTML = `
      <button class="btn btn-secondary" data-close-modal>Cancel</button>
      <button class="btn btn-primary" data-action="saveRecipe">Save recipe</button>
    `;
    renderIngredientDraft();
    openModal('modal-recipe-edit');
  }

  function renderIngredientDraft() {
    const list = $('#recipe-ingredient-list');
    if (!list) return;
    list.innerHTML = currentIngredientDraft.length ? currentIngredientDraft.map((ingredient, index) => {
      const source = ingredient.type === 'recipe' ? findRecipe(ingredient.id) : findItem(ingredient.id);
      const unit = ingredient.type === 'recipe' ? 'servings' : (source?.unit || ingredient.unit || 'items');
      return `
        <div class="ingredient-row ${ingredient.type === 'recipe' ? 'ingredient-row-recipe' : ''}">
          <span class="ingredient-name">${escapeHtml(source?.title || source?.name || 'Missing item')} ${ingredient.type === 'recipe' ? '<em>(recipe)</em>' : ''}</span>
          <span class="ingredient-qty">${niceQty(ingredient.qty)} ${escapeHtml(unit)}</span>
          <button class="icon-btn" aria-label="Remove ingredient" data-action="removeIngredient" data-index="${index}"><i class="ic ic-x"></i></button>
        </div>
      `;
    }).join('') : '<p class="no-match-text">No ingredients yet.</p>';
  }

  function openIngredientPicker() {
    modalContext.pickFor = 'recipe';
    modalContext.selectedIngredient = modalContext.selectedIngredient || null;
    const modal = $('#modal-pick-ingredient');
    modal.querySelector('.modal-header h2').textContent = 'Add ingredient';
    modal.querySelector('.modal-body').innerHTML = `
      <label class="field-label">Item or recipe name</label>
      <div class="search-row">
        <i class="ic ic-search"></i>
        <input type="text" data-search="pick" placeholder="Search by name">
      </div>
      <div id="ingredient-picker-results"></div>
      <div class="servings-field">
        <label class="field-label">Quantity</label>
        <div class="qty-row">
          <input type="text" id="ingredient-qty" value="1" class="qty-input" inputmode="decimal">
          <span class="unit-pill" id="ingredient-unit-preview">Select an item</span>
        </div>
      </div>
    `;
    modal.querySelector('.modal-footer').innerHTML = `
      <button class="btn btn-secondary" data-close-modal>Cancel</button>
      <button class="btn btn-primary" data-action="addPickedIngredient">Add</button>
    `;
    renderPicker();
    openModal('modal-pick-ingredient');
    setTimeout(() => $('[data-search="pick"]')?.focus(), 50);
  }

  function renderPicker() {
    const input = $('[data-search="pick"]');
    const query = input?.value || '';
    let results = query ? fuzzySearch(query, [
      ...state.items.map((item) => ({ type: 'item', id: item.id, name: item.name, emoji: item.emoji, unit: item.unit })),
      ...state.recipes.filter((recipe) => recipe.id !== modalContext.recipeId).map((recipe) => ({ type: 'recipe', id: recipe.id, name: recipe.title, emoji: recipe.emoji, unit: 'servings' }))
    ]) : sorted(state.items).slice(0, 4).map((item) => ({ type: 'item', id: item.id, name: item.name, emoji: item.emoji, unit: item.unit }));
    const picked = modalContext.selectedIngredient;
    if (picked && !results.some((result) => result.type === picked.type && result.id === picked.id)) {
      const source = picked.type === 'recipe' ? findRecipe(picked.id) : findItem(picked.id);
      if (source) {
        results = [{
          type: picked.type,
          id: picked.id,
          name: source.title || source.name,
          emoji: source.emoji,
          unit: picked.type === 'recipe' ? 'servings' : source.unit
        }, ...results];
      }
    }
    const exact = state.items.some((item) => normalize(item.name) === normalize(query));
    $('#ingredient-picker-results').innerHTML = `
      ${query && !exact ? `
        <p class="no-match-text">No exact match for "${escapeHtml(query)}" — add it as a new item?</p>
        <button class="pick-row pick-row-new" data-action="createIngredientItem">
          <span class="pick-emoji">✨</span>
          <span class="pick-name">Add "${escapeHtml(titleCase(query))}" as a new item</span>
          <i class="ic ic-chevron"></i>
        </button>
      ` : ''}
      <p class="field-label" style="margin-top:18px;">${query ? 'Closest matches' : 'Suggestions'}</p>
      <div class="pick-list">
        ${results.map((result) => `
          <button class="pick-row ${isPickedIngredient(result.type, result.id) ? 'pick-row-selected' : ''}" data-action="pickIngredient" data-type="${result.type}" data-id="${result.id}">
            <span class="pick-emoji">${escapeHtml(result.emoji || (result.type === 'recipe' ? '🍽️' : '🥕'))}</span>
            <span class="pick-name">${escapeHtml(result.name)}${result.type === 'recipe' ? ' (recipe)' : ''}</span>
            <span class="pick-unit">${escapeHtml(result.unit)}</span>
          </button>
        `).join('')}
      </div>
    `;
    updateIngredientUnitPreview();
  }

  function pickIngredient(type, id) {
    modalContext.selectedIngredient = { type, id };
    renderPicker();
    $('#ingredient-qty')?.focus();
  }

  function isPickedIngredient(type, id) {
    return modalContext.selectedIngredient?.type === type && modalContext.selectedIngredient?.id === id;
  }

  function updateIngredientUnitPreview() {
    const preview = $('#ingredient-unit-preview');
    if (!preview) return;
    const picked = modalContext.selectedIngredient;
    const source = picked?.type === 'recipe' ? findRecipe(picked.id) : findItem(picked?.id);
    preview.textContent = picked?.type === 'recipe' ? 'servings' : (source?.unit || 'Select an item');
  }

  function addPickedIngredient() {
    const picked = modalContext.selectedIngredient;
    if (!picked) return toast('Choose an ingredient first.');
    const qty = numberValue($('#ingredient-qty')?.value, 1);
    const source = picked.type === 'recipe' ? findRecipe(picked.id) : findItem(picked.id);
    const unit = picked.type === 'recipe' ? 'servings' : (source?.unit || 'items');
    currentIngredientDraft.push({ type: picked.type, id: picked.id, qty, unit });
    modalContext.selectedIngredient = null;
    closeModal($('#modal-pick-ingredient'));
    renderIngredientDraft();
  }

  function createIngredientItem() {
    const name = titleCase($('[data-search="pick"]')?.value || 'New item');
    closeModal($('#modal-pick-ingredient'));
    openItemModal(null, { initialName: name, afterSave: 'ingredientPicker' });
  }

  function saveRecipeFromModal() {
    const title = $('#recipe-title').value.trim();
    if (!title) return toast('Recipe needs a title.');
    const id = modalContext.recipeId || uid('recipe');
    const recipe = {
      id,
      title,
      emoji: $('#recipe-emoji').value.trim() || guessEmoji(title),
      servings: Math.max(0.5, numberValue($('#recipe-servings').value, 1)),
      ingredients: currentIngredientDraft,
      order: findRecipe(id)?.order ?? state.recipes.length
    };
    state.recipes = state.recipes.filter((entry) => entry.id !== id).concat(recipe);
    saveState();
    closeModal($('#modal-recipe-edit'));
    renderRecipes();
    renderPlanner();
    toast('Recipe saved.');
  }

  function deleteRecipe(id) {
    state.recipes = state.recipes.filter((recipe) => recipe.id !== id);
    for (const day of Object.values(state.plan)) {
      for (const meal of MEALS) day[meal.id] = (day[meal.id] || []).filter((entry) => entry.refId !== id);
    }
    state.recipes.forEach((recipe) => {
      recipe.ingredients = recipe.ingredients.filter((ingredient) => ingredient.type !== 'recipe' || ingredient.id !== id);
    });
    saveState();
    renderAll();
  }

  function openItemModal(itemId, options = {}) {
    const item = findItem(itemId);
    modalContext = {
      ...modalContext,
      itemId: item?.id || null,
      itemInitialName: options.initialName || '',
      afterItemSave: options.afterSave || null
    };
    const modal = $('#modal-item-edit');
    modal.querySelector('.modal-header h2').textContent = item ? 'Edit item' : 'New item';
    modal.querySelector('.modal-body').innerHTML = `
      <label class="field-label" for="item-name">Name</label>
      <input type="text" id="item-name" class="text-field" placeholder="Item name" value="${escapeHtml(item?.name || modalContext.itemInitialName || '')}">

      <label class="field-label" for="item-emoji">Emoji</label>
      ${emojiField('item-emoji', item?.emoji || (modalContext.itemSeedName ? guessEmoji(modalContext.itemSeedName) : ''), '🥕')}

      <label class="field-label" for="item-units">Units</label>
      <select id="item-units" class="select-field">${UNITS.filter((unit) => unit !== 'servings').map((unit) => `<option ${item?.unit === unit ? 'selected' : ''}>${unit}</option>`).join('')}</select>

      <label class="field-label" for="item-aisle">Aisle</label>
      <select id="item-aisle" class="select-field">${AISLES.map((aisle) => `<option ${item?.aisle === aisle ? 'selected' : ''}>${aisle}</option>`).join('')}</select>
    `;
    modal.querySelector('.modal-footer').innerHTML = `
      <button class="btn btn-secondary" data-close-modal>Cancel</button>
      <button class="btn btn-primary" data-action="saveItem">Save item</button>
    `;
    openModal('modal-item-edit');
  }

  function saveItemFromModal() {
    const name = $('#item-name').value.trim();
    if (!name) return toast('Item needs a name.');
    const id = modalContext.itemId || uid('item');
    const item = {
      id,
      name,
      emoji: $('#item-emoji').value.trim() || guessEmoji(name),
      unit: $('#item-units').value,
      aisle: $('#item-aisle').value,
      order: findItem(id)?.order ?? state.items.length
    };
    state.items = state.items.filter((entry) => entry.id !== id).concat(item);
    state.shopping.forEach((entry) => {
      if (entry.itemId === id) {
        entry.name = item.name;
        entry.aisle = item.aisle;
      }
    });
    const returnToIngredientPicker = modalContext.afterItemSave === 'ingredientPicker';
    saveState();
    closeModal($('#modal-item-edit'));
    renderItems();
    renderShopping();
    if (returnToIngredientPicker) {
      modalContext.selectedIngredient = { type: 'item', id };
      modalContext.afterItemSave = null;
      openIngredientPicker();
      updateIngredientUnitPreview();
      toast('Item added. Add the quantity next.');
      return;
    }
    toast('Item saved.');
  }

  function deleteItem(id) {
    state.items = state.items.filter((item) => item.id !== id);
    state.recipes.forEach((recipe) => {
      recipe.ingredients = recipe.ingredients.filter((ingredient) => ingredient.type !== 'item' || ingredient.id !== id);
    });
    state.shopping = state.shopping.filter((entry) => entry.itemId !== id);
    saveState();
    renderAll();
  }

  function openMealModal(mealId) {
    modalContext = { mealId, selectedMealType: null, selectedMealId: null };
    const meal = MEALS.find((entry) => entry.id === mealId);
    const modal = $('#modal-add-meal');
    modal.querySelector('.modal-header h2').textContent = meal?.addLabel || 'Add to meal';
    modal.querySelector('.modal-body').innerHTML = `
      <label class="field-label">Search recipes & items</label>
      <div class="search-row">
        <i class="ic ic-search"></i>
        <input type="text" data-search="shopping-pick" placeholder="Search by name">
      </div>
      <div id="shopping-picker-results"></div>
      <div class="servings-field">
        <label class="field-label">Servings or quantity</label>
        <div class="stepper">
          <button class="stepper-btn" data-action="step" data-target="#meal-servings" data-step="-0.5" aria-label="Decrease">−</button>
          <input type="text" id="meal-servings" value="1" inputmode="decimal">
          <button class="stepper-btn" data-action="step" data-target="#meal-servings" data-step="0.5" aria-label="Increase">+</button>
        </div>
      </div>
    `;
    modal.querySelector('.modal-footer').innerHTML = `
      <button class="btn btn-secondary" data-close-modal>Cancel</button>
      <button class="btn btn-primary" data-action="saveMeal">${meal?.addLabel || 'Add'}</button>
    `;
    renderMealPicker();
    openModal('modal-add-meal');
  }

  function renderMealPicker() {
    const input = $('[data-search="shopping-pick"]');
    const query = input?.value || '';
    const results = query ? fuzzySearch(query, [
      ...state.recipes.map((recipe) => ({ type: 'recipe', id: recipe.id, name: recipe.title, emoji: recipe.emoji })),
      ...state.items.map((item) => ({ type: 'item', id: item.id, name: item.name, emoji: item.emoji }))
    ]) : [
      ...sorted(state.recipes).slice(0, 3).map((recipe) => ({ type: 'recipe', id: recipe.id, name: recipe.title, emoji: recipe.emoji })),
      ...sorted(state.items).slice(0, 2).map((item) => ({ type: 'item', id: item.id, name: item.name, emoji: item.emoji }))
    ];
    $('#shopping-picker-results').innerHTML = `
      <div class="pick-list">
        ${results.map((result) => `
          <button class="pick-row ${modalContext.selectedMealId === result.id ? 'pick-row-new' : ''}" data-action="pickMeal" data-type="${result.type}" data-id="${result.id}">
            <span class="pick-emoji">${escapeHtml(result.emoji || '🍽️')}</span>
            <span class="pick-name">${escapeHtml(result.name)}${result.type === 'recipe' ? ' (recipe)' : ''}</span>
            <i class="ic ic-chevron"></i>
          </button>
        `).join('')}
      </div>
    `;
  }

  function pickMeal(type, id) {
    modalContext.selectedMealType = type;
    modalContext.selectedMealId = id;
    renderMealPicker();
  }

  function saveMealFromModal() {
    if (!modalContext.selectedMealId) return toast('Choose a recipe or item first.');
    const dayPlan = state.plan[selectedDay] || emptyDayPlan();
    const mealId = modalContext.mealId;
    dayPlan[mealId] = dayPlan[mealId] || [];
    dayPlan[mealId].push({
      id: uid('meal'),
      type: modalContext.selectedMealType,
      refId: modalContext.selectedMealId,
      servings: Math.max(0.5, numberValue($('#meal-servings').value, 1))
    });
    state.plan[selectedDay] = dayPlan;
    saveState();
    closeModal($('#modal-add-meal'));
    renderPlanner();
    toast('Meal added.');
  }

  function openMealView(dayKeyValue, mealId, entryId) {
    const entry = state.plan[dayKeyValue]?.[mealId]?.find((item) => item.id === entryId);
    if (!entry) return;
    const source = entry.type === 'recipe' ? findRecipe(entry.refId) : findItem(entry.refId);
    const modal = $('#modal-meal-view');
    modal.querySelector('.modal-header h2').textContent = source?.title || source?.name || 'Meal';
    const ingredients = entry.type === 'recipe' ? expandedIngredients(entry.refId, entry.servings) : [{
      name: source.name,
      qty: entry.servings,
      unit: source.unit
    }];
    modal.querySelector('.modal-body').innerHTML = `
      <div class="readonly-banner"><i class="ic ic-lock"></i> Viewing only — edit from ${entry.type === 'recipe' ? 'Recipes' : 'Items'}</div>
      <p class="field-label">${entry.type === 'recipe' ? 'Servings in this meal' : 'Quantity in this meal'}</p>
      <p class="big-stat">${niceQty(entry.servings)}</p>
      <p class="field-label">Ingredients</p>
      <ul class="ro-ingredient-list">
        ${ingredients.map((ingredient) => `<li><span>${escapeHtml(ingredient.name)}</span><span class="qty">${niceQty(ingredient.qty)} ${escapeHtml(ingredient.unit)}</span></li>`).join('')}
      </ul>
    `;
    modal.querySelector('.modal-footer').innerHTML = `
      <button class="btn btn-secondary" data-action="removeMeal" data-day="${dayKeyValue}" data-meal="${mealId}" data-id="${entryId}">Remove</button>
      <button class="btn btn-primary" data-close-modal>Close</button>
    `;
    openModal('modal-meal-view');
  }

  function removeMeal(day, meal, id) {
    state.plan[day][meal] = state.plan[day][meal].filter((entry) => entry.id !== id);
    saveState();
    closeModal($('#modal-meal-view'));
    renderPlanner();
  }

  function openShoppingConfirm() {
    const modal = $('#modal-shopping-confirm');
    modal.querySelector('.confirm-sub').textContent = state.shopping.length
      ? "You already have items on your list. Add this week's ingredients to them, or start fresh?"
      : "We'll turn this week's meal plan into a sorted shopping list.";
    modal.querySelector('.modal-footer').innerHTML = `
      <button class="btn btn-primary full" data-action="applyShoppingGenerate" data-mode="add">Add to existing list</button>
      <button class="btn btn-secondary full" data-action="applyShoppingGenerate" data-mode="wipe">Wipe and start fresh</button>
      <button class="btn btn-ghost full" data-close-modal>Cancel</button>
    `;
    openModal('modal-shopping-confirm');
  }

  function generatedShoppingEntries() {
    const totals = new Map();
    weekDays().forEach((day) => {
      const plan = state.plan[day.key] || emptyDayPlan();
      MEALS.forEach((meal) => {
        (plan[meal.id] || []).forEach((entry) => {
          if (entry.type === 'recipe') {
            expandedIngredients(entry.refId, entry.servings).forEach(addIngredientTotal);
          } else {
            const item = findItem(entry.refId);
            if (item) addIngredientTotal({ itemId: item.id, name: item.name, qty: entry.servings, unit: item.unit, aisle: item.aisle });
          }
        });
      });
    });

    function addIngredientTotal(ingredient) {
      const key = `${ingredient.itemId || ingredient.name}|${ingredient.unit}`;
      const existing = totals.get(key) || { ...ingredient, qty: 0 };
      existing.qty += numberValue(ingredient.qty, 0);
      totals.set(key, existing);
    }

    return Array.from(totals.values()).filter((entry) => entry.qty > 0).map((entry) => ({
      id: uid('shop'),
      itemId: entry.itemId,
      name: entry.name,
      qty: Number(niceQty(entry.qty)),
      unit: entry.unit,
      aisle: entry.aisle || findItem(entry.itemId)?.aisle || 'Pantry',
      obtained: false
    }));
  }

  function applyGeneratedShopping(mode) {
    const generated = generatedShoppingEntries();
    if (mode === 'wipe') state.shopping = [];
    generated.forEach((entry) => mergeShoppingEntry(entry));
    saveState();
    closeModal($('#modal-shopping-confirm'));
    renderShopping();
    goToPage('shopping');
    toast('Shopping list generated.');
  }

  function mergeShoppingEntry(entry) {
    const existing = state.shopping.find((shop) => (shop.itemId || shop.name) === (entry.itemId || entry.name) && shop.unit === entry.unit && !shop.obtained);
    if (existing) existing.qty = Number(niceQty(numberValue(existing.qty) + numberValue(entry.qty)));
    else state.shopping.push(entry);
  }

  function expandedIngredients(recipeId, servings, seen = new Set()) {
    const recipe = findRecipe(recipeId);
    if (!recipe || seen.has(recipeId)) return [];
    seen.add(recipeId);
    const factor = numberValue(servings, 1) / Math.max(numberValue(recipe.servings, 1), 0.5);
    return recipe.ingredients.flatMap((ingredient) => {
      if (ingredient.type === 'recipe') {
        return expandedIngredients(ingredient.id, numberValue(ingredient.qty, 1) * factor, new Set(seen));
      }
      const item = findItem(ingredient.id);
      return item ? [{
        itemId: item.id,
        name: item.name,
        qty: numberValue(ingredient.qty, 0) * factor,
        unit: item.unit || ingredient.unit,
        aisle: item.aisle
      }] : [];
    });
  }

  function toggleShop(id, event) {
    if (event.target.closest('button')) return;
    const entry = state.shopping.find((item) => item.id === id);
    if (!entry) return;
    entry.obtained = !entry.obtained;
    saveState();
    renderShopping();
  }

  function openShopQtyModal(id) {
    const entry = state.shopping.find((item) => item.id === id);
    if (!entry) return;
    modalContext = { shopId: id };
    const modal = $('#modal-edit-shopping-qty');
    modal.querySelector('.modal-body').innerHTML = `
      <p class="field-label">${escapeHtml(entry.name)}</p>
      <div class="qty-row">
        <input type="text" id="shop-qty" value="${niceQty(entry.qty)}" class="qty-input" inputmode="decimal">
        <select id="shop-unit" class="unit-select">${UNITS.filter((unit) => unit !== 'servings').map((unit) => `<option ${entry.unit === unit ? 'selected' : ''}>${unit}</option>`).join('')}</select>
      </div>
    `;
    modal.querySelector('.modal-footer').innerHTML = `
      <button class="btn btn-secondary" data-close-modal>Cancel</button>
      <button class="btn btn-primary" data-action="saveShop">Save</button>
    `;
    openModal('modal-edit-shopping-qty');
  }

  function saveShopFromModal() {
    const entry = state.shopping.find((item) => item.id === modalContext.shopId);
    if (!entry) return;
    entry.qty = numberValue($('#shop-qty').value, entry.qty);
    entry.unit = $('#shop-unit').value;
    saveState();
    closeModal($('#modal-edit-shopping-qty'));
    renderShopping();
  }

  function deleteShop(id) {
    state.shopping = state.shopping.filter((entry) => entry.id !== id);
    saveState();
    renderShopping();
  }

  function clearShopping() {
    state.shopping = [];
    saveState();
    renderShopping();
  }

  function openAddShoppingModal() {
    modalContext = { selectedShoppingId: null };
    const modal = $('#modal-add-shopping');
    modal.querySelector('.modal-body').innerHTML = `
      <label class="field-label">Search items</label>
      <div class="search-row">
        <i class="ic ic-search"></i>
        <input type="text" data-search="shopping-pick" placeholder="Search by name">
      </div>
      <div id="shopping-picker-results"></div>
      <div class="servings-field">
        <label class="field-label">Quantity</label>
        <div class="qty-row">
          <input type="text" id="shopping-qty" value="1" class="qty-input" inputmode="decimal">
          <select id="shopping-unit" class="unit-select">${UNITS.filter((unit) => unit !== 'servings').map((unit) => `<option>${unit}</option>`).join('')}</select>
        </div>
      </div>
    `;
    modal.querySelector('.modal-footer').innerHTML = `
      <button class="btn btn-secondary" data-close-modal>Cancel</button>
      <button class="btn btn-primary" data-action="saveShoppingItem">Add to list</button>
    `;
    renderShoppingPicker();
    openModal('modal-add-shopping');
  }

  function renderShoppingPicker() {
    if (!$('#modal-add-shopping.open') && !$('#modal-add-meal.open')) {
      if ($('#modal-add-meal.open')) return renderMealPicker();
    }
    if ($('#modal-add-meal.open')) return renderMealPicker();
    const input = $('#modal-add-shopping [data-search="shopping-pick"]');
    const query = input?.value || '';
    const results = query ? fuzzySearch(query, state.items.map((item) => ({ type: 'item', id: item.id, name: item.name, emoji: item.emoji, unit: item.unit })))
      : sorted(state.items).slice(0, 5).map((item) => ({ type: 'item', id: item.id, name: item.name, emoji: item.emoji, unit: item.unit }));
    const exact = state.items.some((item) => normalize(item.name) === normalize(query));
    $('#modal-add-shopping #shopping-picker-results').innerHTML = `
      ${query && !exact ? `
        <button class="pick-row pick-row-new" data-action="createShoppingItem">
          <span class="pick-emoji">✨</span>
          <span class="pick-name">Add "${escapeHtml(titleCase(query))}" as a new item</span>
          <i class="ic ic-chevron"></i>
        </button>
      ` : ''}
      <div class="pick-list">
        ${results.map((result) => `
          <button class="pick-row ${modalContext.selectedShoppingId === result.id ? 'pick-row-new' : ''}" data-action="pickShoppingItem" data-id="${result.id}">
            <span class="pick-emoji">${escapeHtml(result.emoji || '🥕')}</span>
            <span class="pick-name">${escapeHtml(result.name)}</span>
            <i class="ic ic-chevron"></i>
          </button>
        `).join('')}
      </div>
    `;
  }

  function pickShoppingItem(id) {
    modalContext.selectedShoppingId = id;
    const item = findItem(id);
    if (item) $('#shopping-unit').value = item.unit;
    renderShoppingPicker();
  }

  function createShoppingItem() {
    const name = titleCase($('#modal-add-shopping [data-search="shopping-pick"]').value || 'New item');
    const item = { id: uid('item'), name, unit: $('#shopping-unit').value, aisle: 'Pantry', emoji: guessEmoji(name), order: state.items.length };
    state.items.push(item);
    modalContext.selectedShoppingId = item.id;
    saveState();
    renderItems();
    renderShoppingPicker();
  }

  function saveShoppingItemFromModal() {
    const item = findItem(modalContext.selectedShoppingId);
    if (!item) return toast('Choose an item first.');
    mergeShoppingEntry({
      id: uid('shop'),
      itemId: item.id,
      name: item.name,
      qty: numberValue($('#shopping-qty').value, 1),
      unit: $('#shopping-unit').value,
      aisle: item.aisle,
      obtained: false
    });
    saveState();
    closeModal($('#modal-add-shopping'));
    renderShopping();
  }

  function openShare(kind) {
    const modal = $('#modal-share');
    currentShareText = kind === 'shopping' ? shoppingMarkdown() : planMarkdown();
    modal.querySelector('.modal-header h2').textContent = kind === 'shopping' ? 'Share shopping list' : 'Share meal plan';
    modal.querySelector('.share-preview').innerHTML = currentShareText.split('\n').slice(0, 8).map((line) => `<p>${escapeHtml(line || ' ')}</p>`).join('');
    modal.querySelectorAll('.share-btn').forEach((btn) => {
      const label = btn.textContent.trim().toLowerCase();
      btn.dataset.action = 'shareTarget';
      btn.dataset.target = label.includes('whatsapp') ? 'whatsapp' : label.includes('messenger') ? 'messenger' : label.includes('email') ? 'email' : 'copy';
    });
    openModal('modal-share');
  }

  async function shareTarget(target) {
    if (target === 'copy') {
      await navigator.clipboard?.writeText(currentShareText);
      toast('Copied markdown.');
      return;
    }
    if (target === 'email') {
      location.href = `mailto:?subject=${encodeURIComponent('Nom')}&body=${encodeURIComponent(currentShareText)}`;
      return;
    }
    if (target === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(currentShareText)}`, '_blank', 'noopener');
      return;
    }
    if (target === 'messenger') {
      if (navigator.share) await navigator.share({ title: 'Nom', text: currentShareText });
      else await navigator.clipboard?.writeText(currentShareText);
      toast('Copied for Messenger.');
    }
  }

  function planMarkdown() {
    const lines = ['# This week’s plan', ''];
    weekDays().forEach((day) => {
      const plan = state.plan[day.key] || emptyDayPlan();
      lines.push(`## ${day.label} ${day.date}`);
      MEALS.forEach((meal) => {
        const entries = plan[meal.id] || [];
        if (!entries.length) return;
        lines.push(`- **${meal.label}:** ${entries.map((entry) => {
          const source = entry.type === 'recipe' ? findRecipe(entry.refId) : findItem(entry.refId);
          return `${source?.title || source?.name || 'Item'} (${niceQty(entry.servings)})`;
        }).join(', ')}`);
      });
      lines.push('');
    });
    return lines.join('\n').trim();
  }

  function shoppingMarkdown() {
    const lines = ['# Shopping list', ''];
    AISLES.forEach((aisle) => {
      const entries = state.shopping.filter((entry) => entry.aisle === aisle);
      if (!entries.length) return;
      lines.push(`## ${aisle}`);
      entries.forEach((entry) => lines.push(`- [${entry.obtained ? 'x' : ' '}] ${entry.name} — ${niceQty(entry.qty)} ${entry.unit}`));
      lines.push('');
    });
    return lines.join('\n').trim();
  }

  function openConfirm(title, message, onConfirm) {
    const modal = $('#modal-confirm-delete');
    modal.querySelector('.confirm-title').textContent = title;
    modal.querySelector('.confirm-sub').textContent = message;
    modal.querySelector('.modal-footer').innerHTML = `
      <button class="btn btn-secondary" data-close-modal>Cancel</button>
      <button class="btn btn-danger" id="confirm-action">Delete</button>
    `;
    $('#confirm-action').addEventListener('click', () => {
      onConfirm();
      closeModal(modal);
    }, { once: true });
    openModal('modal-confirm-delete');
  }

  async function linkAccount() {
    toast('Preparing account link...');
    try {
      await syncRemoteState(true);
    } catch {
      toast('Linking with local data.');
    }
    window.location.href = buildWholegrainLinkUrl();
  }

  async function restoreFromUrl() {
    const url = new URL(window.location.href);
    const restoreToken = url.searchParams.get('nomRestoreToken');
    if (!restoreToken) return;
    url.searchParams.delete('nomRestoreToken');
    window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`);
    try {
      const profile = await restoreWholegrainProfile(restoreToken);
      applyRemoteProfile(profile, 'Linked account restored.');
    } catch (error) {
      toast(error.message || 'Could not restore linked account.');
    }
  }

  async function hydrateFromRemote() {
    try {
      const profile = await fetchRemoteProfile();
      if (profile?.identityId) {
        applyRemoteProfile(profile, 'Synced with Wholegrain.');
        renderAll();
      } else {
        await syncRemoteState();
      }
    } catch {}
  }

  function applyRemoteProfile(profile, message) {
    if (!profile?.state) return;
    isRestoringRemote = true;
    const linkedAccount = {
      identityId: profile.identityId,
      email: profile.identityEmail || profile.email || ''
    };
    state = { ...defaultState(), ...profile.state, linkedAccount };
    migrateState();
    selectedDay = state.selectedDay || todayKey();
    saveState();
    setLocalClientId(profile.id);
    isRestoringRemote = false;
    if (message) toast(message);
  }

  function buildWholegrainLinkUrl() {
    const base = window.NOM_CONFIG?.wholegrainAccountsUrl || 'https://wholegrainstudios.co.uk/accounts/link';
    const url = new URL(base);
    url.searchParams.set('game', 'nom');
    url.searchParams.set('gameName', 'Nom');
    url.searchParams.set('gameAccountId', getLocalClientId());
    url.searchParams.set('returnTo', window.location.href);
    return url.toString();
  }

  function scheduleRemoteSync() {
    if (isRestoringRemote || location.protocol === 'file:') return;
    clearTimeout(remoteSyncTimer);
    remoteSyncTimer = setTimeout(() => {
      syncRemoteState().catch(() => {});
    }, 600);
  }

  async function syncRemoteState(force = false) {
    if (location.protocol === 'file:') return null;
    clearTimeout(remoteSyncTimer);
    if (remoteSyncPromise) {
      if (!force) return remoteSyncPromise;
      await remoteSyncPromise.catch(() => null);
    }
    remoteSyncPromise = (async () => {
      const body = await requestProfile(`${PROFILE_ENDPOINT}?action=state`, {
        method: 'PATCH',
        body: JSON.stringify({ state: remoteStatePayload() })
      });
      if (body.profile?.identityId) {
        state.linkedAccount = {
          identityId: body.profile.identityId,
          email: body.profile.identityEmail || body.profile.email || ''
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        renderSettings();
      }
      return body.profile;
    })();
    try {
      return await remoteSyncPromise;
    } finally {
      remoteSyncPromise = null;
    }
  }

  async function fetchRemoteProfile() {
    const body = await requestProfile(`${PROFILE_ENDPOINT}?action=profile`);
    return body.profile || null;
  }

  async function restoreWholegrainProfile(restoreToken) {
    const body = await requestProfile(`${PROFILE_ENDPOINT}?action=restore-wholegrain-profile`, {
      method: 'POST',
      body: JSON.stringify({ restoreToken })
    });
    return body.profile;
  }

  async function requestProfile(url, init = {}) {
    const headers = new Headers(init.headers);
    headers.set('content-type', 'application/json');
    headers.set('x-nom-client-id', getLocalClientId());
    const response = await fetch(url, { ...init, headers, cache: 'no-store' });
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new Error(body?.error || 'Nom sync is unavailable.');
    }
    return response.json();
  }

  function remoteStatePayload() {
    const { linkedAccount, ...payload } = state;
    return payload;
  }

  function getLocalClientId() {
    const current = localStorage.getItem(CLIENT_ID_KEY);
    if (current) {
      writeLocalClientCookie(current);
      return current;
    }
    const cookieId = readLocalClientCookie();
    if (cookieId) {
      localStorage.setItem(CLIENT_ID_KEY, cookieId);
      return cookieId;
    }
    const next = `local-${crypto.randomUUID()}`;
    setLocalClientId(next);
    return next;
  }

  function setLocalClientId(id) {
    localStorage.setItem(CLIENT_ID_KEY, id);
    writeLocalClientCookie(id);
  }

  function readLocalClientCookie() {
    const prefix = `${CLIENT_COOKIE}=`;
    const value = document.cookie
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(prefix))
      ?.slice(prefix.length);
    if (!value) return null;
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }

  function writeLocalClientCookie(id) {
    document.cookie = `${CLIENT_COOKIE}=${encodeURIComponent(id)}; Max-Age=${CLIENT_COOKIE_MAX_AGE}; Path=/; SameSite=Lax`;
  }

  function toggleDarkMode() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
    renderSettings();
  }

  function applyTheme() {
    document.body.classList.toggle('dark', state.theme === 'dark');
    document.body.classList.toggle('light', state.theme !== 'dark');
  }

  function stepInput(button, step) {
    const input = $(button.dataset.target);
    if (!input) return;
    const value = Math.max(0, numberValue(input.value, 0) + step);
    input.value = niceQty(value);
  }

  function openModal(id) {
    const modal = typeof id === 'string' ? document.getElementById(id) : id;
    if (!modal) return;
    modal.classList.add('open');
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('open');
  }

  function sorted(list) {
    return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.name || a.title).localeCompare(String(b.name || b.title)));
  }

  function findItem(id) {
    return state.items.find((item) => item.id === id);
  }

  function findRecipe(id) {
    return state.recipes.find((recipe) => recipe.id === id);
  }

  function fuzzySearch(query, entries) {
    const q = normalize(query);
    return entries
      .map((entry) => {
        const n = normalize(entry.name);
        let score = n.includes(q) ? 100 - n.indexOf(q) : 0;
        let qi = 0;
        for (const ch of n) if (ch === q[qi]) qi += 1;
        score += qi * 5;
        return { ...entry, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }

  function guessEmoji(name) {
    const n = normalize(name);
    if (n.includes('noodle') || n.includes('pasta')) return '🍜';
    if (n.includes('wrap') || n.includes('bread')) return '🥪';
    if (n.includes('milk')) return '🥛';
    if (n.includes('lemon')) return '🍋';
    if (n.includes('spinach') || n.includes('salad')) return '🥬';
    if (n.includes('tomato')) return '🍅';
    if (n.includes('carrot')) return '🥕';
    if (n.includes('oat')) return '🥣';
    if (n.includes('berry')) return '🫐';
    if (n.includes('peanut')) return '🥜';
    if (n.includes('lentil') || n.includes('dahl')) return '🍲';
    return '🥕';
  }

  function attachReorder(grid, collectionName) {
    if (!grid || grid.dataset.reorderAttached === collectionName) return;
    grid.dataset.reorderAttached = collectionName;
    let dragged = null;
    let placeholder = null;
    let startX = 0;
    let startY = 0;

    grid.addEventListener('pointerdown', (event) => {
      const handle = event.target.closest('.card-drag-handle');
      if (!handle) return;
      const card = handle.closest('.draggable');
      if (!card) return;
      event.preventDefault();
      startX = event.clientX;
      startY = event.clientY;
      begin(card, event);
    });

    function begin(card, downEvent) {
      const cardRect = card.getBoundingClientRect();
      dragged = card;
      placeholder = document.createElement('div');
      placeholder.className = 'drag-placeholder';
      placeholder.style.height = `${cardRect.height}px`;
      card.after(placeholder);
      dragged.classList.add('dragging');
      dragged.style.position = 'fixed';
      dragged.style.left = `${cardRect.left}px`;
      dragged.style.top = `${cardRect.top}px`;
      dragged.style.width = `${cardRect.width}px`;
      dragged.style.height = `${cardRect.height}px`;
      try {
        downEvent.pointerId && card.setPointerCapture(downEvent.pointerId);
      } catch {}

      const move = (event) => {
        if (!dragged) return;
        event.preventDefault();
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        dragged.style.transform = `translate(${dx}px, ${dy}px) scale(1.03)`;
        movePlaceholder(event.clientX, event.clientY);
      };

      const up = () => {
        if (!dragged || !placeholder) return;
        dragged.classList.remove('dragging');
        dragged.style.transform = '';
        dragged.style.position = '';
        dragged.style.left = '';
        dragged.style.top = '';
        dragged.style.width = '';
        dragged.style.height = '';
        placeholder.before(dragged);
        placeholder.remove();
        dragged = null;
        placeholder = null;
        updateOrder(grid, collectionName);
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
      };

      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    }

    function movePlaceholder(x, y) {
      if (!placeholder) return;
      const siblings = $$('.draggable:not(.dragging)', grid);
      const insertionIndex = gridInsertionIndex(grid, siblings.length + 1, x, y);
      const logicalChildren = Array.from(grid.children).filter((child) => child !== dragged);
      const currentIndex = logicalChildren.indexOf(placeholder);
      if (insertionIndex === currentIndex || insertionIndex === currentIndex + 1) return;
      const nextSibling = logicalChildren.filter((child) => child !== placeholder)[insertionIndex] || null;
      animateGridMove(grid, () => grid.insertBefore(placeholder, nextSibling));
    }
  }

  function gridInsertionIndex(grid, slotCount, x, y) {
    const rect = grid.getBoundingClientRect();
    const style = getComputedStyle(grid);
    const columns = style.display === 'grid'
      ? Math.max(1, style.gridTemplateColumns.split(' ').filter(Boolean).length)
      : 1;
    const columnGap = Number.parseFloat(style.columnGap) || 0;
    const rowGap = Number.parseFloat(style.rowGap) || Number.parseFloat(style.gap) || 0;
    const referenceCard = grid.querySelector('.drag-placeholder, .draggable:not(.dragging)');
    const referenceRect = referenceCard?.getBoundingClientRect();
    const slotWidth = columns > 1 ? (rect.width - columnGap * (columns - 1)) / columns : rect.width;
    const slotHeight = referenceRect?.height || 1;
    const colStride = slotWidth + columnGap;
    const rowStride = slotHeight + rowGap;
    const rawCol = columns > 1 ? Math.round((x - rect.left - slotWidth / 2) / colStride) : 0;
    const rawRow = Math.round((y - rect.top - slotHeight / 2) / rowStride);
    const col = clamp(rawCol, 0, columns - 1);
    const row = clamp(rawRow, 0, Math.ceil(slotCount / columns) - 1);
    return clamp(row * columns + col, 0, slotCount - 1);
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function animateGridMove(grid, change) {
    const cards = $$('.draggable:not(.dragging), .drag-placeholder', grid);
    const first = new Map(cards.map((card) => [card, card.getBoundingClientRect()]));
    change();
    cards.forEach((card) => {
      const start = first.get(card);
      if (!start) return;
      const end = card.getBoundingClientRect();
      const dx = start.left - end.left;
      const dy = start.top - end.top;
      if (!dx && !dy) return;
      card.style.transition = 'none';
      card.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        card.style.transition = 'transform .16s ease';
        card.style.transform = '';
      });
      window.setTimeout(() => {
        card.style.transition = '';
      }, 180);
    });
  }

  function updateOrder(grid, collectionName) {
    const collection = state[collectionName];
    $$('.draggable', grid).forEach((card, index) => {
      const entry = collection.find((item) => item.id === card.dataset.id);
      if (entry) entry.order = index;
    });
    saveState();
    renderRecipes();
    renderItems();
  }

  function toast(message) {
    let node = $('.toast');
    if (!node) {
      node = document.createElement('div');
      node.className = 'toast';
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(node._timer);
    node._timer = setTimeout(() => node.classList.remove('show'), 2200);
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    }
  }
})();
