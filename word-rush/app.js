const ANSWERS = [
  'apple', 'beach', 'brave', 'bread', 'brick', 'brush', 'candy', 'chair',
  'charm', 'chess', 'clean', 'clock', 'cloud', 'crane', 'dance', 'dream',
  'dress', 'drink', 'eager', 'earth', 'eight', 'fairy', 'flame', 'flour',
  'focus', 'fresh', 'fruit', 'ghost', 'globe', 'grape', 'grass', 'green',
  'happy', 'heart', 'honey', 'house', 'human', 'juice', 'laugh', 'lemon',
  'light', 'lucky', 'magic', 'match', 'medal', 'melon', 'metal', 'money',
  'music', 'night', 'ocean', 'olive', 'paint', 'piano', 'pizza', 'plant',
  'point', 'queen', 'quick', 'quiet', 'radio', 'raise', 'reach', 'right',
  'river', 'robot', 'round', 'royal', 'salad', 'scale', 'score', 'shake',
  'shine', 'shirt', 'silly', 'skate', 'smile', 'smoke', 'snack', 'space',
  'spice', 'spoon', 'sport', 'stage', 'stamp', 'steam', 'stone', 'store',
  'story', 'sugar', 'sweet', 'table', 'teach', 'tiger', 'toast', 'today',
  'tooth', 'trace', 'train', 'treat', 'trust', 'under', 'value', 'video',
  'visit', 'voice', 'watch', 'water', 'weary', 'whale', 'wheat', 'wheel',
  'world', 'write', 'youth', 'zebra'
];
const EXTRA_GUESSES = [
  'about', 'above', 'actor', 'acute', 'admit', 'adopt', 'after', 'again',
  'agent', 'agree', 'ahead', 'alarm', 'album', 'alert', 'alien', 'alike',
  'alive', 'allow', 'alone', 'along', 'alter', 'among', 'angel', 'anger',
  'angle', 'angry', 'apart', 'arena', 'argue', 'arise', 'armor', 'array',
  'aside', 'asset', 'avoid', 'award', 'aware', 'badly', 'baker', 'basis',
  'began', 'being', 'below', 'bench', 'birth', 'black', 'blame', 'blank',
  'blast', 'blind', 'block', 'blood', 'board', 'bonus', 'boost', 'bound',
  'brain', 'brand', 'break', 'bring', 'broad', 'brown', 'buyer', 'cabin',
  'cable', 'camel', 'canal', 'carry', 'catch', 'cause', 'chain', 'cheap',
  'check', 'chief', 'child', 'claim', 'class', 'clear', 'climb', 'close',
  'coach', 'coast', 'color', 'could', 'count', 'court', 'cover', 'craft',
  'crash', 'crazy', 'cream', 'crime', 'cross', 'crowd', 'crown', 'curve',
  'cycle', 'daily', 'debut', 'delay', 'depth', 'doing', 'doubt', 'dozen',
  'early', 'entry', 'equal', 'error', 'event', 'every', 'exact', 'exist',
  'extra', 'faith', 'false', 'fault', 'field', 'fifth', 'fifty', 'fight',
  'final', 'first', 'fixed', 'floor', 'fluid', 'force', 'forum', 'found',
  'frame', 'front', 'funny', 'giant', 'given', 'glass', 'going', 'great',
  'group', 'guard', 'guess', 'guide', 'guest', 'human', 'ideal', 'image',
  'index', 'inner', 'input', 'issue', 'joint', 'judge', 'known', 'label',
  'large', 'later', 'learn', 'least', 'leave', 'level', 'local', 'logic',
  'lower', 'major', 'maker', 'march', 'maybe', 'mayor', 'means', 'media',
  'mercy', 'might', 'minor', 'model', 'month', 'moral', 'motor', 'mount',
  'mouth', 'moved', 'movie', 'never', 'newly', 'noise', 'north', 'noted',
  'novel', 'nurse', 'offer', 'often', 'order', 'other', 'owner', 'panel',
  'paper', 'party', 'peace', 'phase', 'phone', 'photo', 'piece', 'pilot',
  'pitch', 'place', 'plain', 'plane', 'plate', 'plaza', 'plenty', 'power',
  'press', 'price', 'pride', 'prime', 'print', 'prior', 'prize', 'proof',
  'proud', 'prove', 'punch', 'pupil', 'purse', 'pushy', 'putty', 'ready',
  'refer', 'reply', 'rival', 'rough', 'route', 'rural', 'scale', 'scene',
  'scope', 'sense', 'serve', 'seven', 'shape', 'share', 'sharp', 'sheet',
  'shelf', 'shell', 'shift', 'short', 'since', 'skill', 'sleep', 'slice',
  'slide', 'small', 'smart', 'solid', 'solve', 'sorry', 'sound', 'south',
  'spare', 'speak', 'speed', 'spend', 'split', 'staff', 'start', 'state',
  'still', 'stock', 'study', 'stuff', 'style', 'taken', 'taste', 'thank',
  'their', 'there', 'these', 'thing', 'think', 'those', 'three', 'throw',
  'tight', 'title', 'topic', 'total', 'touch', 'tough', 'tower', 'track',
  'trial', 'truly', 'twice', 'uncle', 'union', 'until', 'upper', 'upset',
  'urban', 'usage', 'usual', 'visit', 'vital', 'waste', 'where', 'which',
  'while', 'white', 'whole', 'whose', 'woman', 'women', 'worry', 'worth',
  'would', 'wrong', 'young'
];
const VALID_GUESSES = new Set([...ANSWERS, ...EXTRA_GUESSES]);
const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const PLAYER_COLORS = ['#ff8066', '#7bd6c4', '#d7ad50', '#a795ed'];

