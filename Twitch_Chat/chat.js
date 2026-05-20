import { io } from "https://cdn.socket.io/4.4.1/socket.io.esm.min.js";
const socket = io('http://127.0.0.1:6969');

const badgesList = {
  'broadcaster': 'https://static-cdn.jtvnw.net/badges/v1/5527c58c-fb7d-422d-b71b-f309dcb85cc1/3',
  'moderator': 'https://static-cdn.jtvnw.net/badges/v1/3267646d-33f0-4b17-b3df-f923a41db1d0/3',
  'automod': 'https://static-cdn.jtvnw.net/badges/v1/8dbdfef5-0901-457f-a644-afa77ba176e5/3',
  'subscriber': 'https://static-cdn.jtvnw.net/badges/v1/15fd7d6c-e586-4619-8e3f-91f4704bcd44/3',
  'premium': 'https://static-cdn.jtvnw.net/badges/v1/bbbe0db0-a598-423e-86d0-f9fb98ca1933/3',
};

const chatContainer = document.getElementById('chat-messages');
const template = document.querySelector("#message-template");
console.log('template', template);

// Track scheduled dismiss timers so we can cancel if needed
const dismissTimers = new WeakMap();

// IntersectionObserver to detect when a message leaves the top of the visible container
const topObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const el = entry.target;
    const rootRect = entry.rootBounds || chatContainer.getBoundingClientRect();
    // When element's top is above the container top and it's not intersecting, fade out
    if (!entry.isIntersecting && entry.boundingClientRect.top < rootRect.top + 1) {
      startFadeOut(el);
    }
  });
}, { root: chatContainer, threshold: 0 });

socket.on('connect', () => console.log('Connected to server'));
socket.on('disconnect', () => console.log('Disconnected from server'));

socket.on('twitch_message', (data) => {
  console.log('Received Twitch message:', data);
  const msgElem = createChatMessage(data.message, data.user, data.badges);
  chatContainer.appendChild(msgElem);
  // trigger fade-in
  requestAnimationFrame(() => msgElem.classList.add('show'));

  const metaBox = msgElem.querySelector('.meta-box');
  if (metaBox) observeMetaBox(metaBox);

  topObserver.observe(msgElem);
  scheduleDismiss(msgElem);
});

function createChatMessage(message, user, badges) {
  const frag = document.importNode(template.content, true);
  const elem = frag.querySelector('.message');
  elem.querySelector('.username').textContent = user;
  elem.querySelector('.text').textContent = message;
  console.log('Received badges:', badges);
  for (const [key, value] of Object.entries(badges || {})) {
    if (value === "1" || value === 1) {
      const badgeImg = document.createElement('img');
      badgeImg.src = badgesList[key] || '';
      elem.querySelector('.badges').appendChild(badgeImg);
    }
  }
  return elem;
}

function scheduleDismiss(elem) {
  const existing = dismissTimers.get(elem);
  if (existing) clearTimeout(existing);
  const t = setTimeout(() => startFadeOut(elem), 30000);
  dismissTimers.set(elem, t);
}

function startFadeOut(elem) {
  if (!elem || elem.classList.contains('fading')) return;
  elem.classList.add('fading', 'fade-out');
  try { topObserver.unobserve(elem); } catch (e) {}
  const t = dismissTimers.get(elem);
  if (t) clearTimeout(t);
  const removeNow = () => { if (elem && elem.parentNode) elem.parentNode.removeChild(elem); };
  const onEnd = (ev) => {
    if (ev.propertyName === 'opacity') removeNow();
  };
  elem.addEventListener('transitionend', onEnd, { once: true });
  // Fallback removal in case transitionend doesn't fire
  setTimeout(removeNow, 700);
}

function adjustMetaBox(metaBox) {
  const container = document.getElementById('chat-container');
  const maxW = container.clientWidth * 0.5;
  const username = metaBox.querySelector('.username');
  const badges = metaBox.querySelectorAll('.badges img');
  const usernameWidth = username.getBoundingClientRect().width;
  const badgesWidth = Array.from(badges).reduce((total, badge) => total + badge.getBoundingClientRect().width, 0);
  const needed = Math.ceil(usernameWidth + badgesWidth + 16);
  metaBox.style.width = `${Math.min(maxW, needed)}px`;
}

function observeMetaBox(metaBox) {
  const fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  fontsReady.then(() => {
    let debounceTimer;
    const ro = new ResizeObserver(() => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        requestAnimationFrame(() => adjustMetaBox(metaBox));
        ro.disconnect();
      }, 80);
    });
    ro.observe(metaBox);
  });
}

/*
chatContainer.appendChild(createChatMessage('Hello, world! This is a long message.', 'TestUser', { 'subscriber': 1, 'moderator': 1}));
const metaBox = chatContainer.lastElementChild.querySelector('.meta-box');
adjustMetaBox(metaBox);
*/