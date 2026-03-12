// ─── Auth Helpers ────────────────────────────────────────────────
const Auth = {
  getToken: () => localStorage.getItem('token'),
  getUser: () => {
    try { return JSON.parse(localStorage.getItem('user')); }
    catch { return null; }
  },
  setSession: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },
  clearSession: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  isLoggedIn: () => !!localStorage.getItem('token'),
};

// ─── Fingerprint (anti-spam sem login) ───────────────────────────
// Gera um ID único por browser, guardado no localStorage
const Fingerprint = {
  get() {
    let fp = localStorage.getItem('_fp');
    if (!fp) {
      fp = 'fp_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      localStorage.setItem('_fp', fp);
    }
    return fp;
  },
  // Conjunto de IDs já curtidos neste browser
  likedSet() {
    try { return new Set(JSON.parse(localStorage.getItem('_liked') || '[]')); }
    catch { return new Set(); }
  },
  saveLiked(set) {
    localStorage.setItem('_liked', JSON.stringify([...set]));
  },
};


function showToast(message, type = 'default') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✓', error: '✕', default: 'ℹ' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || icons.default}</span> ${message}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

// ─── API ──────────────────────────────────────────────────────────
const API = {
  base: '/api',
  headers(isFormData) {
    const h = {};
    if (Auth.isLoggedIn()) h['Authorization'] = `Bearer ${Auth.getToken()}`;
    if (!isFormData) h['Content-Type'] = 'application/json';
    return h;
  },
  async get(endpoint) {
    const res = await fetch(`${this.base}${endpoint}`, { headers: this.headers() });
    return res.json();
  },
  async post(endpoint, data, isFormData = false) {
    const res = await fetch(`${this.base}${endpoint}`, {
      method: 'POST', headers: this.headers(isFormData),
      body: isFormData ? data : JSON.stringify(data),
    });
    return res.json();
  },
  async put(endpoint, data, isFormData = false) {
    const res = await fetch(`${this.base}${endpoint}`, {
      method: 'PUT', headers: this.headers(isFormData),
      body: isFormData ? data : JSON.stringify(data),
    });
    return res.json();
  },
  async delete(endpoint) {
    const res = await fetch(`${this.base}${endpoint}`, {
      method: 'DELETE', headers: this.headers(),
    });
    return res.json();
  },
};

// ─── Navbar ───────────────────────────────────────────────────────
function renderNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const user = Auth.getUser();
  const isLoggedIn = Auth.isLoggedIn();
  navbar.innerHTML = `
    <div class="nav-inner">
      <a href="/" class="nav-logo">
        <span class="nav-logo-paw">🐾</span>
        AdotaPet
      </a>
      <ul class="nav-links">
        <li><a href="/#animais">Animais</a></li>
        <li><a href="/#historias">Histórias</a></li>
        ${isLoggedIn ? `<li><a href="/meus-animais">Meus Animais</a></li>` : ''}
      </ul>
      <div class="nav-actions nav-actions-desktop">
        ${isLoggedIn
          ? `<a href="/cadastrar-animal" class="btn btn-outline btn-sm">+ Cadastrar</a>
             <button class="btn btn-dark btn-sm" onclick="logout()">Sair</button>`
          : `<a href="/login" class="btn btn-outline btn-sm">Entrar</a>
             <a href="/register" class="btn btn-dark btn-sm">Criar conta</a>`
        }
      </div>
      <button class="nav-hamburger" id="nav-hamburger" aria-label="Menu" onclick="toggleMobileMenu()">
        <span></span><span></span><span></span>
      </button>
    </div>
    <!-- Mobile Drawer -->
    <div class="nav-mobile-overlay" id="nav-mobile-overlay" onclick="closeMobileMenu()"></div>
    <div class="nav-drawer" id="nav-drawer">
      <div class="nav-drawer-header">
        <span class="nav-logo" style="text-decoration:none;">
          <span class="nav-logo-paw">🐾</span> AdotaPet
        </span>
        <button class="nav-drawer-close" onclick="closeMobileMenu()">✕</button>
      </div>
      ${isLoggedIn ? `<div class="nav-drawer-user">Olá, <strong>${user?.name?.split(' ')[0] || 'Amigo'}</strong> 👋</div>` : ''}
      <ul class="nav-drawer-links">
        <li><a href="/#animais" onclick="closeMobileMenu()">🐾 Animais disponíveis</a></li>
        <li><a href="/#historias" onclick="closeMobileMenu()">❤️ Histórias de adoção</a></li>
        ${isLoggedIn ? `
        <li class="nav-drawer-divider"></li>
        <li><a href="/meus-animais" onclick="closeMobileMenu()">📋 Meus Animais</a></li>
        <li><a href="/cadastrar-animal" onclick="closeMobileMenu()">➕ Cadastrar Animal</a></li>
        ` : ''}
      </ul>
      <div class="nav-drawer-actions">
        ${isLoggedIn
          ? `<button class="btn btn-outline btn-full" onclick="logout()">Sair da conta</button>`
          : `<a href="/login" class="btn btn-outline btn-full" style="text-align:center;margin-bottom:8px;">Entrar</a>
             <a href="/register" class="btn btn-dark btn-full" style="text-align:center;">Criar conta gratuita</a>`
        }
      </div>
    </div>`;
}

