/* ==========================================================================
   CS2 Loadout Maker — app logic
   ========================================================================== */

const STORAGE_KEY = 'csgo-loadout-maker-state-v1';

const state = {
  budget: 0,
  team: 'CT',
  currentCat: 'pistols',
  currentGun: {
    pistols: 'usp_s',
    smgs: 'mp9',
    heavy: 'nova',
    rifles: 'm4a1s',
    knife: 'karambit',
    gloves: 'sportgloves',
  },
  sortMode: 'low-high',
  loadout: {}, // { [cat]: { gunId, gunName, skinName, rarity, wear, price } }
};

function fmt(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtCompact(n) {
  return '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) { /* storage unavailable, ignore */ }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    if (!saved.budget) return false;
    Object.assign(state, saved);
    return true;
  } catch (e) {
    return false;
  }
}

function totalSpent() {
  return Object.values(state.loadout).reduce((sum, item) => sum + item.price, 0);
}

function remaining() {
  return state.budget - totalSpent();
}

function gunsForCat(cat) {
  return GUNS.filter((g) => g.cat === cat && (cat === 'knife' || cat === 'gloves' || g.team === 'BOTH' || g.team === state.team));
}

/* ===================== Rendering ===================== */

function renderHud() {
  document.getElementById('hud-budget').textContent = fmt(state.budget);
  document.getElementById('hud-spent').textContent = fmt(totalSpent());
  const remEl = document.getElementById('hud-remaining');
  const rem = remaining();
  remEl.textContent = fmt(rem);
  remEl.classList.toggle('low', rem < state.budget * 0.1);
}

function renderCatTabs() {
  const nav = document.getElementById('cat-tabs');
  nav.innerHTML = '';
  CATEGORIES.forEach((c) => {
    const btn = document.createElement('button');
    btn.textContent = c.label;
    btn.className = c.id === state.currentCat ? 'active' : '';
    btn.addEventListener('click', () => {
      state.currentCat = c.id;
      renderAll();
    });
    nav.appendChild(btn);
  });
}

function renderGunTabs() {
  const wrap = document.getElementById('gun-tabs');
  wrap.innerHTML = '';
  const guns = gunsForCat(state.currentCat);
  // Keep current selection valid for this team/category
  if (!guns.find((g) => g.id === state.currentGun[state.currentCat])) {
    state.currentGun[state.currentCat] = guns[0].id;
  }
  guns.forEach((g) => {
    const btn = document.createElement('button');
    btn.className = 'gun-tab' + (g.id === state.currentGun[state.currentCat] ? ' active' : '');
    btn.innerHTML = g.name;
    const equipped = state.loadout[state.currentCat];
    if (equipped && equipped.gunId === g.id) {
      btn.innerHTML += '<span class="equip-dot" title="Equipped"></span>';
    }
    btn.addEventListener('click', () => {
      state.currentGun[state.currentCat] = g.id;
      renderGunTabs();
      renderSkinGrid();
    });
    wrap.appendChild(btn);
  });
}

function getSkinsForCurrentGun() {
  const gunId = state.currentGun[state.currentCat];
  return SKINS[gunId] || [];
}

// Returns the displayable price for a skin (best/cheapest-default wear:
// Field-Tested if available, else the first available wear; vanilla = its flat price).
function defaultPrice(s) {
  if (!s.wears) return s.prices.ONE;
  const w = s.wears.includes('FT') ? 'FT' : s.wears[0];
  return s.prices[w];
}

