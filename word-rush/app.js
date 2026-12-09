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
const VALID_GUESSES = new Set([...ANSWERS, ...(
  'about above actor admit adopt after again agent agree ahead alarm album alert alien alike alive allow alone along alter among angel anger angle angry apart arena argue arise aside asset avoid award aware badly baker basis begin being below bench birth black blame blank blast blind block blood board bonus boost bound brain brand break bring broad brown buyer cabin cable camel canal carry catch cause chain cheap check chief child claim class clear climb close coach coast color could count court cover craft crash crazy cream crime cross crowd crown curve cycle daily debut delay depth doing doubt dozen early entry equal error event every exact exist extra faith false fault field fifth fifty fight final first fixed floor fluid force forum found frame front funny giant given glass going great group guard guess guide guest ideal image index inner input issue joint judge known label large later learn least leave level local logic lower major maker march maybe mayor means media mercy might minor model month moral motor mount mouth moved movie never newly noise north noted novel nurse offer often order other owner panel paper party peace phase phone photo piece pilot pitch place plain plane plate plaza power press price pride prime print prior prize proof proud prove punch pupil purse ready refer reply rival rough route rural scale scene scope sense serve seven shape share sharp sheet shelf shell shift short since skill sleep slice slide small smart solid solve sorry sound south spare speak speed spend split staff start state still stock study stuff style taken taste thank their there these thing think those three throw tight title topic total touch tough tower track trial truly twice uncle union until upper upset urban usage usual vital waste where which while white whole whose woman women worry worth would wrong young'
).split(' ')]);
const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const PLAYER_COLORS = ['#ff8066', '#7bd6c4', '#d7ad50', '#a795ed'];
const joinRoomId = new URLSearchParams(location.search).get('join');
const playerTokenKey = joinRoomId ? `word-rush-player-${joinRoomId}` : null;

const setupScreen = document.querySelector('#setup-screen');
const gameScreen = document.querySelector('#game-screen');
const setupForm = document.querySelector('#setup-form');
const nameInput = document.querySelector('#player-name');
const setupMessage = document.querySelector('#setup-message');
const lobby = document.querySelector('#lobby');
const inviteLink = document.querySelector('#invite-link');
const lobbyPlayers = document.querySelector('#lobby-players');
const lobbyHint = document.querySelector('#lobby-hint');
const startButton = document.querySelector('#start-game');
const playArea = document.querySelector('#play-area');
const board = document.querySelector('#board');
const keyboard = document.querySelector('#keyboard');
const scoreboard = document.querySelector('#scoreboard');
const roundResult = document.querySelector('#round-result');
const message = document.querySelector('#game-message');
const nextRoundButton = document.querySelector('#next-round');
const toast = document.querySelector('#toast');

let peer = null;
let peerOpenTimer = null;
let hostPeerId = null;
let hostConnection = null;
let localPlayerId = null;
let game = null;
let answer = '';
let previousAnswer = '';
let myGuesses = [];
let currentGuess = '';
let connections = new Map();
let peerPlayers = new Map();
let toastTimer;
let firstSolverId = null;

if (joinRoomId) {
  document.querySelector('#setup-mode').textContent = 'JOIN A ROOM';
  document.querySelector('#primary-label').textContent = 'Join the room';
  setupMessage.textContent = 'Enter your name to join your friend’s room.';
}
nameInput.value = localStorage.getItem('word-rush-name') || '';

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function showToast(text) {
  toast.textContent = text;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

function loadPeerJS() {
  if (window.Peer) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
    script.onload = () => window.Peer ? resolve() : reject(new Error('PeerJS did not load.'));
    script.onerror = () => reject(new Error('PeerJS CDN request failed.'));
    document.head.append(script);
  });
}

function makePeer() {
  const instance = new window.Peer();
  instance.on('error', (error) => {
    if (peerOpenTimer) {
      window.clearTimeout(peerOpenTimer);
      peerOpenTimer = null;
    }
    const errorMessage = error.type === 'peer-unavailable'
      ? 'That room isn’t online. Ask the host to reopen their game tab.'
      : 'Could not connect to the room service. Check your connection and try again.';
    if (gameScreen.hidden) {
      setupMessage.textContent = errorMessage;
      setupForm.querySelector('button').disabled = false;
      instance.destroy();
      if (peer === instance) peer = null;
    } else {
      showToast(errorMessage);
    }
  });
  instance.on('disconnected', () => {
    if (instance.open) instance.reconnect();
  });
  return instance;
}

