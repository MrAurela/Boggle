const boardElement = document.getElementById('board');
const shuffleButton = document.getElementById('shuffleButton');
const statusElement = document.getElementById('status');
const timerDisplay = document.getElementById('timerDisplay');
const timerBar = document.getElementById('timerBar');

const TOTAL_TIME = 180;
const fallbackDice = [
  ['A', 'I', 'S', 'B', 'U', 'J'],
  ['A', 'E', 'E', 'N', 'E', 'A'],
  ['Ä', 'I', 'Ö', 'N', 'S', 'T'],
  ['A', 'N', 'P', 'F', 'S', 'K'],
  ['A', 'P', 'H', 'S', 'K', 'O'],
  ['D', 'E', 'S', 'R', 'I', 'L'],
  ['E', 'I', 'E', 'N', 'U', 'S'],
  ['H', 'I', 'K', 'N', 'M', 'U'],
  ['A', 'G', 'A', 'Ä', 'L', 'Ä'],
  ['C', 'I', 'O', 'T', 'M', 'U'],
  ['A', 'J', 'T', 'O', 'T', 'O'],
  ['E', 'I', 'T', 'O', 'S', 'S'],
  ['E', 'L', 'Y', 'T', 'T', 'R'],
  ['A', 'K', 'I', 'T', 'M', 'V'],
  ['A', 'I', 'L', 'K', 'V', 'Y'],
  ['A', 'L', 'R', 'N', 'N', 'U']
];

function shuffleArray(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function pickRandomLetter(die) {
  return die[Math.floor(Math.random() * die.length)];
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

let timerId = null;
let timeLeft = TOTAL_TIME;
let lastSecondsPlayed = false;
let timeOverPlayed = false;

const lastSecondsAudio = new Audio('sounds/last-seconds.mp3');
const timeOverAudio = new Audio('sounds/time-over.mp3');

lastSecondsAudio.preload = 'auto';
lastSecondsAudio.loop = false;
timeOverAudio.preload = 'auto';
timeOverAudio.loop = false;

function updateTimer() {
  timerDisplay.textContent = formatTime(timeLeft);
  timerBar.style.width = `${(timeLeft / TOTAL_TIME) * 100}%`;
}

function playAudioOnce(audio) {
  try {
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  } catch (error) {
    console.warn('Unable to play timer sound.', error);
  }
}

function startTimer() {
  clearInterval(timerId);
  timeLeft = TOTAL_TIME;
  lastSecondsPlayed = false;
  timeOverPlayed = false;
  updateTimer();

  timerId = window.setInterval(() => {
    timeLeft -= 1;
    updateTimer();

    if (!lastSecondsPlayed && timeLeft === 10) {
      lastSecondsPlayed = true;
      playAudioOnce(lastSecondsAudio);
    }

    if (!timeOverPlayed && timeLeft <= 0) {
      clearInterval(timerId);
      timerId = null;
      timeOverPlayed = true;
      playAudioOnce(timeOverAudio);
      statusElement.textContent = 'Time is up!';
    }
  }, 1000);
}

function renderBoard(dice) {
  boardElement.innerHTML = '';

  dice.forEach((die, position) => {
    const tile = document.createElement('div');
    tile.className = 'die';
    tile.setAttribute('aria-label', `Die ${position + 1}`);

    const face = document.createElement('span');
    face.className = 'die-letter';
    face.textContent = pickRandomLetter(die);

    tile.appendChild(face);
    boardElement.appendChild(tile);
  });
}

async function loadDiceData() {
  try {
    const response = await fetch('letter_dice.tsv');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const text = await response.text();
    const rows = text
      .trim()
      .split(/\r?\n/)
      .filter(Boolean)
      .map((row) => row.split('\t').filter(Boolean));

    if (rows.length !== 16) {
      throw new Error(`Expected 16 dice, got ${rows.length}`);
    }

    return rows;
  } catch (error) {
    console.warn('Using fallback Boggle dice data.', error);
    return fallbackDice;
  }
}

async function init() {
  const dice = await loadDiceData();
  renderBoard(shuffleArray(dice));
  startTimer();

  shuffleButton.addEventListener('click', () => {
    renderBoard(shuffleArray(dice));
    startTimer();
  });
}

init();
