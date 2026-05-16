const modeToggle = document.getElementById('modeToggle');
const authModal = document.getElementById('authModal');
const openLoginBtn = document.getElementById('openLoginBtn');
const closeModal = document.getElementById('closeModal');
const authTabs = document.querySelectorAll('.auth-tabs .tab');
const authForm = document.getElementById('authForm');
const nameField = document.getElementById('nameField');
const startBtn = document.getElementById('startBtn');
const discoverBtn = document.getElementById('discoverBtn');
const takeQuizBtn = document.getElementById('takeQuizBtn');
const chatFeed = document.getElementById('chatFeed');
const chatInput = document.getElementById('chatInput');
const sendChatBtn = document.getElementById('sendChatBtn');
const toastMessage = document.getElementById('toastMessage');
const streakValue = document.getElementById('streakValue');
const xpValue = document.getElementById('xpValue');
const levelValue = document.getElementById('levelValue');
const completedCourses = document.getElementById('completedCourses');

const flashcards = document.querySelectorAll('.flashcard');
const audioButtons = document.querySelectorAll('[data-action="audio"]');
const pronounceButtons = document.querySelectorAll('[data-action="pronounce"]');

const STORAGE_KEY = 'novaLinguaProfile';

const appState = {
  profile: {
    name: 'Nova Learner',
    email: '',
    streak: 6,
    xp: 1540,
    level: 7,
    completed: 1,
    lastVisit: null,
    achievements: ['First lesson', '7-day streak'],
  },
  userLoggedIn: false,
  quiz: {
    questions: [
      { q: 'How do you say "Thank you" in French?', options: ['Merci', 'Hola', 'Gracias'], answer: 'Merci' },
      { q: 'What is the Spanish word for "Good morning"?', options: ['Buongiorno', 'Buenos días', 'Bonjour'], answer: 'Buenos días' },
      { q: 'How do you greet someone in Arabic?', options: ['Salam', 'Merci', 'Gracias'], answer: 'Salam' },
    ],
  },
  chatbot: [
    { input: 'bonjour', reply: 'Bonjour! Comment ça va? Je peux t’aider à pratiquer le français.' },
    { input: 'hola', reply: '¡Hola! ¿Listo para practicar español? Estoy aquí para ayudarte.' },
    { input: 'مرحبا', reply: 'مرحبا! دعنا نتدرب على العربية معاً.' },
    { input: 'help', reply: 'Ask me to translate a phrase, practice conversation, or review vocabulary.' },
  ],
};

function showToast(message) {
  toastMessage.textContent = message;
  toastMessage.classList.remove('hidden');
  setTimeout(() => toastMessage.classList.add('hidden'), 2800);
}

function updateDashboard() {
  streakValue.textContent = appState.profile.streak;
  xpValue.textContent = appState.profile.xp;
  levelValue.textContent = appState.profile.level;
  completedCourses.textContent = appState.profile.completed;
}

function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.style.setProperty('--bg', '#f7f9ff');
    document.documentElement.style.setProperty('--surface', 'rgba(255,255,255,0.96)');
    document.documentElement.style.setProperty('--surface-strong', '#ffffff');
    document.documentElement.style.setProperty('--text', '#121827');
    document.documentElement.style.setProperty('--muted', '#6b7280');
    document.documentElement.style.setProperty('--border', 'rgba(15, 23, 42, 0.08)');
    document.body.style.background = 'linear-gradient(180deg, #f8fbff 0%, #e8efff 100%)';
    modeToggle.textContent = '☀️';
  } else {
    document.body.style.background = 'radial-gradient(circle at top, rgba(100, 216, 255, 0.18), transparent 32%), radial-gradient(circle at bottom right, rgba(154, 125, 255, 0.16), transparent 28%), linear-gradient(180deg, #03050b 0%, #050714 100%)';
    modeToggle.textContent = '🌙';
  }
}