function makePublicGame() {
  return {
    hostId: game.hostId,
    started: game.started,
    round: game.round,
    roundFinished: game.roundFinished,
    answer: game.roundFinished ? answer : '',
    players: game.players.map((player) => ({
      id: player.id,
      name: player.name,
      score: player.score,
      roundPoints: player.roundPoints,
      attempts: player.guesses.length,
      solved: player.solved,
      done: player.done,
      connected: player.connected
    }))
  };
}

function broadcastGame() {
  const state = { type: 'STATE', game: makePublicGame() };
  for (const [peerId, connection] of connections) {
    if (!connection.open) continue;
    connection.send(state);
    const playerId = peerPlayers.get(peerId);
    const player = game.players.find((item) => item.id === playerId);
    if (player) connection.send({ type: 'PRIVATE', guesses: player.guesses, done: player.done });
  }
}

function publishGame() {
  renderGame();
  broadcastGame();
}

async function preparePeer() {
  setupForm.querySelector('button').disabled = true;
  setupMessage.textContent = 'Connecting to the room service…';
  try {
    await loadPeerJS();
  } catch {
    setupMessage.textContent = 'The room service could not load. Check your internet connection and try again.';
    setupForm.querySelector('button').disabled = false;
    return null;
  }
  try {
    peer = makePeer();
  } catch {
    setupMessage.textContent = 'Could not start the room service. Refresh the page and try again.';
    setupForm.querySelector('button').disabled = false;
    return null;
  }
  peerOpenTimer = window.setTimeout(() => {
    if (peer?.open) return;
    peer?.destroy();
    peer = null;
    setupMessage.textContent = 'The room service is taking too long to respond. Check your connection and try again.';
    setupForm.querySelector('button').disabled = false;
    peerOpenTimer = null;
  }, 15000);
  return peer;
}

async function createRoom(name) {
  peer = await preparePeer();
  if (!peer) return;
  setupMessage.textContent = 'Opening your room…';
  peer.on('open', (id) => {
    if (peerOpenTimer) {
      window.clearTimeout(peerOpenTimer);
      peerOpenTimer = null;
    }
    hostPeerId = id;
    localPlayerId = 'player-1';
    game = {
      hostId: localPlayerId,
      started: false,
      round: 0,
      roundFinished: false,
      players: [makePlayer(localPlayerId, name, 0)]
    };
    const invite = new URL(location.href);
    invite.search = '';
    invite.hash = '';
    invite.searchParams.set('join', id);
    inviteLink.value = invite.href;
    enterGame();
    renderGame();
  });
  peer.on('connection', (connection) => {
    connection.on('data', (data) => handleHostMessage(connection, data));
    connection.on('close', () => handleDisconnect(connection.peer));
    connection.on('error', () => handleDisconnect(connection.peer));
  });
}

function makePlayer(id, name, index) {
  return {
    id,
    name,
    score: 0,
    roundPoints: 0,
    guesses: [],
    solved: false,
    done: false,
    connected: true,
    color: PLAYER_COLORS[index],
    token: ''
  };
}

function handleHostMessage(connection, data) {
  if (!data || typeof data !== 'object') return;
  if (data.type === 'JOIN') {
    let player = game.players.find((item) => item.token && item.token === data.token);
    if (!player) {
      if (game.started || game.players.length >= 4) {
        connection.send({ type: 'ERROR', message: game.started ? 'This round has already started.' : 'This room already has four players.' });
        connection.close();
        return;
      }
      const cleanName = String(data.name || '').trim().slice(0, 16);
      if (!cleanName || game.players.some((item) => item.name.toLocaleLowerCase() === cleanName.toLocaleLowerCase())) {
        connection.send({ type: 'ERROR', message: cleanName ? 'That name is already in this room.' : 'Enter a name before joining.' });
        connection.close();
        return;
      }
      player = makePlayer(`player-${game.players.length + 1}`, cleanName, game.players.length);
      player.token = String(data.token || '');
      game.players.push(player);
    }
    player.connected = true;
    connections.set(connection.peer, connection);
    peerPlayers.set(connection.peer, player.id);
    connection.send({ type: 'WELCOME', playerId: player.id, game: makePublicGame(), guesses: player.guesses, done: player.done });
    publishGame();
    return;
  }
  if (data.type === 'GUESS') {
    const playerId = peerPlayers.get(connection.peer);
    const player = game.players.find((item) => item.id === playerId);
    if (player) acceptGuess(player, data.word);
  }
}