function toggleMobileMenu() {
  const drawer = document.getElementById('nav-drawer');
  const overlay = document.getElementById('nav-mobile-overlay');
  const hamburger = document.getElementById('nav-hamburger');
  const open = drawer.classList.toggle('open');
  overlay.classList.toggle('open', open);
  hamburger.classList.toggle('active', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

function closeMobileMenu() {
  const drawer = document.getElementById('nav-drawer');
  const overlay = document.getElementById('nav-mobile-overlay');
  const hamburger = document.getElementById('nav-hamburger');
  drawer.classList.remove('open');
  overlay.classList.remove('open');
  hamburger?.classList.remove('active');
  document.body.style.overflow = '';
}

function logout() {
  Auth.clearSession();
  showToast('Você saiu da conta.', 'default');
  setTimeout(() => (window.location.href = '/'), 800);
}

// ─── Home Page ────────────────────────────────────────────────────
async function initHomePage() {
  renderNavbar();
  // Update CTAs based on login state
  const baCta = document.getElementById('ba-cta');
  if (baCta && Auth.isLoggedIn()) { baCta.href = '/cadastrar-animal'; baCta.textContent = '+ Cadastrar Animal'; }
  await Promise.all([loadAnimals(), loadAdoptedAnimals()]);
}

async function loadAnimals() {
  const grid = document.getElementById('animals-grid');
  const counter = document.getElementById('animals-count');
  if (!grid) return;

  grid.innerHTML = Array(6).fill('').map(() => `
    <div class="skeleton-card">
      <div class="skeleton skeleton-img"></div>
      <div class="skeleton-body">
        <div class="skeleton skeleton-line w-60"></div>
        <div class="skeleton skeleton-line w-80"></div>
        <div class="skeleton skeleton-line w-40"></div>
        <div class="skeleton skeleton-btn"></div>
      </div>
    </div>`).join('');

  try {
    const data = await API.get('/animals');
    if (counter) counter.textContent = data.count || 0;
    if (!data.success || !data.data.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">🐾</span>
          <h3 class="empty-title">Nenhum animal disponível no momento</h3>
          <p class="empty-subtitle">Seja o primeiro a ajudar um animalzinho a encontrar um lar!</p>
        </div>`;
      return;
    }
    grid.innerHTML = data.data.map((a, i) => renderAnimalCard(a, i)).join('');
  } catch {
    grid.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">😕</span>
        <h3 class="empty-title">Erro ao carregar animais</h3>
        <p class="empty-subtitle">Verifique sua conexão e tente novamente.</p>
      </div>`;
  }
}

// ─── Adopted Animals ──────────────────────────────────────────────
async function loadAdoptedAnimals() {
  const grid = document.getElementById('adopted-grid');
  const counter = document.getElementById('adopted-count');
  const section = document.getElementById('historias');
  if (!grid) return;

  try {
    const data = await API.get('/animals/adopted');
    if (counter) counter.textContent = data.count || 0;

    if (!data.success || !data.data.length) {
      // Hide section entirely if no stories yet
      if (section) section.style.display = 'none';
      return;
    }

    if (section) section.style.display = '';
    grid.innerHTML = data.data.map((a, i) => renderAdoptedCard(a, i)).join('');
  } catch {
    if (section) section.style.display = 'none';
  }
}

function renderAdoptedCard(animal, index) {
  const adoptedDate = animal.adoptedAt
    ? new Date(animal.adoptedAt).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    : '';
  const message = animal.adopteeMessage
    ? `"${animal.adopteeMessage}"`
    : `${animal.name} encontrou um lar cheio de amor! 🏠`;
  const adopterLabel = animal.adopterName ? `por ${animal.adopterName}` : `via ${animal.createdBy?.name || 'AdotaPet'}`;

  return `
    <div class="adopted-card" style="animation-delay:${index * 0.08}s">
      <div class="ba-wrap">
        <!-- Before -->
        <div class="ba-before">
          <img src="${animal.imageUrl}" alt="${animal.name} antes" loading="lazy" />
        </div>
        <!-- After -->
        <div class="ba-after">
          <img src="${animal.afterImageUrl}" alt="${animal.name} depois" loading="lazy" />
        </div>
        <!-- Divider sweep line -->
        <div class="ba-divider"></div>
        <!-- Labels -->
        <span class="ba-label ba-label-before">Antes</span>
        <span class="ba-label ba-label-after">Depois ✨</span>
        <!-- Hover hint -->
        <span class="ba-hint">👆 Passe o mouse</span>
        <!-- Adopted badge -->
        <span class="adopted-badge">❤️ Adotado</span>
      </div>
      <div class="adopted-body">
        <h3 class="adopted-name">${animal.name}</h3>
        <p class="adopted-message">${message}</p>
        <div class="adopted-footer">
          <span class="adopted-by">🏠 ${adopterLabel}</span>
          ${adoptedDate ? `<span class="adopted-date">${adoptedDate}</span>` : ''}
        </div>
      </div>
    </div>`;
}

function renderAnimalCard(animal, index) {
  const ageIcons = { filhote: '🍼', jovem: '⚡', adulto: '🏠' };
  const safeData = encodeURIComponent(JSON.stringify(animal));
  const liked = Fingerprint.likedSet().has(animal._id);
  const likes = animal.likesCount || 0;
  const clicks = animal.adoptionClicks || 0;

  return `
    <article class="animal-card" style="animation-delay:${index * 0.07}s" id="card-${animal._id}">
      <div class="card-image-wrap" onclick="openAnimalDetail(decodeURIComponent('${safeData}'))">
        <img src="${animal.imageUrl}" alt="${animal.name}" loading="lazy" />
        <span class="card-age-badge">${ageIcons[animal.age] || '🐾'} ${animal.age}</span>
      </div>
      <div class="card-body">
        <h3 class="card-name" style="cursor:pointer;" onclick="openAnimalDetail(decodeURIComponent('${safeData}'))">${animal.name}</h3>
        <p class="card-description">${animal.description}</p>

        <!-- Engajamento -->
        <div class="card-engagement">
          <button
            class="like-btn ${liked ? 'liked' : ''}"
            id="like-btn-${animal._id}"
            onclick="handleLike('${animal._id}', event)"
            title="${liked ? 'Descurtir' : 'Curtir'}"
          >
            <span class="heart">${liked ? '❤️' : '🤍'}</span>
            <span class="like-count" id="like-count-${animal._id}">${likes}</span>
          </button>
          <span class="click-counter" title="Pessoas que clicaram em Quero Adotar">
            <span class="phone-icon">📲</span>
            <span id="click-count-${animal._id}">${clicks}</span> interesse${clicks !== 1 ? 's' : ''}
          </span>
        </div>

        <div class="card-meta">
          <span>👤</span>
          Cadastrado por <strong>${animal.createdBy?.name || 'Usuário'}</strong>
        </div>
        <button class="btn-adopt" onclick="openAnimalDetail(decodeURIComponent('${safeData}'))">
          🐾 Clique para adotar
        </button>
      </div>
    </article>`;
}

// ─── Like handler ─────────────────────────────────────────────────
async function handleLike(id, e) {
  e.stopPropagation();
  const btn = document.getElementById(`like-btn-${id}`);
  const countEl = document.getElementById(`like-count-${id}`);
  if (!btn || btn.disabled) return;

  // Animação imediata (optimistic UI)
  btn.disabled = true;
  btn.classList.add('pop');
  setTimeout(() => btn.classList.remove('pop'), 400);

  const liked = Fingerprint.likedSet();
  const wasLiked = liked.has(id);

  // Atualiza UI otimisticamente
  const currentCount = parseInt(countEl.textContent) || 0;
  if (wasLiked) {
    liked.delete(id);
    btn.classList.remove('liked');
    btn.querySelector('.heart').textContent = '🤍';
    countEl.textContent = Math.max(0, currentCount - 1);
  } else {
    liked.add(id);
    btn.classList.add('liked');
    btn.querySelector('.heart').textContent = '❤️';
    countEl.textContent = currentCount + 1;
  }
  Fingerprint.saveLiked(liked);

  // Confirma no servidor
  try {
    const res = await fetch(`/api/animals/${id}/like`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fingerprint: Fingerprint.get() }),
    });
    const data = await res.json();
    if (data.success) {
      // Sincroniza com valor real do servidor
      countEl.textContent = data.likesCount;
    }
  } catch {
    // Reverte se falhar
    if (wasLiked) { liked.add(id); btn.classList.add('liked'); btn.querySelector('.heart').textContent = '❤️'; }
    else          { liked.delete(id); btn.classList.remove('liked'); btn.querySelector('.heart').textContent = '🤍'; }
    Fingerprint.saveLiked(liked);
    countEl.textContent = currentCount;
  } finally {
    btn.disabled = false;
  }
}