function toggleTheme() {
  const current = localStorage.getItem('novaLinguaTheme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem('novaLinguaTheme', next);
  applyTheme(next);
}

function handleTabSwitch(event) {
  authTabs.forEach(tab => tab.classList.remove('active'));
  event.currentTarget.classList.add('active');
  const mode = event.currentTarget.dataset.tab;
  authForm.dataset.mode = mode;
  nameField.classList.toggle('hidden', mode === 'login');
}

function openAuthModal() {
  authModal.classList.remove('hidden');
}

function closeAuthModal() {
  authModal.classList.add('hidden');
}

function handleAuthSubmit(event) {
  event.preventDefault();
  const formData = new FormData(authForm);
  const email = formData.get('email');
  const password = formData.get('password');
  const mode = authForm.dataset.mode;

  if (mode === 'signup') {
    const name = formData.get('name') || 'Nova Learner';
    appState.profile.name = name;
    appState.profile.email = email;
    appState.profile.password = password;
    appState.userLoggedIn = true;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState.profile));
    showToast(`Welcome aboard, ${name}!`);
  } else {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (stored && stored.email === email && stored.password === password) {
      appState.profile = { ...appState.profile, ...stored };
      appState.userLoggedIn = true;
      showToast(`Welcome back, ${appState.profile.name}!`);
    } else {
      showToast('Unable to sign in. Please check your email and password.');
      return;
    }
  }

  closeAuthModal();
  updateDashboard();
}

function handleQuiz() {
  let score = 0;
  appState.quiz.questions.forEach((item, index) => {
    const answer = prompt(`${index + 1}) ${item.q}\nOptions: ${item.options.join(' | ')}`);
    if (answer && answer.trim().toLowerCase() === item.answer.toLowerCase()) {
      score += 1;
    }
  });
  const bonusXp = score * 60;
  appState.profile.xp += bonusXp;
  if (score >= 2) {
    appState.profile.level += 1;
    showToast(`Quiz complete! Score: ${score}/${appState.quiz.questions.length} — Level up!`);
  } else {
    showToast(`Nice attempt! You earned ${bonusXp} XP.`);
  }
  updateDashboard();
}

function sendChatMessage() {
  const text = chatInput.value.trim();
  if (!text) return;

  appendChatMessage(text, 'user');
  chatInput.value = '';

  const lower = text.toLowerCase();
  const match = appState.chatbot.find(item => lower.includes(item.input));
  const reply = match ? match.reply : 'Great question! Try asking me to translate a sentence or practice a greeting.';

  setTimeout(() => {
    appendChatMessage(reply, 'ai');
    appState.profile.xp += 15;
    updateDashboard();
  }, 550);
}

function appendChatMessage(text, type) {
  const bubble = document.createElement('div');
  bubble.className = `chat-message ${type}`;
  bubble.textContent = text;
  chatFeed.appendChild(bubble);
  chatFeed.scrollTop = chatFeed.scrollHeight;
}

function handleFlashcardFlip(card) {
  card.classList.toggle('flipped');
  if (card.classList.contains('flipped')) {
    card.style.transform = 'rotateY(180deg)';
  } else {
    card.style.transform = '';
  }
}

function handleAudio(event) {
  const sentence = event.currentTarget.dataset.sentence;
  if (!window.speechSynthesis) return;
  const utterance = new SpeechSynthesisUtterance(sentence);
  utterance.lang = 'en-US';
  window.speechSynthesis.speak(utterance);
}

function handlePronounce(event) {
  const sentence = event.currentTarget.dataset.sentence;
  showToast(`Pronouncing: ${sentence}`);
  handleAudio(event);
}

function restoreTheme() {
  const saved = localStorage.getItem('novaLinguaTheme') || 'dark';
  applyTheme(saved);
}

function restoreProfile() {
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  if (stored && stored.email) {
    appState.profile = { ...appState.profile, ...stored };
    appState.userLoggedIn = true;
  }
}

startBtn.addEventListener('click', openAuthModal);
discoverBtn.addEventListener('click', () => document.querySelector('#courses').scrollIntoView({ behavior: 'smooth' }));
openLoginBtn.addEventListener('click', openAuthModal);
closeModal.addEventListener('click', closeAuthModal);
modeToggle.addEventListener('click', toggleTheme);
authTabs.forEach(tab => tab.addEventListener('click', handleTabSwitch));
authForm.addEventListener('submit', handleAuthSubmit);
takeQuizBtn.addEventListener('click', handleQuiz);
sendChatBtn.addEventListener('click', sendChatMessage);
chatInput.addEventListener('keypress', event => {
  if (event.key === 'Enter') {
    sendChatMessage();
  }
});

flashcards.forEach(card => card.addEventListener('click', () => handleFlashcardFlip(card)));
audioButtons.forEach(button => button.addEventListener('click', handleAudio));
pronounceButtons.forEach(button => button.addEventListener('click', handlePronounce));

restoreTheme();
restoreProfile();
updateDashboard();
appendChatMessage('Hi there! I’m your AI language coach. Try typing “Bonjour” or “Hola”.', 'ai');