function handleDisconnect(peerId) {
  const playerId = peerPlayers.get(peerId);
  connections.delete(peerId);
  peerPlayers.delete(peerId);
  const player = game?.players.find((item) => item.id === playerId);
  if (!player) return;
  player.connected = false;
  if (game.started && !player.done) {
    player.done = true;
    player.roundPoints = 0;
  }
  if (game.started) finishRoundIfReady();
  publishGame();
}

async function joinRoom(name) {
  peer = await preparePeer();
  if (!peer) return;
  setupMessage.textContent = 'Connecting to your friend’s room…';
  const token = localStorage.getItem(playerTokenKey) || crypto.randomUUID();
  localStorage.setItem(playerTokenKey, token);
  peer.on('open', () => {
    if (peerOpenTimer) {
      window.clearTimeout(peerOpenTimer);
      peerOpenTimer = null;
    }
    hostPeerId = joinRoomId;
    hostConnection = peer.connect(joinRoomId, { reliable: true });
    hostConnection.on('open', () => {
      hostConnection.send({ type: 'JOIN', name, token });
    });
    hostConnection.on('data', (data) => {
      if (data.type === 'ERROR') {
        setupMessage.textContent = data.message;
        setupForm.querySelector('button').disabled = false;
        hostConnection.close();
      } else if (data.type === 'WELCOME') {
        localPlayerId = data.playerId;
        game = data.game;
        myGuesses = data.guesses || [];
        enterGame();
        renderGame();
      } else if (data.type === 'STATE') {
        game = data.game;
        renderGame();
      } else if (data.type === 'PRIVATE') {
        myGuesses = data.guesses || [];
        renderGame();
      }
    });
    hostConnection.on('close', () => {
      setupMessage.textContent = 'The room host disconnected. Ask them to reopen the game.';
      if (game) showToast('The room host disconnected.');
    });
    hostConnection.on('error', () => {
      setupMessage.textContent = 'Could not reach that room. Ask the host to check their connection.';
      setupForm.querySelector('button').disabled = false;
    });
  });
}