// ─── Animal Detail Modal ──────────────────────────────────────────
function openAnimalDetail(jsonStr) {
  const animal = JSON.parse(jsonStr);
  const ageIcons = { filhote: '🍼', jovem: '⚡', adulto: '🏠' };
  const phone = animal.createdBy?.phone?.replace(/\D/g, '') || '';
  const message = encodeURIComponent(`Olá! Tenho interesse em adotar o animal ${animal.name}. Poderia me dar mais informações?`);
  const whatsappUrl = `https://wa.me/${phone}?text=${message}`;
  const date = new Date(animal.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  // Remove existing
  const existing = document.getElementById('detail-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.className = 'detail-overlay';
  overlay.id = 'detail-overlay';
  overlay.innerHTML = `
    <div class="detail-modal" role="dialog" aria-modal="true" aria-label="${animal.name}">
      <div class="detail-image-wrap">
        <img src="${animal.imageUrl}" alt="${animal.name}" />
        <button class="detail-close" onclick="closeAnimalDetail(event)" title="Fechar">✕</button>
        <span class="detail-age-badge">${ageIcons[animal.age] || '🐾'} ${animal.age}</span>
      </div>
      <div class="detail-body">
        <h2 class="detail-name">${animal.name}</h2>
        <p class="detail-description">${animal.description}</p>
        <div class="detail-divider"></div>
        <div class="detail-info-row">
          <span>👤</span> Cadastrado por <strong>${animal.createdBy?.name || 'Usuário'}</strong>
        </div>
        <div class="detail-info-row">
          <span>📅</span> Publicado em <strong>${date}</strong>
        </div>
        <div class="detail-info-row">
          <span>📍</span> Disponível para adoção
        </div>
        <div class="detail-divider"></div>
        <div class="detail-actions">
          <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp" onclick="registerAdoptionClick('${animal._id}')">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
            Quero Adotar
          </a>
          <button class="btn-share" onclick="shareAnimal('${animal.name}', window.location.href)">
            🔗 Compartilhar
          </button>
        </div>
      </div>
    </div>`;

  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  // Close on backdrop click
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeAnimalDetail();
  });

  // Close on Escape
  document.addEventListener('keydown', handleDetailEsc);
}

function closeAnimalDetail(e) {
  if (e) e.stopPropagation();
  const overlay = document.getElementById('detail-overlay');
  if (overlay) {
    overlay.style.animation = 'fadeOut 0.2s ease forwards';
    setTimeout(() => { overlay.remove(); document.body.style.overflow = ''; }, 180);
  }
  document.removeEventListener('keydown', handleDetailEsc);
}

