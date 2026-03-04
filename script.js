const vocabulary = [
  { word: 'Abundant', meaning: 'Existing in large quantities' },
  { word: 'Brisk', meaning: 'Quick and energetic' },
  { word: 'Curious', meaning: 'Eager to know or learn' },
  { word: 'Diligent', meaning: 'Hard-working and careful' },
  { word: 'Eloquent', meaning: 'Fluent and persuasive in speech' },
  { word: 'Fragile', meaning: 'Easily broken or damaged' },
  { word: 'Genuine', meaning: 'Truly what it is said to be' },
  { word: 'Hesitate', meaning: 'Pause before saying or doing something' },
  { word: 'Improvise', meaning: 'Create without preparation' },
  { word: 'Jovial', meaning: 'Cheerful and friendly' },
  { word: 'Keen', meaning: 'Having strong interest or enthusiasm' },
  { word: 'Logical', meaning: 'Based on clear reasoning' },
  { word: 'Modest', meaning: 'Not boastful; humble' },
  { word: 'Nurture', meaning: 'Care for and help grow' },
  { word: 'Obvious', meaning: 'Easy to see or understand' }
];

const boardEl = document.getElementById('game-board');
const movesEl = document.getElementById('moves');
const matchesEl = document.getElementById('matches');
const timeEl = document.getElementById('time');
const tipEl = document.getElementById('tip');
const newGameBtn = document.getElementById('new-game');
const difficultyEl = document.getElementById('difficulty');

let openCards = [];
let lockBoard = false;
let moves = 0;
let matches = 0;
let totalPairs = 8;
let timerId = null;
let elapsed = 0;

function shuffle(arr) {
  const clone = [...arr];
  for (let i = clone.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

function formatTime(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function updateStats() {
  movesEl.textContent = moves;
  matchesEl.textContent = `${matches}/${totalPairs}`;
  timeEl.textContent = formatTime(elapsed);
}

function stopTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    elapsed += 1;
    updateStats();
  }, 1000);
}

function createCard(label, pairId) {
  const card = document.createElement('button');
  card.className = 'card';
  card.type = 'button';
  card.dataset.pairId = pairId;
  card.setAttribute('aria-label', 'Memory card');

  card.innerHTML = `
    <span class="card-inner">
      <span class="card-face card-front">Vocabulary</span>
      <span class="card-face card-back">${label}</span>
    </span>
  `;

  card.addEventListener('click', () => handleCardFlip(card));
  return card;
}

function updateTip(message) {
  tipEl.textContent = message;
}

function handleCardFlip(card) {
  if (lockBoard || card.classList.contains('flipped') || card.classList.contains('matched')) {
    return;
  }

  if (moves === 0 && openCards.length === 0 && matches === 0) {
    startTimer();
  }

  card.classList.add('flipped');
  openCards.push(card);

  if (openCards.length < 2) {
    return;
  }

  moves += 1;
  updateStats();

  const [a, b] = openCards;
  const isMatch = a.dataset.pairId === b.dataset.pairId;

  if (isMatch) {
    a.classList.remove('flipped');
    b.classList.remove('flipped');
    a.classList.add('matched');
    b.classList.add('matched');
    openCards = [];
    matches += 1;
    updateStats();
    updateTip('Great! Try using the matched word in a short sentence.');

    if (matches === totalPairs) {
      stopTimer();
      updateTip(`Excellent! You finished in ${moves} moves and ${formatTime(elapsed)}.`);
    }
    return;
  }

  lockBoard = true;
  updateTip('No match this time. Say both meanings aloud and try again.');

  setTimeout(() => {
    a.classList.remove('flipped');
    b.classList.remove('flipped');
    openCards = [];
    lockBoard = false;
  }, 800);
}

function buildDeck(pairCount) {
  totalPairs = pairCount;
  const selected = shuffle(vocabulary).slice(0, pairCount);
  const cards = [];

  selected.forEach((entry, index) => {
    cards.push(createCard(entry.word, String(index)));
    cards.push(createCard(entry.meaning, String(index)));
  });

  return shuffle(cards);
}

function resetGame() {
  stopTimer();
  openCards = [];
  lockBoard = false;
  moves = 0;
  matches = 0;
  elapsed = 0;

  const pairCount = Number(difficultyEl.value);
  const deck = buildDeck(pairCount);

  boardEl.innerHTML = '';
  deck.forEach((card) => boardEl.appendChild(card));

  updateStats();
  updateTip('Flip two cards. Match each word with its definition.');
}

newGameBtn.addEventListener('click', resetGame);
difficultyEl.addEventListener('change', resetGame);

resetGame();