function applySort(list) {
  const mode = state.sortMode;
  const cfg = RANGE_CONFIG[state.currentCat];
  const advisory = document.getElementById('range-advisory');
  advisory.classList.add('hidden');
  advisory.classList.remove('warn');

  const real = list.filter((s) => s.name !== 'Vanilla (No Skin)');
  const vanillaItem = list.find((s) => s.name === 'Vanilla (No Skin)');

  let sorted;
  if (mode === 'low-high') {
    sorted = [...real].sort((a, b) => defaultPrice(a) - defaultPrice(b));
  } else if (mode === 'high-low') {
    sorted = [...real].sort((a, b) => defaultPrice(b) - defaultPrice(a));
  } else if (mode === 'rarity') {
    const order = ['gold', 'contraband', 'covert', 'classified', 'restricted', 'milspec', 'industrial', 'consumer'];
    sorted = [...real].sort((a, b) => order.indexOf(a.rarity) - order.indexOf(b.rarity) || defaultPrice(b) - defaultPrice(a));
  } else if (mode === 'budget-range') {
    if (!state.budget || state.budget < cfg.minBudget) {
      sorted = [...real].sort((a, b) => defaultPrice(a) - defaultPrice(b));
      advisory.textContent = state.budget
        ? `Buying a ${cfg.label} is not recommended with a $${state.budget.toLocaleString()} budget — showing the cheapest options first instead.`
        : `Set a budget to see price-range suggestions.`;
      advisory.classList.add('warn');
      advisory.classList.remove('hidden');
    } else {
      const low = state.budget * cfg.lowMult;
      const high = state.budget * cfg.highMult;
      let windowed = real.filter((s) => defaultPrice(s) >= low && defaultPrice(s) <= high);
      if (windowed.length === 0) {
        const mid = (low + high) / 2;
        windowed = [...real].sort((a, b) => Math.abs(defaultPrice(a) - mid) - Math.abs(defaultPrice(b) - mid)).slice(0, 6);
        advisory.textContent = `No ${cfg.label} skins fall exactly within ${fmtCompact(low)}–${fmtCompact(high)} for this budget. Showing the closest matches instead.`;
      } else {
        advisory.textContent = `Showing ${cfg.label} skins in the ${fmtCompact(low)}–${fmtCompact(high)} range for a ${fmtCompact(state.budget)} budget.`;
      }
      advisory.classList.remove('hidden');
      sorted = windowed.sort((a, b) => defaultPrice(a) - defaultPrice(b));
    }
  } else {
    sorted = [...real];
  }

  return vanillaItem ? [vanillaItem, ...sorted] : sorted;
}

function renderSkinGrid() {
  const grid = document.getElementById('skin-grid');
  grid.innerHTML = '';
  const gunId = state.currentGun[state.currentCat];
  const skins = applySort(getSkinsForCurrentGun());
  const equipped = state.loadout[state.currentCat];

  skins.forEach((s) => {
    const card = document.createElement('div');
    const isVanilla = !s.wears;
    const isEquipped = equipped && equipped.gunId === gunId && equipped.skinName === s.name;
    card.className = 'skin-card' + (isEquipped ? ' equipped' : '');
    card.style.borderLeftColor = RARITY_COLORS[s.rarity];

    let selectedWear = isVanilla ? null : (s.wears.includes('FT') ? 'FT' : s.wears[0]);
    if (isEquipped && equipped.wear) selectedWear = equipped.wear;

    const nameEl = document.createElement('div');
    nameEl.className = 'skin-name';
    nameEl.textContent = s.name;
    card.appendChild(nameEl);

    const rarityEl = document.createElement('div');
    rarityEl.className = 'rarity-tag';
    rarityEl.style.color = RARITY_COLORS[s.rarity];
    rarityEl.textContent = RARITY_LABELS[s.rarity];
    card.appendChild(rarityEl);

    if (!isVanilla) {
      const wearRow = document.createElement('div');
      wearRow.className = 'wear-row';
      WEAR_ORDER.forEach((w) => {
        const wBtn = document.createElement('button');
        wBtn.className = 'wear-btn' + (w === selectedWear ? ' active' : '');
        wBtn.textContent = w;
        wBtn.title = WEAR_LABELS[w];
        wBtn.disabled = !s.wears.includes(w);
        wBtn.addEventListener('click', () => {
          selectedWear = w;
          updateCard();
        });
        wearRow.appendChild(wBtn);
      });
      card.appendChild(wearRow);
    }

    const priceEl = document.createElement('div');
    priceEl.className = 'skin-price';
    card.appendChild(priceEl);

    const buyBtn = document.createElement('button');
    buyBtn.className = 'equip-btn';
    card.appendChild(buyBtn);

    function updateCard() {
      const price = isVanilla ? s.prices.ONE : s.prices[selectedWear];
      priceEl.textContent = isVanilla ? 'Free (Stock)' : fmt(price);
      const affordable = price <= remaining() + (isEquipped ? equipped.price : 0);
      priceEl.classList.toggle('unaffordable', !affordable && !isVanilla);

      card.querySelectorAll('.wear-btn').forEach((b) => {
        b.classList.toggle('active', b.textContent === selectedWear);
      });

      const nowEquipped = equipped && equipped.gunId === gunId && equipped.skinName === s.name && equipped.wear === selectedWear;
      buyBtn.textContent = nowEquipped ? 'EQUIPPED ✓' : (isVanilla ? 'EQUIP (FREE)' : 'EQUIP');
      buyBtn.classList.toggle('is-equipped', nowEquipped);
      buyBtn.disabled = nowEquipped || (!affordable && !isVanilla);
    }

    buyBtn.addEventListener('click', () => {
      equipSkin(gunId, s, selectedWear, isVanilla ? s.prices.ONE : s.prices[selectedWear]);
    });

    updateCard();
    grid.appendChild(card);
  });
}