function handleDetailEsc(e) {
  if (e.key === 'Escape') closeAnimalDetail();
}

function shareAnimal(name, url) {
  if (navigator.share) {
    navigator.share({ title: `Adote o ${name}!`, text: `Conheça o ${name} e dê um lar a esse animal incrível!`, url });
  } else {
    navigator.clipboard.writeText(url).then(() => showToast('Link copiado! 🔗', 'success'));
  }
}

// ─── Registrar clique em "Quero Adotar" ──────────────────────────
async function registerAdoptionClick(id) {
  try {
    const res = await fetch(`/api/animals/${id}/click`, { method: 'PATCH' });
    const data = await res.json();
    if (data.success) {
      // Atualiza o contador no card se ele estiver visível
      const el = document.getElementById(`click-count-${id}`);
      if (el) {
        el.textContent = data.adoptionClicks;
        // Atualiza o texto do label
        const parent = el.parentElement;
        if (parent) parent.lastChild.textContent = ` interesse${data.adoptionClicks !== 1 ? 's' : ''}`;
      }
    }
  } catch { /* silencia — não crítico */ }
}

// ─── Meus Animais Page ────────────────────────────────────────────
async function initMeusAnimaisPage() {
  renderNavbar();
  if (!Auth.isLoggedIn()) { window.location.href = '/login'; return; }
  await loadMyAnimals();
}

async function loadMyAnimals() {
  const grid = document.getElementById('my-animals-grid');
  const totalEl = document.getElementById('my-total');
  if (!grid) return;

  grid.innerHTML = Array(3).fill('').map(() => `
    <div class="skeleton-card">
      <div class="skeleton skeleton-img"></div>
      <div class="skeleton-body">
        <div class="skeleton skeleton-line w-60"></div>
        <div class="skeleton skeleton-line w-80"></div>
        <div class="skeleton skeleton-btn"></div>
      </div>
    </div>`).join('');

  try {
    const data = await API.get('/animals/my');
    if (totalEl) totalEl.textContent = data.count || 0;

    if (!data.success || !data.data.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <span class="empty-icon">🐾</span>
          <h3 class="empty-title">Você ainda não cadastrou nenhum animal</h3>
          <p class="empty-subtitle">Que tal ajudar um animalzinho a encontrar um lar?</p>
          <a href="/cadastrar-animal" class="btn btn-blue" style="margin-top:20px;">+ Cadastrar Animal</a>
        </div>`;
      return;
    }
    grid.innerHTML = data.data.map((a, i) => renderMyAnimalCard(a, i)).join('');
  } catch {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><span class="empty-icon">😕</span><h3 class="empty-title">Erro ao carregar</h3></div>`;
  }
}

function renderMyAnimalCard(animal, index) {
  const ageIcons = { filhote: '🍼', jovem: '⚡', adulto: '🏠' };
  const date = new Date(animal.createdAt).toLocaleDateString('pt-BR');
  const isAdopted = animal.isAdopted;

  return `
    <div class="my-animal-card" style="animation-delay:${index * 0.07}s" id="my-card-${animal._id}">
      <div class="my-card-image" style="position:relative;">
        <img src="${isAdopted && animal.afterImageUrl ? animal.afterImageUrl : animal.imageUrl}" alt="${animal.name}" loading="lazy" />
        ${isAdopted ? `<span style="position:absolute;top:10px;left:10px;background:linear-gradient(135deg,#e74c3c,#c0392b);color:white;padding:4px 12px;border-radius:100px;font-size:0.72rem;font-weight:700;">❤️ Adotado</span>` : ''}
      </div>
      <div class="my-card-body">
        <h3 class="my-card-name">${animal.name}</h3>
        <p class="my-card-desc">${animal.description}</p>
        <span class="my-card-badge">${ageIcons[animal.age] || '🐾'} ${animal.age}</span>
        <span style="font-size:0.75rem;color:var(--ink3);margin-top:4px;">Cadastrado em ${date}</span>
        ${isAdopted && animal.adoptedAt ? `<span style="font-size:0.75rem;color:var(--green);font-weight:600;">✓ Adotado em ${new Date(animal.adoptedAt).toLocaleDateString('pt-BR')}</span>` : ''}
      </div>
      <div class="my-card-actions">
        ${!isAdopted ? `
          <button class="btn-mark-adopted" onclick="openAdoptModal(${JSON.stringify(animal).replace(/"/g, '&quot;')})">🏠 Adotado!</button>
          <button class="btn-edit" onclick="openEditModal(${JSON.stringify(animal).replace(/"/g, '&quot;')})">✏️</button>
        ` : ''}
        <button class="btn-delete" onclick="confirmDelete('${animal._id}', '${animal.name}')">🗑️</button>
      </div>
    </div>`;
}

// ─── Adopt Modal (marcar como adotado) ────────────────────────────
let adoptImageBlob = null;

