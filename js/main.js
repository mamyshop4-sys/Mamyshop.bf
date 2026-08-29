/* Client-side JS: cart + chat widget */
const CART_KEY = 'mamyshop_cart_v1';
let cart = loadCart();

const openCartBtn = document.getElementById('openCartBtn');
const overlay = document.getElementById('overlay');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartItemsEl = document.getElementById('cartItems');
const countEl = document.getElementById('count');
const emptyEl = document.getElementById('empty');
const sendWhatsAppBtn = document.getElementById('sendWhatsAppBtn');
const cartDrawer = document.getElementById('cartDrawer');

// Chat elements
const chatToggle = document.getElementById('chatToggle');
const chatDrawer = document.getElementById('chatDrawer');
const closeChat = document.getElementById('closeChat');
const chatLog = document.getElementById('chatLog');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');

function initAddButtons() {
  document.querySelectorAll('.order').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.name || 'Article';
      const image = btn.dataset.image || '';
      addToCart({ name, image });
    });
  });
}

function addToCart(item) {
  cart.push(item);
  saveCart();
  renderCart();
  openCart();
}

function removeFromCart(index) {
  if (index < 0 || index >= cart.length) return;
  cart.splice(index, 1);
  saveCart();
  renderCart();
}

function renderCart() {
  countEl.textContent = cart.length;
  openCartBtn.setAttribute('aria-expanded', overlay.classList.contains('show'));

  if (!cart.length) {
    cartItemsEl.innerHTML = '';
    emptyEl.style.display = 'block';
    return;
  }

  emptyEl.style.display = 'none';

  cartItemsEl.innerHTML = cart.map((item, index) => `
    <div class="cart-item">
      <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" />
      <div>
        <strong>${escapeHtml(item.name)}</strong><br>
        <button class="remove" type="button" data-index="${index}">Supprimer</button>
      </div>
    </div>
  `).join('');

  cartItemsEl.querySelectorAll('.remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.index);
      removeFromCart(i);
      (cart.length ? cartDrawer : openCartBtn).focus();
    });
  });
}

function openCart() {
  overlay.classList.add('show');
  openCartBtn.setAttribute('aria-expanded', 'true');
  setTimeout(() => cartDrawer.focus(), 50);
}

function closeCart() {
  overlay.classList.remove('show');
  openCartBtn.setAttribute('aria-expanded', 'false');
  openCartBtn.focus();
}

function sendWhatsApp() {
  if (!cart.length) {
    alert('Ajoutez au moins un article au panier.');
    return;
  }

  let message = 'Bonjour Mamy Shop 👋%0A%0AJe souhaite commander :%0A%0A';
  cart.forEach((item, idx) => {
    message += encodeURIComponent((idx + 1) + '. ' + item.name) + '%0A';
  });
  message += '%0A' + encodeURIComponent('Merci de me confirmer les tailles disponibles et les détails de la commande.');

  const phone = '22677502309';
  const url = `https://wa.me/${phone}?text=${message}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { console.warn('Could not save cart', e); }
}

function loadCart() {
  try { const raw = localStorage.getItem(CART_KEY); if (!raw) return []; const parsed = JSON.parse(raw); return Array.isArray(parsed) ? parsed : []; } catch (e) { console.warn('Could not load cart', e); return []; }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
}

overlay.addEventListener('click', (event) => { if (event.target === overlay) closeCart(); });
openCartBtn.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && overlay.classList.contains('show')) { closeCart(); } });
sendWhatsAppBtn.addEventListener('click', sendWhatsApp);

// Chat widget behavior
chatToggle.addEventListener('click', () => {
  const open = chatDrawer.classList.toggle('open');
  chatToggle.setAttribute('aria-expanded', open);
  chatDrawer.setAttribute('aria-hidden', !open);
  if (open) chatInput.focus();
});
closeChat.addEventListener('click', () => { chatDrawer.classList.remove('open'); chatToggle.setAttribute('aria-expanded', false); chatDrawer.setAttribute('aria-hidden', true); chatToggle.focus(); });

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  appendMessage('user', text);
  chatInput.value = '';
  appendMessage('assistant', '...');
  scrollChatToBottom();

  try {
    const resp = await fetch('/api/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, cart })
    });
    if (!resp.ok) throw new Error('Erreur réseau');
    const data = await resp.json();
    // replace last assistant placeholder
    const last = Array.from(chatLog.querySelectorAll('.msg.assistant')).pop();
    if (last) last.textContent = data.reply || 'Désolé, je n\'ai pas de réponse.';
  } catch (err) {
    const last = Array.from(chatLog.querySelectorAll('.msg.assistant')).pop();
    if (last) last.textContent = 'Erreur de connexion au service assistant.';
    console.error(err);
  }
  scrollChatToBottom();
});

function appendMessage(role, text) {
  const div = document.createElement('div');
  div.className = 'msg ' + role;
  div.textContent = text;
  chatLog.appendChild(div);
}

function scrollChatToBottom() { chatLog.scrollTop = chatLog.scrollHeight; }

initAddButtons();
renderCart();
