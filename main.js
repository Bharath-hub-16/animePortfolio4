const page = document.documentElement;
const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('#section-nav');
const links = [...nav.querySelectorAll('a[href^="#"]')];
const chapters = links.map(link => document.querySelector(link.hash));
const compact = matchMedia('(max-width: 1120px), (max-aspect-ratio: 6/5)');

page.classList.add('enhanced');
menuButton.hidden = false;

function setMenu(isOpen) {
  page.classList.toggle('menu-open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.querySelector('span').textContent = isOpen ? 'Close' : 'Menu';
  document.querySelector('main').inert = isOpen;
}

menuButton.addEventListener('click', () => setMenu(!page.classList.contains('menu-open')));
compact.addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && page.classList.contains('menu-open')) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (page.classList.contains('menu-open') && event.target.closest('a')) setMenu(false);
});

let activeIndex = 0;
function updateNavigation() {
  page.classList.toggle('scrolled', window.scrollY > 40);
  const cursor = window.innerHeight * .4;
  let nextIndex = 0;
  chapters.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= cursor) nextIndex = i;
  });
  if (window.scrollY + window.innerHeight >= page.scrollHeight - 3) nextIndex = links.length - 1;
  if (activeIndex !== nextIndex) {
    links[activeIndex].removeAttribute('aria-current');
    links[nextIndex].setAttribute('aria-current', 'location');
    activeIndex = nextIndex;
  }
}
window.addEventListener('scroll', updateNavigation, {passive: true});
window.addEventListener('resize', updateNavigation);
window.addEventListener('pageshow', updateNavigation);
updateNavigation();

for (const button of document.querySelectorAll('[data-dialog]')) {
  const dialog = document.getElementById(button.dataset.dialog);
  button.hidden = false;
  button.addEventListener('click', () => {
    dialog.showModal();
    dialog.querySelector('input')?.focus();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}

// This small browser sample demonstrates the Python project's keyword logic locally.
const chat = document.querySelector('#chat-form');
const conversation = document.querySelector('#conversation');
function greeting() {
  const hour = new Date().getHours();
  return 'Good ' + (hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening') + '!';
}
function reply(message) {
  if (/\b(help|commands)\b/i.test(message)) return 'I understand greetings, time, date, thanks and goodbye.';
  if (/\b(time|clock)\b/i.test(message)) return 'Your local time is ' + new Date().toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'}) + '.';
  if (/\b(date|day|today)\b/i.test(message)) return 'Today is ' + new Date().toLocaleDateString([], {dateStyle: 'full'}) + '.';
  if (/\b(hi|hey|hello|morning|afternoon|evening)\b/i.test(message)) return greeting() + ' How can I help?';
  if (/\b(thanks|thank you)\b/i.test(message)) return 'You’re welcome!';
  if (/\b(bye|goodbye|exit)\b/i.test(message)) return 'Goodbye! Thanks for trying the demo.';
  return 'I don’t know that keyword yet. Type “help” for a list.';
}
function addLine(text, fromVisitor = false) {
  const line = document.createElement('p');
  line.textContent = (fromVisitor ? 'You > ' : 'Bot > ') + text;
  if (fromVisitor) line.className = 'visitor';
  conversation.append(line);
  conversation.scrollTop = conversation.scrollHeight;
}
function resetChat() {
  chat.reset();
  conversation.replaceChildren();
  addLine(greeting() + ' Ask me the time or date.');
}
resetChat();
chat.closest('dialog').addEventListener('close', resetChat);
chat.addEventListener('submit', event => {
  event.preventDefault();
  const message = chat.elements.message.value.trim();
  if (message) {
    addLine(message, true);
    addLine(reply(message));
  }
  chat.reset();
  chat.elements.message.focus();
});

const copyButton = document.getElementById('copy-email');
const email = document.querySelector('.email-row a');
const copyStatus = document.getElementById('copy-status');
let feedbackTimer;
const canCopy = Boolean(navigator.clipboard?.writeText);
if (!canCopy) {
  copyButton.title = 'Select email address';
  copyButton.setAttribute('aria-label', copyButton.title);
}
copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  const icon = copyButton.querySelector('use');
  let copied = false;
  if (canCopy) {
    try {
      await navigator.clipboard.writeText(email.textContent);
      copied = true;
    } catch {
      // Some browsers require a secure connection or a clipboard permission.
    }
  }
  if (!copied) {
    window.getSelection()?.selectAllChildren(email);
  }
  copyStatus.textContent = copied ? 'Email copied' : 'Email selected. Choose Copy.';
  icon.setAttribute('href', copied ? '#check' : '#copy');
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    copyStatus.textContent = '';
    icon.setAttribute('href', '#copy');
  }, 2500);
});