function openAdoptModal(animal) {
  adoptImageBlob = null;
  const overlay = document.createElement('div');
  overlay.className = 'adopt-modal-overlay';
  overlay.id = 'adopt-modal-overlay';
  overlay.innerHTML = `
    <div class="adopt-modal">
      <div class="adopt-modal-header">
        <span class="adopt-modal-icon">🏠</span>
        <h2 class="adopt-modal-title">${animal.name} foi adotado!</h2>
        <p class="adopt-modal-sub">Que notícia incrível! Adicione uma foto do ${animal.name} no novo lar e um depoimento para inspirar outras pessoas.</p>
      </div>
      <div class="adopt-modal-body">
        <div class="form-group">
          <label class="form-label">📸 Foto depois da adoção <span style="color:var(--clay)">*</span></label>
          <div class="file-upload-area" id="adopt-upload-area" style="padding:20px;">
            <input type="file" id="adopt-image-input" accept="image/*" />
            <span class="upload-icon" style="font-size:2rem;">🏠</span>
            <p class="upload-text"><strong>Clique</strong> para enviar a foto no novo lar</p>
            <p class="upload-hint">JPG, PNG · Máx. 5MB</p>
          </div>
          <div id="adopt-preview" style="display:none;position:relative;border-radius:12px;overflow:hidden;margin-top:10px;">
            <img id="adopt-preview-img" src="" style="width:100%;height:180px;object-fit:cover;display:block;" />
            <button type="button" class="preview-remove" onclick="clearAdoptPreview()">✕</button>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">👤 Nome de quem adotou <span style="color:var(--ink3);font-weight:400">(opcional)</span></label>
          <input class="form-input" type="text" id="adopt-adopter-name" placeholder="Ex: Família Silva" maxlength="60" />
        </div>
        <div class="form-group">
          <label class="form-label">💬 Depoimento <span style="color:var(--ink3);font-weight:400">(opcional)</span></label>
          <textarea class="form-textarea" id="adopt-message" placeholder="Como está sendo ter ${animal.name} na família? Conte um pouco..." maxlength="300" style="min-height:80px;"></textarea>
          <p class="char-counter" id="adopt-char">0/300</p>
        </div>
        <div style="display:flex;gap:10px;margin-top:8px;">
          <button class="btn btn-secondary" onclick="closeAdoptModal()">Cancelar</button>
          <button class="btn btn-blue" style="flex:1;" id="adopt-submit-btn" onclick="submitAdopt('${animal._id}', '${animal.name}')">
            ❤️ Confirmar adoção
          </button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  // Char counter
  const msg = document.getElementById('adopt-message');
  const counter = document.getElementById('adopt-char');
  msg.addEventListener('input', () => {
    counter.textContent = `${msg.value.length}/300`;
    counter.style.color = msg.value.length > 260 ? 'var(--clay)' : 'var(--muted)';
  });

  // Image upload with resizer
  const input = document.getElementById('adopt-image-input');
  input.addEventListener('change', () => {
    if (input.files[0]) {
      openResizer(input.files[0], (blob) => {
        adoptImageBlob = blob;
        const url = URL.createObjectURL(blob);
        document.getElementById('adopt-preview-img').src = url;
        document.getElementById('adopt-preview').style.display = 'block';
        document.getElementById('adopt-upload-area').style.display = 'none';
      });
    }
  });

  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeAdoptModal(); });
}

function clearAdoptPreview() {
  adoptImageBlob = null;
  document.getElementById('adopt-image-input').value = '';
  document.getElementById('adopt-preview').style.display = 'none';
  document.getElementById('adopt-upload-area').style.display = 'block';
}

function closeAdoptModal() {
  const el = document.getElementById('adopt-modal-overlay');
  if (el) el.remove();
  document.body.style.overflow = '';
}

async function submitAdopt(id, name) {
  if (!adoptImageBlob) {
    showToast('Adicione a foto do novo lar.', 'error');
    return;
  }
  const btn = document.getElementById('adopt-submit-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Salvando...';

  const formData = new FormData();
  formData.append('image', adoptImageBlob, 'after.jpg');
  const adopterName = document.getElementById('adopt-adopter-name')?.value.trim() || '';
  const adopteeMessage = document.getElementById('adopt-message')?.value.trim() || '';
  if (adopterName) formData.append('adopterName', adopterName);
  if (adopteeMessage) formData.append('adopteeMessage', adopteeMessage);

  try {
    const res = await fetch(`/api/animals/${id}/adopt`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${Auth.getToken()}` },
      body: formData,
    });
    const data = await res.json();
    if (data.success) {
      showToast(`${name} marcado como adotado! ❤️`, 'success');
      closeAdoptModal();
      await loadMyAnimals();
    } else {
      showToast(data.message || 'Erro ao confirmar adoção.', 'error');
      btn.disabled = false;
      btn.innerHTML = '❤️ Confirmar adoção';
    }
  } catch {
    showToast('Erro de conexão.', 'error');
    btn.disabled = false;
    btn.innerHTML = '❤️ Confirmar adoção';
  }
}

// ─── Edit Modal ───────────────────────────────────────────────────
let editImageFile = null;