const setupScreen = document.querySelector('#setup-screen');
const gameScreen = document.querySelector('#game-screen');
const setupForm = document.querySelector('#setup-form');
const playerFields = document.querySelector('#player-fields');
const scoreboard = document.querySelector('#scoreboard');
const board = document.querySelector('#board');
const keyboard = document.querySelector('#keyboard');
const handoffScreen = document.querySelector('#handoff-screen');
const playArea = document.querySelector('#play-area');
const roundResult = document.querySelector('#round-result');
const message = document.querySelector('#game-message');
const toast = document.querySelector('#toast');

let playerCount = 3;
let players = [];
let currentPlayerIndex = 0;
let roundNumber = 1;
let answer = '';
let guesses = [];
let currentGuess = '';
let turnFinished = false;
let previousAnswer = '';
let toastTimer;

function renderPlayerFields() {
  playerFields.replaceChildren();
  for (let index = 0; index < playerCount; index += 1) {
    const label = document.createElement('label');
    label.className = 'player-field';
    label.innerHTML = `<span>PLAYER ${index + 1}</span><input name="player${index + 1}" maxlength="16" autocomplete="off" placeholder="Enter a name" required>`;
    playerFields.append(label);
  }
}

document.querySelectorAll('.count-button').forEach((button) => {
  button.addEventListener('click', () => {
    playerCount = Number(button.dataset.count);
    document.querySelectorAll('.count-button').forEach((item) => {
      const selected = item === button;
      item.classList.toggle('selected', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    renderPlayerFields();
  });
});

function chooseAnswer() {
  const choices = ANSWERS.filter((word) => word !== previousAnswer);
  answer = choices[Math.floor(Math.random() * choices.length)];
  previousAnswer = answer;
}

function renderScoreboard() {
  scoreboard.replaceChildren();
  players.forEach((player, index) => {
    const card = document.createElement('div');
    card.className = `score-card${index === currentPlayerIndex && !roundResult.hidden ? ' current' : ''}`;
    card.innerHTML = `<div class="score-name">${escapeHtml(player.name)}</div><div class="score-points">${player.score} <small>PTS</small></div>`;
    scoreboard.append(card);
  });
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function startRound() {
  chooseAnswer();
  currentPlayerIndex = 0;
  players.forEach((player) => { player.roundPoints = 0; player.roundGuesses = null; });
  roundResult.hidden = true;
  playArea.hidden = false;
  handoffScreen.hidden = true;
  document.querySelector('#round-label').textContent = `ROUND ${String(roundNumber).padStart(2, '0')}`;
  startTurn();
}

function startTurn() {
  guesses = [];
  currentGuess = '';
  turnFinished = false;
  handoffScreen.hidden = true;
  playArea.hidden = false;
  document.querySelector('#turn-banner').hidden = false;
  document.querySelector('#turn-avatar').textContent = players[currentPlayerIndex].name.slice(0, 1).toUpperCase();
  document.querySelector('#turn-avatar').style.background = PLAYER_COLORS[currentPlayerIndex];
  document.querySelector('#current-player').textContent = players[currentPlayerIndex].name;
  document.querySelector('#guess-count').textContent = '6 guesses';
  document.querySelector('#game-message').textContent = 'Type a five-letter word and press Enter.';
  document.querySelector('#game-message').classList.remove('error');
  renderScoreboard();
  renderBoard();
  renderKeyboard();
}

function renderBoard() {
  board.replaceChildren();
  for (let row = 0; row < 6; row += 1) {
    const rowElement = document.createElement('div');
    rowElement.className = 'tile-row';
    rowElement.setAttribute('role', 'row');
    for (let column = 0; column < 5; column += 1) {
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.setAttribute('role', 'gridcell');
      if (guesses[row]) {
        tile.textContent = guesses[row].word[column];
        tile.classList.add(guesses[row].result[column]);
      } else if (row === guesses.length && currentGuess[column]) {
        tile.textContent = currentGuess[column];
        tile.classList.add('filled');
      }
      rowElement.append(tile);
    }
    board.append(rowElement);
  }
}

function renderKeyboard() {
  keyboard.replaceChildren();
  KEY_ROWS.forEach((letters, rowIndex) => {
    const row = document.createElement('div');
    row.className = 'key-row';
    if (rowIndex === 2) {
      row.append(makeKey('ENTER', 'wide'));
    }
    for (const letter of letters) {
      const key = makeKey(letter);
      const status = bestKeyStatus(letter);
      if (status) key.classList.add(status);
      row.append(key);
    }
    if (rowIndex === 2) {
      row.append(makeKey('⌫', 'wide'));
    }
    keyboard.append(row);
  });
}

function makeKey(value, extraClass = '') {
  const button = document.createElement('button');
  button.className = `key ${extraClass}`.trim();
  button.type = 'button';
  button.textContent = value;
  button.setAttribute('aria-label', value === '⌫' ? 'Delete letter' : value);
  button.addEventListener('click', () => handleKey(value));
  return button;
}

function bestKeyStatus(letter) {
  for (let index = guesses.length - 1; index >= 0; index -= 1) {
    const position = guesses[index].word.indexOf(letter);
    if (position === -1) continue;
    if (guesses[index].result[position] === 'correct') return 'correct';
    if (guesses[index].result[position] === 'present') return 'present';
    return 'absent';
  }
  return '';
}

function handleKey(key) {
  if (turnFinished || !handoffScreen.hidden || !roundResult.hidden) return;
  if (key === 'ENTER') {
    submitGuess();
  } else if (key === '⌫' || key === 'BACKSPACE') {
    currentGuess = currentGuess.slice(0, -1);
    renderBoard();
  } else if (/^[a-z]$/i.test(key) && currentGuess.length < 5) {
    currentGuess += key.toLowerCase();
    renderBoard();
  }
}

function evaluateGuess(word) {
  const result = Array(5).fill('absent');
  const remaining = answer.split('');
  for (let index = 0; index < 5; index += 1) {
    if (word[index] === answer[index]) {
      result[index] = 'correct';
      remaining[index] = '';
    }
  }
  for (let index = 0; index < 5; index += 1) {
    if (result[index] === 'correct') continue;
    const match = remaining.indexOf(word[index]);
    if (match !== -1) {
      result[index] = 'present';
      remaining[match] = '';
    }
  }
  return result;
}

function submitGuess() {
  if (currentGuess.length !== 5) {
    showMessage('That needs five letters.');
    return;
  }
  if (!VALID_GUESSES.has(currentGuess)) {
    showMessage('That word isn’t in my word list. Try another.');
    return;
  }
  const result = evaluateGuess(currentGuess);
  guesses.push({ word: currentGuess, result });
  const solved = currentGuess === answer;
  currentGuess = '';
  renderBoard();
  renderKeyboard();
  document.querySelector('#guess-count').textContent = `${6 - guesses.length} ${6 - guesses.length === 1 ? 'guess' : 'guesses'} left`;
  if (solved) {
    const points = 7 - guesses.length;
    players[currentPlayerIndex].roundPoints = points;
    players[currentPlayerIndex].roundGuesses = guesses.length;
    showMessage(`Nailed it in ${guesses.length}! +${points} ${points === 1 ? 'point' : 'points'}.`);
    finishTurn();
  } else if (guesses.length === 6) {
    players[currentPlayerIndex].roundPoints = 0;
    players[currentPlayerIndex].roundGuesses = null;
    showMessage(`No more guesses — the word was ${answer.toUpperCase()}.`);
    finishTurn();
  } else {
    showMessage('Good guess. Keep going!');
  }
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle('error', isError);
}

function finishTurn() {
  turnFinished = true;
  window.setTimeout(() => {
    currentPlayerIndex += 1;
    if (currentPlayerIndex === players.length) {
      finishRound();
      return;
    }
    renderScoreboard();
    playArea.hidden = true;
    handoffScreen.hidden = false;
    document.querySelector('#turn-banner').hidden = true;
    document.querySelector('#handoff-title').textContent = `${players[currentPlayerIndex].name}, you’re up next.`;
  }, 750);
}

function finishRound() {
  players.forEach((player) => { player.score += player.roundPoints; });
  playArea.hidden = true;
  handoffScreen.hidden = true;
  document.querySelector('#turn-banner').hidden = true;
  roundResult.hidden = false;
  const highScore = Math.max(...players.map((player) => player.roundPoints));
  const winners = players.filter((player) => player.roundPoints === highScore && highScore > 0);
  document.querySelector('#result-title').textContent = highScore === 0
    ? 'The word wins this round!'
    : winners.length === 1 ? `${winners[0].name} takes the round!` : 'It’s a tie!';
  document.querySelector('#result-copy').textContent = `The word was ${answer.toUpperCase()}. Points are added to the season score.`;
  const results = document.querySelector('#round-scores');
  results.replaceChildren();
  [...players].sort((a, b) => b.roundPoints - a.roundPoints).forEach((player) => {
    const row = document.createElement('div');
    row.className = 'round-score-row';
    const result = player.roundGuesses ? `Solved in ${player.roundGuesses}` : 'Didn’t solve';
    row.innerHTML = `<span>${escapeHtml(player.name)} <span class="score-name">· ${result}</span></span><strong>+${player.roundPoints} PTS</strong>`;
    results.append(row);
  });
  document.querySelector('#next-round').textContent = `Play round ${roundNumber + 1} →`;
  renderScoreboard();
}

document.querySelector('#scoreboard-toggle').addEventListener('click', () => {
  const isHidden = scoreboard.hidden;
  scoreboard.hidden = !isHidden;
  document.querySelector('#scoreboard-toggle').innerHTML = isHidden
    ? 'Hide scores <span aria-hidden="true">↗</span>'
    : 'View scores <span aria-hidden="true">↗</span>';
});

document.querySelector('#take-turn').addEventListener('click', startTurn);
document.querySelector('#next-round').addEventListener('click', () => {
  roundNumber += 1;
  startRound();
  gameScreen.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

setupForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const names = [...playerFields.querySelectorAll('input')].map((input) => input.value.trim());
  if (names.some((name) => !name)) {
    showToast('Add a name for every player to get started.');
    return;
  }
  if (new Set(names.map((name) => name.toLocaleLowerCase())).size !== names.length) {
    showToast('Give everyone a different name.');
    return;
  }
  players = names.map((name) => ({ name, score: 0, roundPoints: 0, roundGuesses: null }));
  roundNumber = 1;
  setupScreen.hidden = true;
  gameScreen.hidden = false;
  startRound();
  gameScreen.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

function showToast(text) {
  toast.textContent = text;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2200);
}

document.addEventListener('keydown', (event) => {
  if (gameScreen.hidden || !handoffScreen.hidden || !roundResult.hidden) return;
  if (event.key === 'Enter') {
    event.preventDefault();
    handleKey('ENTER');
  } else if (event.key === 'Backspace') {
    event.preventDefault();
    handleKey('BACKSPACE');
  } else if (/^[a-z]$/i.test(event.key)) {
    handleKey(event.key);
  }
});

renderPlayerFields();