function equipSkin(gunId, s, wear, price) {
  const gun = GUNS.find((g) => g.id === gunId);
  state.loadout[state.currentCat] = {
    gunId,
    gunName: gun.name,
    skinName: s.name,
    rarity: s.rarity,
    wear,
    price,
  };
  saveState();
  renderAll();
}

function unequip(cat) {
  delete state.loadout[cat];
  saveState();
  renderAll();
}

function renderLoadoutPanel() {
  const list = document.getElementById('loadout-list');
  list.innerHTML = '';
  CATEGORIES.forEach((c) => {
    const item = state.loadout[c.id];
    const row = document.createElement('div');
    if (!item) {
      row.className = 'loadout-item empty';
      row.textContent = `${c.label}: nothing equipped`;
      list.appendChild(row);
      return;
    }
    row.className = 'loadout-item';
    row.style.borderLeftColor = RARITY_COLORS[item.rarity];
    row.innerHTML = `
      <div class="li-cat">${c.label}</div>
      <div class="li-name">${item.gunName} | ${item.skinName.split('|')[1] ? item.skinName.split('|')[1].trim() : item.skinName}</div>
      <div class="li-meta">
        <span>${item.wear ? WEAR_LABELS[item.wear] : 'Stock'}</span>
        <span class="li-price">${item.price ? fmt(item.price) : 'Free'}</span>
      </div>
    `;
    const removeBtn = document.createElement('button');
    removeBtn.className = 'li-remove';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => unequip(c.id));
    row.appendChild(removeBtn);
    list.appendChild(row);
  });

  document.getElementById('loadout-total').textContent = fmt(totalSpent());
}

function renderRangeInfoTooltip() {
  const cfg = RANGE_CONFIG[state.currentCat];
  const icon = document.getElementById('range-info-icon');
  icon.title = `Price Range mode shows ${cfg.label} skins priced between ${Math.round(cfg.lowMult * 100)}%–${Math.round(cfg.highMult * 100)}% of your total budget. Below a $${cfg.minBudget} budget for this slot, it switches to cheapest-first with an advisory instead.`;
}

function renderAll() {
  renderHud();
  renderCatTabs();
  renderGunTabs();
  renderRangeInfoTooltip();
  renderSkinGrid();
  renderLoadoutPanel();
}

/* ===================== Events ===================== */

function initEvents() {
  document.getElementById('start-btn').addEventListener('click', () => {
    const val = parseFloat(document.getElementById('budget-input').value);
    if (!val || val <= 0) {
      document.getElementById('budget-input').focus();
      return;
    }
    state.budget = val;
    state.loadout = {};
    saveState();
    showBuyScreen();
  });

  document.getElementById('budget-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('start-btn').click();
  });

  document.getElementById('reset-btn').addEventListener('click', () => {
    if (!confirm('Start over? This clears your current budget and loadout.')) return;
    state.budget = 0;
    state.loadout = {};
    localStorage.removeItem(STORAGE_KEY);
    document.getElementById('start-screen').classList.add('active');
    document.getElementById('buy-screen').classList.remove('active');
  });

  document.querySelectorAll('.team-toggle button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.team = btn.dataset.team;
      document.querySelectorAll('.team-toggle button').forEach((b) => b.classList.toggle('active', b === btn));
      renderGunTabs();
      renderSkinGrid();
    });
  });

  document.getElementById('sort-select').addEventListener('change', (e) => {
    state.sortMode = e.target.value;
    renderSkinGrid();
  });
}

function showBuyScreen() {
  document.getElementById('start-screen').classList.remove('active');
  document.getElementById('buy-screen').classList.add('active');
  renderAll();
}

function init() {
  initEvents();
  if (loadState() && state.budget > 0) {
    document.getElementById('budget-input').value = state.budget;
    document.getElementById('sort-select').value = state.sortMode;
    document.querySelectorAll('.team-toggle button').forEach((b) => b.classList.toggle('active', b.dataset.team === state.team));
    showBuyScreen();
  }
}

init();