function enterGame() {
  setupScreen.hidden = true;
  gameScreen.hidden = false;
  gameScreen.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function isHost() {
  return localPlayerId === game?.hostId;
}

function sendHostAction(type) {
  if (!isHost()) return;
  if (type === 'START' && !game.started) startRound();
  if (type === 'NEXT' && game.roundFinished) startRound();
}

function startRound() {
  if (!game || game.players.length < 3 || game.players.some((player) => !player.connected)) return;
  const choices = ANSWERS.filter((word) => word !== previousAnswer);
  answer = choices[Math.floor(Math.random() * choices.length)];
  previousAnswer = answer;
  firstSolverId = null;
  game.round += 1;
  game.started = true;
  game.roundFinished = false;
  game.players.forEach((player) => {
    player.guesses = [];
    player.solved = false;
    player.done = false;
    player.roundPoints = 0;
  });
  myGuesses = [];
  currentGuess = '';
  publishGame();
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

function acceptGuess(player, word) {
  if (!game.started || game.roundFinished || player.done || typeof word !== 'string' || !VALID_GUESSES.has(word)) return;
  const result = evaluateGuess(word);
  player.guesses.push({ word, result });
  if (word === answer) {
    player.solved = true;
    player.done = true;
    if (!firstSolverId) firstSolverId = player.id;
    player.roundPoints = 7 - player.guesses.length + (player.id === firstSolverId ? 2 : 0);
  } else if (player.guesses.length === 6) {
    player.done = true;
  }
  myGuesses = player.id === localPlayerId ? player.guesses : myGuesses;
  finishRoundIfReady();
  publishGame();
}

function finishRoundIfReady() {
  if (!game?.started || game.roundFinished || !game.players.every((player) => player.done)) return;
  game.roundFinished = true;
  game.answer = answer;
  game.players.forEach((player) => { player.score += player.roundPoints; });
  publishGame();
}

function renderLobby() {
  lobby.hidden = game.started;
  document.querySelector('.game-topline').hidden = !game.started;
  document.querySelector('#turn-banner').hidden = !game.started;
  playArea.hidden = !game.started || game.roundFinished || !getLocalPlayer()?.connected || getLocalPlayer()?.done;
  roundResult.hidden = !game.roundFinished;
  startButton.hidden = !isHost();
  startButton.disabled = game.players.length < 3 || game.players.some((player) => !player.connected);
  lobbyHint.textContent = isHost()
    ? game.players.length < 3 ? `Invite ${3 - game.players.length} more ${3 - game.players.length === 1 ? 'player' : 'players'} to start.`
      : game.players.some((player) => !player.connected) ? 'Everyone needs to be connected before you start.'
        : 'Everyone is ready. Start the showdown!'
    : 'Waiting for the host to start the showdown.';
  document.querySelector('#room-status').textContent = 'ROOM OPEN';
  lobbyPlayers.replaceChildren();
  game.players.forEach((player) => {
    const item = document.createElement('div');
    item.className = 'lobby-player';
    item.innerHTML = `<span class="player-status${player.connected ? ' online' : ''}"></span><span>${escapeHtml(player.name)}${player.id === localPlayerId ? ' (you)' : ''}</span><small>${player.connected ? 'READY' : 'OFFLINE'}</small>`;
    lobbyPlayers.append(item);
  });
}

function getLocalPlayer() {
  return game?.players.find((player) => player.id === localPlayerId);
}

function renderGame() {
  if (!game) return;
  renderLobby();
  renderScoreboard();
  document.querySelector('#round-label').textContent = `ROUND ${String(game.round).padStart(2, '0')}`;
  document.querySelector('#room-code').textContent = isHost() ? 'HOST' : 'CONNECTED';
  const localPlayer = getLocalPlayer();
  document.querySelector('#current-player').textContent = localPlayer?.name || '';
  document.querySelector('#turn-avatar').textContent = localPlayer?.name.slice(0, 1).toUpperCase() || '?';
  document.querySelector('#turn-avatar').style.background = localPlayer?.color || PLAYER_COLORS[0];
  document.querySelector('#guess-count').textContent = `${Math.max(0, 6 - myGuesses.length)} guesses left`;
  renderBoard();
  renderKeyboard();
  if (game.roundFinished) renderRoundResult();
  else if (game.started && localPlayer?.done) {
    document.querySelector('#turn-banner').hidden = false;
    playArea.hidden = true;
    message.textContent = localPlayer.solved
      ? `You got it in ${myGuesses.length}! Waiting for the others…`
      : `No guesses left. The answer will be revealed when everyone’s done.`;
  } else if (game.started) {
    document.querySelector('#turn-banner').hidden = false;
    showMessage('Type a five-letter word and press Enter.');
  }
}

function renderScoreboard() {
  scoreboard.replaceChildren();
  game.players.forEach((player) => {
    const card = document.createElement('div');
    card.className = `score-card${player.id === localPlayerId ? ' current' : ''}`;
    const status = !game.started ? (player.connected ? 'READY' : 'OFFLINE')
      : game.roundFinished ? `${player.roundPoints} THIS ROUND`
        : player.solved ? 'SOLVED' : player.done ? 'DONE' : `${player.attempts}/6`;
    card.innerHTML = `<div class="score-name">${escapeHtml(player.name)}</div><div class="score-points">${player.score} <small>PTS</small></div><div class="score-name">${status}</div>`;
    scoreboard.append(card);
  });
  scoreboard.hidden = !game.started;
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
      if (myGuesses[row]) {
        tile.textContent = myGuesses[row].word[column];
        tile.classList.add(myGuesses[row].result[column]);
      } else if (row === myGuesses.length && currentGuess[column]) {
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
    if (rowIndex === 2) row.append(makeKey('ENTER', 'wide'));
    for (const letter of letters) {
      const key = makeKey(letter);
      const status = bestKeyStatus(letter);
      if (status) key.classList.add(status);
      row.append(key);
    }
    if (rowIndex === 2) row.append(makeKey('⌫', 'wide'));
    keyboard.append(row);
  });
}

function makeKey(value, extraClass = '') {
  const button = document.createElement('button');
  button.className = `key ${extraClass}`.trim();
  button.type = 'button';
  button.textContent = value;
  button.setAttribute('aria-label', value === '⌫' ? 'Delete letter' : value);
  button.disabled = !playArea.hidden && getLocalPlayer()?.done;
  button.addEventListener('click', () => handleKey(value));
  return button;
}

function bestKeyStatus(letter) {
  let status = '';
  for (let index = myGuesses.length - 1; index >= 0; index -= 1) {
    for (let position = 0; position < 5; position += 1) {
      if (myGuesses[index].word[position] !== letter) continue;
      const guessStatus = myGuesses[index].result[position];
      if (guessStatus === 'correct') return 'correct';
      if (guessStatus === 'present') status = 'present';
      else if (!status) status = 'absent';
    }
  }
  return status;
}

function handleKey(key) {
  if (!game?.started || game.roundFinished || getLocalPlayer()?.done) return;
  if (key === 'ENTER') {
    if (currentGuess.length !== 5) {
      showMessage('That needs five letters.', true);
      return;
    }
    submitGuess();
  } else if (key === '⌫' || key === 'BACKSPACE') {
    currentGuess = currentGuess.slice(0, -1);
    renderBoard();
  } else if (/^[a-z]$/i.test(key) && currentGuess.length < 5) {
    currentGuess += key.toLowerCase();
    renderBoard();
  }
}

function submitGuess() {
  const word = currentGuess;
  if (!VALID_GUESSES.has(word)) {
    showMessage('That word isn’t in the word list. Try another.', true);
    return;
  }
  currentGuess = '';
  if (isHost()) {
    acceptGuess(getLocalPlayer(), word);
  } else if (hostConnection?.open) {
    hostConnection.send({ type: 'GUESS', word });
  } else {
    showMessage('Connection lost. Ask the host to reopen the room.', true);
  }
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle('error', isError);
}

function renderRoundResult() {
  playArea.hidden = true;
  document.querySelector('#turn-banner').hidden = true;
  roundResult.hidden = false;
  const highScore = Math.max(...game.players.map((player) => player.roundPoints));
  const winners = game.players.filter((player) => player.roundPoints === highScore && highScore > 0);
  document.querySelector('#result-title').textContent = highScore === 0
    ? 'The word wins this round!'
    : winners.length === 1 ? `${winners[0].name} takes the round!` : 'It’s a tie!';
  document.querySelector('#result-copy').textContent = `The word was ${game.answer.toUpperCase()}. Points are added to the season score.`;
  const results = document.querySelector('#round-scores');
  results.replaceChildren();
  [...game.players].sort((a, b) => b.roundPoints - a.roundPoints).forEach((player) => {
    const row = document.createElement('div');
    row.className = 'round-score-row';
    const result = player.solved ? `Solved in ${player.attempts}` : 'Didn’t solve';
    row.innerHTML = `<span>${escapeHtml(player.name)} <span class="score-name">· ${result}</span></span><strong>+${player.roundPoints} PTS</strong>`;
    results.append(row);
  });
  nextRoundButton.hidden = !isHost();
  nextRoundButton.textContent = `Play round ${game.round + 1} →`;
}

document.querySelector('#copy-link').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(inviteLink.value);
    document.querySelector('#copy-link').textContent = 'Copied!';
    window.setTimeout(() => { document.querySelector('#copy-link').textContent = 'Copy link'; }, 1400);
  } catch {
    inviteLink.select();
    document.execCommand('copy');
    showToast('Invite link copied.');
  }
});