function openEditModal(animal) {
  editImageFile = null;
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'edit-modal-overlay';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">✏️ Editar ${animal.name}</h2>
        <button class="modal-close" onclick="closeEditModal()">✕</button>
      </div>
      <div class="modal-body">
        <form id="edit-form">
          <div class="form-group">
            <label class="form-label">Nome</label>
            <input class="form-input" type="text" id="edit-name" value="${animal.name}" required maxlength="60" />
          </div>
          <div class="form-group">
            <label class="form-label">Descrição</label>
            <textarea class="form-textarea" id="edit-desc" maxlength="500" required>${animal.description}</textarea>
            <p class="char-counter" id="edit-char-counter">${animal.description.length}/500</p>
          </div>
          <div class="form-group">
            <label class="form-label">Faixa etária</label>
            <div class="age-options">
              ${['filhote','jovem','adulto'].map(a => `
                <div class="age-option">
                  <input type="radio" name="edit-age" id="edit-age-${a}" value="${a}" ${animal.age === a ? 'checked' : ''} />
                  <label class="age-label" for="edit-age-${a}">
                    <span class="age-emoji">${{filhote:'🍼',jovem:'⚡',adulto:'🏠'}[a]}</span>
                    <span class="age-text">${a.charAt(0).toUpperCase()+a.slice(1)}</span>
                  </label>
                </div>`).join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Nova foto <span style="font-weight:400;color:var(--ink3)">(opcional)</span></label>
            <div class="file-upload-area" id="edit-upload-area" style="padding:20px;">
              <input type="file" id="edit-image-input" accept="image/*" />
              <span class="upload-icon" style="font-size:1.8rem;">📸</span>
              <p class="upload-text"><strong>Clique</strong> ou arraste uma nova foto</p>
              <p class="upload-hint">JPG, PNG ou WEBP · Máx. 5MB</p>
            </div>
            <div id="edit-preview" style="display:none;position:relative;border-radius:12px;overflow:hidden;margin-top:10px;">
              <img id="edit-preview-img" src="" style="width:100%;height:160px;object-fit:cover;display:block;" />
              <button type="button" class="preview-remove" onclick="clearEditPreview()">✕</button>
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" onclick="closeEditModal()">Cancelar</button>
            <button type="submit" class="btn btn-blue" id="edit-submit-btn">Salvar alterações</button>
          </div>
        </form>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  // Char counter
  const desc = document.getElementById('edit-desc');
  const counter = document.getElementById('edit-char-counter');
  desc.addEventListener('input', () => {
    counter.textContent = `${desc.value.length}/500`;
    counter.style.color = desc.value.length > 450 ? 'var(--clay)' : 'var(--muted)';
  });

  // Image input for edit
  const editInput = document.getElementById('edit-image-input');
  editInput.addEventListener('change', () => {
    if (editInput.files[0]) openResizerForEdit(editInput.files[0]);
  });

  // Close on overlay click
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeEditModal(); });

  // Submit
  const form = document.getElementById('edit-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('edit-submit-btn');
    const age = form.querySelector('input[name="edit-age"]:checked');
    if (!age) { showToast('Selecione a faixa etária.', 'error'); return; }

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Salvando...';

    const formData = new FormData();
    formData.append('name', document.getElementById('edit-name').value.trim());
    formData.append('description', document.getElementById('edit-desc').value.trim());
    formData.append('age', age.value);
    if (editImageFile) formData.append('image', editImageFile, 'animal.jpg');

    try {
      const res = await API.put(`/animals/${animal._id}`, formData, true);
      if (res.success) {
        showToast('Animal atualizado! 🐾', 'success');
        closeEditModal();
        await loadMyAnimals();
      } else {
        showToast(res.message || 'Erro ao atualizar.', 'error');
        btn.disabled = false;
        btn.innerHTML = 'Salvar alterações';
      }
    } catch {
      showToast('Erro de conexão.', 'error');
      btn.disabled = false;
      btn.innerHTML = 'Salvar alterações';
    }
  });
}

function clearEditPreview() {
  editImageFile = null;
  document.getElementById('edit-image-input').value = '';
  document.getElementById('edit-preview').style.display = 'none';
  document.getElementById('edit-upload-area').style.display = 'block';
}

function closeEditModal() {
  const overlay = document.getElementById('edit-modal-overlay');
  if (overlay) overlay.remove();
  document.body.style.overflow = '';
}

// ─── Delete Confirm ───────────────────────────────────────────────
function confirmDelete(id, name) {
  const overlay = document.createElement('div');
  overlay.className = 'confirm-overlay';
  overlay.id = 'confirm-overlay';
  overlay.innerHTML = `
    <div class="confirm-box">
      <span class="confirm-icon">🗑️</span>
      <h3 class="confirm-title">Excluir ${name}?</h3>
      <p class="confirm-text">Esta ação não pode ser desfeita. O animal será removido da plataforma permanentemente.</p>
      <div class="confirm-actions">
        <button class="btn btn-secondary" onclick="closeConfirm()">Cancelar</button>
        <button class="btn-danger" id="confirm-delete-btn" onclick="executeDelete('${id}')">Sim, excluir</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeConfirm(); });
}

function closeConfirm() {
  const el = document.getElementById('confirm-overlay');
  if (el) el.remove();
  document.body.style.overflow = '';
}

async function executeDelete(id) {
  const btn = document.getElementById('confirm-delete-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner" style="border-top-color:white;border-color:rgba(255,255,255,0.3)"></span>';
  try {
    const res = await API.delete(`/animals/${id}`);
    if (res.success) {
      showToast('Animal removido com sucesso.', 'success');
      closeConfirm();
      await loadMyAnimals();
    } else {
      showToast(res.message || 'Erro ao excluir.', 'error');
      btn.disabled = false;
      btn.innerHTML = 'Sim, excluir';
    }
  } catch {
    showToast('Erro de conexão.', 'error');
    btn.disabled = false;
    btn.innerHTML = 'Sim, excluir';
  }
}

// ─── Image Resizer (Canvas) ────────────────────────────────────────
let resizerState = { img: null, scale: 1, minScale: 1, offsetX: 0, offsetY: 0, dragging: false, startX: 0, startY: 0, lastX: 0, lastY: 0, targetW: 800, targetH: 600, onConfirm: null };

function openResizer(file, onConfirm) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      resizerState.img = img;
      resizerState.onConfirm = onConfirm;
      resizerState.scale = 1;
      resizerState.offsetX = 0;
      resizerState.offsetY = 0;
      buildResizerUI();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function openResizerForEdit(file) { openResizer(file, (blob) => { editImageFile = blob; showEditImagePreview(blob); }); }

function showEditImagePreview(blob) {
  const url = URL.createObjectURL(blob);
  document.getElementById('edit-preview-img').src = url;
  document.getElementById('edit-preview').style.display = 'block';
  document.getElementById('edit-upload-area').style.display = 'none';
}

function buildResizerUI() {
  const existing = document.getElementById('resizer-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.className = 'resizer-overlay';
  overlay.id = 'resizer-overlay';
  overlay.innerHTML = `
    <div class="resizer-box">
      <h3 class="resizer-title">📐 Ajustar foto</h3>
      <p class="resizer-subtitle">Arraste para reposicionar e use o slider para dar zoom. Proporção 4:3 fixada.</p>
      <div class="resizer-canvas-wrap" id="resizer-wrap">
        <canvas id="resizer-canvas"></canvas>
      </div>
      <div class="resizer-controls">
        <label>Zoom</label>
        <input type="range" class="resizer-slider" id="resizer-zoom" min="100" max="300" value="100" step="1" />
        <span id="zoom-label" style="font-size:0.78rem;color:var(--ink3);min-width:36px;">100%</span>
      </div>
      <p class="resizer-hint">💡 Arraste a imagem para enquadrar como preferir</p>
      <div class="resizer-actions">
        <button class="btn btn-secondary" onclick="closeResizer()">Cancelar</button>
        <button class="btn btn-blue" onclick="confirmCrop()">✓ Usar esta foto</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  initResizerCanvas();

  document.getElementById('resizer-zoom').addEventListener('input', function() {
    document.getElementById('zoom-label').textContent = this.value + '%';
    const newScale = parseInt(this.value) / 100 * resizerState.minScale;
    resizerState.scale = newScale;
    clampOffset();
    drawCanvas();
  });
}

function initResizerCanvas() {
  const wrap = document.getElementById('resizer-wrap');
  const canvas = document.getElementById('resizer-canvas');
  if (!wrap || !canvas || !resizerState.img) return;

  const W = wrap.clientWidth;
  const H = wrap.clientHeight;
  canvas.width = W;
  canvas.height = H;

  // Min scale: fill the canvas
  const scaleX = W / resizerState.img.width;
  const scaleY = H / resizerState.img.height;
  resizerState.minScale = Math.max(scaleX, scaleY);
  resizerState.scale = resizerState.minScale;

  // Center
  resizerState.offsetX = (W - resizerState.img.width * resizerState.scale) / 2;
  resizerState.offsetY = (H - resizerState.img.height * resizerState.scale) / 2;

  drawCanvas();
  setupResizerDrag(canvas);
}

function drawCanvas() {
  const canvas = document.getElementById('resizer-canvas');
  if (!canvas || !resizerState.img) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const iw = resizerState.img.width * resizerState.scale;
  const ih = resizerState.img.height * resizerState.scale;
  ctx.drawImage(resizerState.img, resizerState.offsetX, resizerState.offsetY, iw, ih);
  // Grid overlay
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1;
  [canvas.width/3, canvas.width*2/3].forEach(x => { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,canvas.height); ctx.stroke(); });
  [canvas.height/3, canvas.height*2/3].forEach(y => { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(canvas.width,y); ctx.stroke(); });
}

function setupResizerDrag(canvas) {
  const getPos = (e) => {
    if (e.touches) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    return { x: e.clientX, y: e.clientY };
  };
  const start = (e) => { e.preventDefault(); resizerState.dragging = true; const p = getPos(e); resizerState.startX = p.x - resizerState.offsetX; resizerState.startY = p.y - resizerState.offsetY; };
  const move = (e) => { if (!resizerState.dragging) return; e.preventDefault(); const p = getPos(e); resizerState.offsetX = p.x - resizerState.startX; resizerState.offsetY = p.y - resizerState.startY; clampOffset(); drawCanvas(); };
  const end = () => { resizerState.dragging = false; };
  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  canvas.addEventListener('mouseup', end);
  canvas.addEventListener('mouseleave', end);
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  canvas.addEventListener('touchend', end);
}

function clampOffset() {
  const canvas = document.getElementById('resizer-canvas');
  if (!canvas || !resizerState.img) return;
  const iw = resizerState.img.width * resizerState.scale;
  const ih = resizerState.img.height * resizerState.scale;
  const W = canvas.width, H = canvas.height;
  resizerState.offsetX = Math.min(0, Math.max(W - iw, resizerState.offsetX));
  resizerState.offsetY = Math.min(0, Math.max(H - ih, resizerState.offsetY));
}

function confirmCrop() {
  const canvas = document.getElementById('resizer-canvas');
  if (!canvas) return;
  // Export at 800x600
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = 800;
  exportCanvas.height = 600;
  const ctx = exportCanvas.getContext('2d');
  const ratio = 800 / canvas.width;
  const iw = resizerState.img.width * resizerState.scale * ratio;
  const ih = resizerState.img.height * resizerState.scale * ratio;
  const ox = resizerState.offsetX * ratio;
  const oy = resizerState.offsetY * ratio;
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, 0, 800, 600);
  ctx.drawImage(resizerState.img, ox, oy, iw, ih);
  exportCanvas.toBlob((blob) => {
    closeResizer();
    if (resizerState.onConfirm) resizerState.onConfirm(blob);
  }, 'image/jpeg', 0.9);
}