startButton.addEventListener('click', () => sendHostAction('START'));
nextRoundButton.addEventListener('click', () => sendHostAction('NEXT'));

const rulesModal = document.querySelector('#rules-modal');
const rulesButton = document.querySelector('#rules-button');
const closeRulesButton = document.querySelector('#close-rules');

function openRules() {
  rulesModal.hidden = false;
  closeRulesButton.focus();
}

function closeRules() {
  rulesModal.hidden = true;
  rulesButton.focus();
}

rulesButton.addEventListener('click', openRules);
closeRulesButton.addEventListener('click', closeRules);
rulesModal.addEventListener('click', (event) => {
  if (event.target === rulesModal) closeRules();
});

document.addEventListener('keydown', (event) => {
  if (!rulesModal.hidden) {
    if (event.key === 'Escape') closeRules();
    return;
  }
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (/^[a-z]$/i.test(event.key) || event.key === 'Enter' || event.key === 'Backspace') {
    handleKey(event.key);
    event.preventDefault();
  }
});

setupForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = nameInput.value.trim().slice(0, 16);
  if (!name) {
    setupMessage.textContent = 'Add your name before joining the room.';
    nameInput.focus();
    return;
  }
  localStorage.setItem('word-rush-name', name);
  if (joinRoomId) joinRoom(name);
  else createRoom(name);
});

document.addEventListener('keydown', (event) => {
  if (gameScreen.hidden || playArea.hidden || document.activeElement === nameInput) return;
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