function closeResizer() {
  const el = document.getElementById('resizer-overlay');
  if (el) el.remove();
  document.body.style.overflow = '';
}

// ─── Register Page ────────────────────────────────────────────────
function initRegisterPage() {
  renderNavbar();
  if (Auth.isLoggedIn()) { window.location.href = '/cadastrar-animal'; return; }
  const form = document.getElementById('register-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Cadastrando...';
    const data = { name: form.name.value.trim(), email: form.email.value.trim(), password: form.password.value, phone: form.phone.value.trim() };
    if (data.password !== form.confirmPassword.value) {
      showToast('As senhas não coincidem.', 'error');
      btn.disabled = false; btn.innerHTML = orig; return;
    }
    try {
      const res = await API.post('/auth/register', data);
      if (res.success) { Auth.setSession(res.token, res.user); showToast('Conta criada! 🎉', 'success'); setTimeout(() => window.location.href = '/cadastrar-animal', 1000); }
      else { showToast(res.message || 'Erro ao cadastrar.', 'error'); btn.disabled = false; btn.innerHTML = orig; }
    } catch { showToast('Erro de conexão.', 'error'); btn.disabled = false; btn.innerHTML = orig; }
  });
}

// ─── Login Page ───────────────────────────────────────────────────
function initLoginPage() {
  renderNavbar();
  if (Auth.isLoggedIn()) { window.location.href = '/'; return; }
  const form = document.getElementById('login-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Entrando...';
    try {
      const res = await API.post('/auth/login', { email: form.email.value.trim(), password: form.password.value });
      if (res.success) {
        Auth.setSession(res.token, res.user);
        showToast('Bem-vindo! 👋', 'success');
        const redirect = new URLSearchParams(window.location.search).get('redirect') || '/';
        setTimeout(() => window.location.href = redirect, 900);
      } else { showToast(res.message || 'Credenciais inválidas.', 'error'); btn.disabled = false; btn.innerHTML = orig; }
    } catch { showToast('Erro de conexão.', 'error'); btn.disabled = false; btn.innerHTML = orig; }
  });
}

// ─── Cadastrar Animal Page ────────────────────────────────────────
let croppedImageBlob = null;

function initCadastrarAnimalPage() {
  renderNavbar();
  if (!Auth.isLoggedIn()) { window.location.href = '/register'; return; }

  setupNewAnimalUpload();

  const desc = document.getElementById('description-input');
  const counter = document.getElementById('char-counter');
  if (desc && counter) {
    desc.addEventListener('input', () => {
      counter.textContent = `${desc.value.length}/500`;
      counter.style.color = desc.value.length > 450 ? 'var(--clay)' : 'var(--muted)';
    });
  }

  const form = document.getElementById('animal-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!croppedImageBlob) { showToast('Adicione e confirme a foto do animal.', 'error'); return; }
    const age = form.querySelector('input[name="age"]:checked');
    if (!age) { showToast('Selecione a faixa etária do animal.', 'error'); return; }
    const btn = form.querySelector('button[type="submit"]');
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Publicando...';
    const formData = new FormData();
    formData.append('name', form.animalName.value.trim());
    formData.append('description', form.description.value.trim());
    formData.append('age', age.value);
    formData.append('image', croppedImageBlob, 'animal.jpg');
    try {
      const res = await API.post('/animals', formData, true);
      if (res.success) { showToast(`${res.data.name} publicado! 🐾`, 'success'); setTimeout(() => window.location.href = '/', 1200); }
      else { showToast(res.message || 'Erro ao cadastrar.', 'error'); btn.disabled = false; btn.innerHTML = orig; }
    } catch { showToast('Erro de conexão.', 'error'); btn.disabled = false; btn.innerHTML = orig; }
  });
}

function setupNewAnimalUpload() {
  const area = document.getElementById('upload-area');
  const input = document.getElementById('image-input');
  const preview = document.getElementById('image-preview');
  const previewImg = document.getElementById('preview-img');
  const removeBtn = document.getElementById('remove-img');
  if (!area || !input) return;

  ['dragenter', 'dragover'].forEach(ev => area.addEventListener(ev, (e) => { e.preventDefault(); area.classList.add('dragging'); }));
  ['dragleave', 'drop'].forEach(ev => area.addEventListener(ev, (e) => { e.preventDefault(); area.classList.remove('dragging'); }));
  area.addEventListener('drop', (e) => { const f = e.dataTransfer.files[0]; if (f && f.type.startsWith('image/')) triggerResizer(f); });
  input.addEventListener('change', () => { if (input.files[0]) triggerResizer(input.files[0]); });

  function triggerResizer(file) {
    openResizer(file, (blob) => {
      croppedImageBlob = blob;
      const url = URL.createObjectURL(blob);
      previewImg.src = url;
      area.style.display = 'none';
      preview.style.display = 'block';
    });
  }

  if (removeBtn) {
    removeBtn.addEventListener('click', () => {
      croppedImageBlob = null;
      input.value = '';
      previewImg.src = '';
      area.style.display = 'block';
      preview.style.display = 'none';
    });
  }
}

// ─── Router ───────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname;
  if (path === '/' || path === '/index.html') initHomePage();
  else if (path === '/register') initRegisterPage();
  else if (path === '/login') initLoginPage();
  else if (path === '/cadastrar-animal') initCadastrarAnimalPage();
  else if (path === '/meus-animais') initMeusAnimaisPage();
  else renderNavbar();
});