const tileData = [
  { name: 'START', type: 'start', color: '#245c43', special: '↗' },
  { name: 'Pebble Court', type: 'property', group: 'brown', price: 60, rent: 10 },
  { name: 'Community Chest', type: 'event', special: '✦' },
  { name: 'Tidepool Terrace', type: 'property', group: 'brown', price: 60, rent: 12 },
  { name: 'City Tax', type: 'tax', amount: 100, special: '−$' },
  { name: 'Harbor Line', type: 'railroad', price: 200, rent: 25, special: '↔' },
  { name: 'Seaglass Lane', type: 'property', group: 'light-blue', price: 100, rent: 18 },
  { name: 'Lucky Break', type: 'event', special: '✦' },
  { name: 'Lantern Lane', type: 'property', group: 'light-blue', price: 100, rent: 18 },
  { name: 'Orchard Walk', type: 'property', group: 'light-blue', price: 120, rent: 20 },
  { name: 'Just Visiting', type: 'jail', special: '⌂' },
  { name: 'Maple Street', type: 'property', group: 'pink', price: 140, rent: 24 },
  { name: 'Power Company', type: 'utility', price: 150, special: '⚡' },
  { name: 'Rosewood Row', type: 'property', group: 'pink', price: 140, rent: 24 },
  { name: 'Cedar Court', type: 'property', group: 'pink', price: 160, rent: 28 },
  { name: 'Coastline Line', type: 'railroad', price: 200, rent: 25, special: '↔' },
  { name: 'Market Street', type: 'property', group: 'orange', price: 180, rent: 32 },
  { name: 'Community Chest', type: 'event', special: '✦' },
  { name: 'Boardwalk Market', type: 'property', group: 'orange', price: 180, rent: 32 },
  { name: 'Harbor View', type: 'property', group: 'orange', price: 200, rent: 36 },
  { name: 'Free Parking', type: 'parking', special: 'P' },
  { name: 'Bluebell Avenue', type: 'property', group: 'red', price: 220, rent: 40 },
  { name: 'Lucky Break', type: 'event', special: '✦' },
  { name: 'Moonlight Blvd', type: 'property', group: 'red', price: 220, rent: 40 },
  { name: 'Victory Way', type: 'property', group: 'red', price: 240, rent: 44 },
  { name: 'Garden Line', type: 'railroad', price: 200, rent: 25, special: '↔' },
  { name: 'Skyline Avenue', type: 'property', group: 'yellow', price: 260, rent: 48 },
  { name: 'Maple Heights', type: 'property', group: 'yellow', price: 260, rent: 48 },
  { name: 'Water Works', type: 'utility', price: 150, special: '◉' },
  { name: 'Orchard Row', type: 'property', group: 'yellow', price: 280, rent: 52 },
  { name: 'Go to Timeout', type: 'go-to-jail', special: '!' },
  { name: 'Garden Gate', type: 'property', group: 'green', price: 300, rent: 56 },
  { name: 'Clover Park', type: 'property', group: 'green', price: 300, rent: 56 },
  { name: 'Community Chest', type: 'event', special: '✦' },
  { name: 'Juniper Gardens', type: 'property', group: 'green', price: 320, rent: 60 },
  { name: 'Riverside Line', type: 'railroad', price: 200, rent: 25, special: '↔' },
  { name: 'Lucky Break', type: 'event', special: '✦' },
  { name: 'Crown Point', type: 'property', group: 'dark-blue', price: 350, rent: 70 },
  { name: 'Luxury Tax', type: 'tax', amount: 50, special: '−$' },
  { name: 'Grand Avenue', type: 'property', group: 'dark-blue', price: 400, rent: 80 }
];

const groupColors = { brown: '#8b5a3c', 'light-blue': '#75bfd0', pink: '#d77da1', orange: '#e38a45', red: '#d9564d', yellow: '#e2b83f', green: '#63a276', 'dark-blue': '#416b9d' };
const pawnColors = ['#e46b52', '#367da0', '#daa83d', '#745b92'];
const luckCards = [
  { amount: 120, text: 'A pop-up market is a hit. Collect $120.' },
  { amount: 80, text: 'Found a forgotten envelope. Collect $80.' },
  { amount: -90, text: 'The sidewalk needs repairs. Pay $90.' },
  { amount: -130, text: 'A surprise city fee. Pay $130.' },
  { amount: 160, text: 'Your neighborhood wins a grant. Collect $160.' }
];

const setupView = document.querySelector('#setup-view');
const gameView = document.querySelector('#game-view');
const setupForm = document.querySelector('#setup-form');
const nameInput = document.querySelector('#player-name');
const setupMessage = document.querySelector('#setup-message');
const joinRoomId = new URLSearchParams(location.search).get('join');
const localNameKey = 'block-party-name';
const playerTokenKey = joinRoomId ? `block-party-player-${joinRoomId}` : null;
nameInput.value = localStorage.getItem(localNameKey) || '';

if (joinRoomId) {
  document.querySelector('#setup-mode').textContent = 'JOIN A TABLE';
  document.querySelector('#primary-label').textContent = 'Join the room';
  setupMessage.textContent = 'Add your name and jump into your friend’s game.';
}

let peer = null;
let hostPeerId = null;
let hostConnection = null;
let localPlayerId = null;
let game = null;
let peerConnections = new Map();
let connectionPlayerIds = new Map();

const board = document.querySelector('#board');
const centerKicker = document.querySelector('#center-kicker');
const centerTitle = document.querySelector('#center-title');
const centerMessage = document.querySelector('#center-message');
const diceDisplay = document.querySelector('#dice-display');
const lobbyControls = document.querySelector('#lobby-controls');
const shareZone = document.querySelector('#share-zone');
const inviteLink = document.querySelector('#invite-link');
const startButton = document.querySelector('#start-game');
const lobbyHint = document.querySelector('#lobby-hint');
const rollButton = document.querySelector('#roll-button');
const buyButton = document.querySelector('#buy-button');
const passButton = document.querySelector('#pass-button');
const finishButton = document.querySelector('#finish-button');
const skipButton = document.querySelector('#skip-button');
const tradeButton = document.querySelector('#trade-button');
const tradeAccept = document.querySelector('#trade-accept');
const tradeDecline = document.querySelector('#trade-decline');
const tradeCancel = document.querySelector('#trade-cancel');
const tradeTarget = document.querySelector('#trade-target');
const tradeOffer = document.querySelector('#trade-offer');
const tradeRequest = document.querySelector('#trade-request');
const tradeCash = document.querySelector('#trade-cash');
const tradeRequestCash = document.querySelector('#trade-request-cash');
const actionButtons = [rollButton, buyButton, passButton, finishButton, skipButton];

function showSetupMessage(message) {
  setupMessage.textContent = message;
}

function setConnectionStatus(message, online = false) {
  document.querySelector('#connection-label').textContent = message;
  document.querySelector('#connection-dot').classList.toggle('is-online', online);
  document.querySelector('#room-label').textContent = message;
  document.querySelector('#room-dot').classList.toggle('is-online', online);
}

function makePeer() {
  if (!window.Peer) {
    showSetupMessage('The room connection service did not load. Check your connection and reload the page.');
    return null;
  }
  const instance = new window.Peer();
  instance.on('error', (error) => {
    const message = error.type === 'peer-unavailable'
      ? 'That room is not online. Ask the host to reopen their game tab.'
      : 'Could not connect to the room service. Check your connection and try again.';
    showSetupMessage(message);
    setConnectionStatus('CONNECTION LOST');
  });
  instance.on('disconnected', () => {
    setConnectionStatus('RECONNECTING');
    if (instance.open) instance.reconnect();
  });
  return instance;
}

function makePlayer(name, id, index, isHost = false) {
  return {
    id,
    name,
    color: pawnColors[index % pawnColors.length],
    cash: 1500,
    position: 0,
    properties: [],
    skipNextTurn: false,
    out: false,
    connected: true,
    isHost,
    _token: null,
    _peerId: null
  };
}

function makeGame(hostName) {
  const host = makePlayer(hostName, 'player-1', 0, true);
  return {
    players: [host],
    hostId: host.id,
    started: false,
    phase: 'lobby',
    current: 0,
    lastRoll: null,
    pendingTrade: null,
    message: 'Share the room link to bring everyone to the table.',
    log: [`${host.name} opened the table.`],
    bank: 0
  };
}

function publicGame() {
  if (!game) return null;
  return {
    players: game.players.map(({ _token, _peerId, ...player }) => player),
    hostId: game.hostId,
    started: game.started,
    phase: game.phase,
    current: game.current,
    lastRoll: game.lastRoll,
    pendingTrade: game.pendingTrade,
    message: game.message,
    log: game.log,
    bank: game.bank
  };
}

function broadcastState() {
  const snapshot = { type: 'STATE', game: publicGame() };
  for (const connection of peerConnections.values()) {
    if (connection.open) connection.send(snapshot);
  }
}

function updateGame(message) {
  if (message) game.message = message;
  game.log = game.log.slice(0, 7);
  renderGame();
  broadcastState();
}

function addLog(message) {
  game.log.unshift(message);
}

function hostRoom(name) {
  peer = makePeer();
  if (!peer) return;
  setupForm.querySelector('button').disabled = true;
  showSetupMessage('Opening your table…');
  peer.on('open', (id) => {
    hostPeerId = id;
    localPlayerId = 'player-1';
    game = makeGame(name);
    enterGameView();
    const invite = new URL(location.href);
    invite.search = '';
    invite.hash = '';
    invite.searchParams.set('join', id);
    inviteLink.value = invite.href;
    setConnectionStatus('ROOM OPEN', true);
    renderGame();
  });
  peer.on('connection', (connection) => {
    connection.on('data', (data) => handleHostMessage(connection, data));
    connection.on('close', () => handleDisconnect(connection.peer));
    connection.on('error', () => handleDisconnect(connection.peer));
  });
}

function handleHostMessage(connection, data) {
  if (!data || typeof data !== 'object') return;
  if (data.type === 'JOIN') {
    const reconnecting = game.players.find((player) => player._token && player._token === data.token);
    let player = reconnecting;
    if (!player) {
      if (game.started || game.players.length >= 4) {
        connection.send({ type: 'ERROR', message: game.started ? 'This game has already started.' : 'This table already has four players.' });
        connection.close();
        return;
      }
      const cleanName = String(data.name || 'Neighbor').trim().slice(0, 16) || 'Neighbor';
      player = makePlayer(cleanName, `player-${game.players.length + 1}`, game.players.length);
      player._token = String(data.token || '');
      game.players.push(player);
      addLog(`${player.name} joined the table.`);
    }
    player.connected = true;
    player._peerId = connection.peer;
    peerConnections.set(connection.peer, connection);
    connectionPlayerIds.set(connection.peer, player.id);
    connection.send({ type: 'WELCOME', playerId: player.id, game: publicGame() });
    updateGame(`${player.name} is at the table.`);
    return;
  }

  const playerId = connectionPlayerIds.get(connection.peer);
  if (playerId && data.type === 'ACTION') applyAction(playerId, data.action);
}

function handleDisconnect(peerId) {
  const playerId = connectionPlayerIds.get(peerId);
  peerConnections.delete(peerId);
  connectionPlayerIds.delete(peerId);
  const player = game?.players.find((item) => item.id === playerId);
  if (!player || player._peerId !== peerId) return;
  player.connected = false;
  addLog(`${player.name} disconnected. They can rejoin with their invite link.`);
  updateGame(`${player.name} disconnected. Their place is saved.`);
}

function joinRoom(name) {
  peer = makePeer();
  if (!peer) return;
  setupForm.querySelector('button').disabled = true;
  showSetupMessage('Finding your friend’s table…');
  const token = localStorage.getItem(playerTokenKey) || crypto.randomUUID();
  localStorage.setItem(playerTokenKey, token);
  peer.on('open', () => {
    hostPeerId = joinRoomId;
    hostConnection = peer.connect(joinRoomId, { reliable: true });
    hostConnection.on('open', () => {
      hostConnection.send({ type: 'JOIN', name, token });
      setConnectionStatus('JOINING ROOM', true);
    });
    hostConnection.on('data', (data) => {
      if (data.type === 'ERROR') {
        showSetupMessage(data.message);
        setupForm.querySelector('button').disabled = false;
        hostConnection.close();
        return;
      }
      if (data.type === 'WELCOME') {
        localPlayerId = data.playerId;
        game = data.game;
        enterGameView();
        setConnectionStatus('IN THE ROOM', true);
        renderGame();
      } else if (data.type === 'STATE') {
        game = data.game;
        renderGame();
      }
    });
    hostConnection.on('close', () => setConnectionStatus('RECONNECTING'));
    hostConnection.on('error', () => setConnectionStatus('CONNECTION LOST'));
  });
}

function enterGameView() {
  setupView.hidden = true;
  gameView.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function isHost() {
  return localPlayerId === game?.hostId;
}

function isMyTurn() {
  return game?.players[game.current]?.id === localPlayerId;
}

function sendAction(action) {
  if (isHost()) applyAction(localPlayerId, action);
  else if (hostConnection?.open) hostConnection.send({ type: 'ACTION', action });
}

function activePlayers() {
  return game.players.filter((player) => !player.out);
}

function bankrupt(player, reason) {
  player.out = true;
  player.cash = 0;
  player.properties = [];
  addLog(`${player.name} is out of the game.`);
  const remaining = activePlayers();
  if (remaining.length === 1) {
    game.phase = 'finished';
    game.message = `${remaining[0].name} wins the neighborhood!`;
    addLog(`${remaining[0].name} wins the game.`);
  } else {
    game.phase = 'end';
    game.message = `${player.name} ran out of cash. ${reason}`;
    if (game.players[game.current]?.id === player.id) advanceTurn();
  }
}

function changeCash(player, amount, reason) {
  player.cash += amount;
  if (player.cash < 0) {
    bankrupt(player, reason);
    return false;
  }
  return true;
}

function resolveTile(player) {
  const tile = tileData[player.position];
  if (tile.type === 'property' || tile.type === 'railroad' || tile.type === 'utility') {
    const owner = game.players.find((item) => item.properties.includes(player.position));
    if (!owner) {
      game.phase = 'buy';
      game.message = `${tile.name} is available for $${tile.price}. Buy it or leave it.`;
    } else if (owner.id !== player.id) {
      const ownedInSet = tileData.filter((item, index) => item.group && item.group === tile.group && owner.properties.includes(index)).length;
      const groupSize = tileData.filter((item) => item.group === tile.group).length;
      const ownsGroup = tile.group && ownedInSet === groupSize;
      const railroadsOwned = tileData.filter((item, index) => item.type === 'railroad' && owner.properties.includes(index)).length;
      const utilitiesOwned = tileData.filter((item, index) => item.type === 'utility' && owner.properties.includes(index)).length;
      const rent = tile.type === 'railroad'
        ? tile.rent * (2 ** (railroadsOwned - 1))
        : tile.type === 'utility'
          ? (game.lastRoll[0] + game.lastRoll[1]) * (utilitiesOwned === 2 ? 10 : 4)
          : tile.rent * (ownsGroup ? 2 : 1);
      if (changeCash(player, -rent, `${player.name} could not pay rent.`)) {
        owner.cash += rent;
        game.phase = 'end';
        game.message = `${player.name} paid ${owner.name} $${rent} rent.`;
        addLog(`${player.name} paid $${rent} rent to ${owner.name}.`);
      }
    } else {
      game.phase = 'end';
      game.message = `${tile.name} is already yours. Nice place.`;
    }
  } else if (tile.type === 'tax') {
    if (changeCash(player, -tile.amount, `${player.name} could not pay the city fee.`)) {
      game.bank += tile.amount;
      game.phase = 'end';
      game.message = `The city collects $${tile.amount} from ${player.name}.`;
      addLog(`${player.name} paid a $${tile.amount} city fee.`);
    }
  } else if (tile.type === 'event') {
    const card = luckCards[Math.floor(Math.random() * luckCards.length)];
    if (changeCash(player, card.amount, `${player.name} could not cover the surprise fee.`)) {
      game.bank = Math.max(0, game.bank - Math.max(0, card.amount));
      game.phase = 'end';
      game.message = card.text;
      addLog(`${player.name}: ${card.text}`);
    }
  } else if (tile.type === 'parking') {
    const take = game.bank;
    player.cash += take;
    game.bank = 0;
    game.phase = 'end';
    game.message = take ? `${player.name} found $${take} in the neighborhood pot.` : 'A quiet moment. Enjoy the view.';
    if (take) addLog(`${player.name} collected $${take} from free parking.`);
  } else if (tile.type === 'go-to-jail') {
    player.position = 10;
    player.skipNextTurn = true;
    game.phase = 'end';
    game.message = `${player.name} is taking a one-turn timeout.`;
    addLog(`${player.name} was sent to timeout.`);
  } else {
    game.phase = 'end';
    game.message = tile.type === 'start' ? `${player.name} landed on Start.` : `${player.name} is just visiting.`;
  }
}

function advanceTurn() {
  if (game.phase === 'finished') return;
  let next = game.current;
  for (let count = 0; count < game.players.length; count += 1) {
    next = (next + 1) % game.players.length;
    if (!game.players[next].out) break;
  }
  game.current = next;
  game.phase = 'roll';
  game.lastRoll = null;
  const currentPlayer = game.players[next];
  game.message = currentPlayer.skipNextTurn
    ? `${currentPlayer.name} has a timeout to serve.`
    : `${currentPlayer.name}, roll when you’re ready.`;
}

function applyAction(playerId, action) {
  if (!game || !action || typeof action.type !== 'string') return;
  const player = game.players.find((item) => item.id === playerId);
  if (!player || player.out) return;

  if (action.type === 'START' && isHost() && playerId === game.hostId && !game.started && game.players.length >= 2) {
    game.started = true;
    game.phase = 'roll';
    game.current = 0;
    game.message = `${game.players[0].name}, roll when you’re ready.`;
    addLog('The game is on.');
  } else if (playerId === game.players[game.current]?.id || (game.pendingTrade && [game.pendingTrade.from, game.pendingTrade.to].includes(playerId))) {
    if (action.type === 'ROLL' && game.started && game.phase === 'roll' && !player.skipNextTurn) {
      const first = Math.floor(Math.random() * 6) + 1;
      const second = Math.floor(Math.random() * 6) + 1;
      const previousPosition = player.position;
      player.position = (previousPosition + first + second) % tileData.length;
      if (player.position < previousPosition) {
        player.cash += 200;
        game.message = `${player.name} passed Start and collected $200.`;
        addLog(`${player.name} passed Start and collected $200.`);
      }
      game.lastRoll = [first, second];
      resolveTile(player);
      addLog(`${player.name} rolled ${first} + ${second} and landed on ${tileData[player.position].name}.`);
    } else if (action.type === 'BUY' && game.phase === 'buy') {
      const tile = tileData[player.position];
      const alreadyOwned = game.players.some((item) => item.properties.includes(player.position));
      if (!['property', 'railroad', 'utility'].includes(tile.type) || alreadyOwned || player.cash < tile.price) return;
      player.cash -= tile.price;
      player.properties.push(player.position);
      game.phase = 'end';
      game.message = `${player.name} bought ${tile.name} for $${tile.price}.`;
      addLog(`${player.name} bought ${tile.name}.`);
    } else if (action.type === 'PASS' && game.phase === 'buy') {
      game.phase = 'end';
      game.message = `${player.name} left ${tileData[player.position].name} for the next neighbor.`;
      addLog(`${player.name} passed on ${tileData[player.position].name}.`);
    } else if (action.type === 'TRADE_PROPOSE') {
      const recipient = game.players.find((item) => item.id === action.to);
      const offerProperties = [...new Set((Array.isArray(action.offerProperties) ? action.offerProperties : []).map(Number))];
      const requestProperties = [...new Set((Array.isArray(action.requestProperties) ? action.requestProperties : []).map(Number))];
      const cash = Math.floor(Math.max(0, Number(action.cash) || 0));
      const requestCash = Math.floor(Math.max(0, Number(action.requestCash) || 0));

      if (!recipient || recipient.id === player.id || recipient.out) {
        game.message = 'Pick a neighbor to trade with.';
        updateGame();
        return;
      }
      if (offerProperties.some((tileIndex) => !player.properties.includes(tileIndex)) || requestProperties.some((tileIndex) => !recipient.properties.includes(tileIndex))) {
        game.message = 'A property in this offer is no longer owned by the player trading it.';
        updateGame();
        return;
      }
      if (!offerProperties.length && !requestProperties.length && cash === 0 && requestCash === 0) {
        game.message = 'Add a property or some cash before sending a trade offer.';
        updateGame();
        return;
      }
      if (player.cash < cash || recipient.cash < requestCash) {
        game.message = 'One of you does not have enough cash for this offer.';
        updateGame();
        return;
      }

      game.pendingTrade = {
        from: player.id,
        to: recipient.id,
        offerProperties,
        requestProperties,
        cash,
        requestCash
      };
      game.phase = 'trade';
      game.message = `${player.name} is offering ${recipient.name} a trade.`;
      addLog(`${player.name} proposed a trade to ${recipient.name}.`);
    } else if (action.type === 'TRADE_CANCEL' && game.pendingTrade && game.pendingTrade.from === player.id) {
      game.pendingTrade = null;
      game.phase = 'end';
      game.message = `${player.name} canceled the trade.`;
      addLog(`${player.name} canceled the trade.`);
    } else if (action.type === 'TRADE_DECLINE' && game.pendingTrade && game.pendingTrade.to === player.id) {
      game.pendingTrade = null;
      game.phase = 'end';
      game.message = `${player.name} declined the trade.`;
      addLog(`${player.name} declined the trade.`);
    } else if (action.type === 'TRADE_ACCEPT' && game.pendingTrade && game.pendingTrade.to === player.id) {
      const trade = game.pendingTrade;
      const proposer = game.players.find((item) => item.id === trade.from);
      const recipient = game.players.find((item) => item.id === trade.to);
      if (!proposer || !recipient) return;

      if (proposer.cash < trade.cash || recipient.cash < trade.requestCash
        || trade.offerProperties.some((tileIndex) => !proposer.properties.includes(tileIndex))
        || trade.requestProperties.some((tileIndex) => !recipient.properties.includes(tileIndex))) {
        game.pendingTrade = null;
        game.phase = 'end';
        game.message = 'The trade could not be completed because its terms changed.';
        updateGame();
        return;
      }
      proposer.cash += trade.requestCash - trade.cash;
      recipient.cash += trade.cash - trade.requestCash;
      proposer.properties = proposer.properties.filter((tileIndex) => !trade.offerProperties.includes(tileIndex));
      recipient.properties = recipient.properties.filter((tileIndex) => !trade.requestProperties.includes(tileIndex));
      proposer.properties.push(...trade.requestProperties);
      recipient.properties.push(...trade.offerProperties);

      game.pendingTrade = null;
      game.phase = 'end';
      game.message = `${player.name} accepted the trade with ${proposer.name}.`;
      addLog(`${player.name} completed a trade with ${proposer.name}.`);
    } else if (action.type === 'END' && game.phase === 'roll' && player.skipNextTurn) {
      player.skipNextTurn = false;
      addLog(`${player.name} served a timeout.`);
      advanceTurn();
    } else if (action.type === 'END' && game.phase === 'end') {
      advanceTurn();
    } else {
      return;
    }
  } else {
    return;
  }
  updateGame();
}

function getBoardCoordinates(index) {
  const positions = [];
  for (let column = 1; column <= 11; column += 1) positions.push({ row: 1, column });
  for (let row = 2; row <= 11; row += 1) positions.push({ row, column: 11 });
  for (let column = 10; column >= 1; column -= 1) positions.push({ row: 11, column });
  for (let row = 10; row >= 2; row -= 1) positions.push({ row, column: 1 });
  return positions[index] || { row: 6, column: 6 };
}

function createTile(index) {
  const tile = tileData[index];
  const cell = document.createElement('div');
  const { row, column } = getBoardCoordinates(index);
  cell.className = `board-tile tile-type-${tile.type}`;
  cell.style.gridRow = String(row);
  cell.style.gridColumn = String(column);
  cell.setAttribute('aria-label', `${tile.name}${tile.price ? `, costs $${tile.price}` : ''}`);

  if (tile.group) {
    const colorBar = document.createElement('span');
    colorBar.className = 'tile-color';
    colorBar.style.backgroundColor = groupColors[tile.group];
    cell.append(colorBar);
  }

  const indexLabel = document.createElement('span');
  indexLabel.className = 'tile-index';
  indexLabel.textContent = String(index + 1).padStart(2, '0');
  cell.append(indexLabel);

  const label = document.createElement('span');
  label.className = 'tile-label';
  label.textContent = tile.name;
  cell.append(label);

  if (tile.price) {
    const price = document.createElement('span');
    price.className = 'tile-price';
    price.textContent = `$${tile.price}`;
    cell.append(price);
  } else {
    const special = document.createElement('span');
    special.className = 'tile-special-mark';
    special.setAttribute('aria-hidden', 'true');
    special.textContent = tile.special || '';
    cell.append(special);
  }

  const tokens = document.createElement('span');
  tokens.className = 'tile-tokens';
  game.players.filter((player) => !player.out && player.position === index).forEach((player) => {
    const token = document.createElement('span');
    token.className = 'player-token';
    token.style.backgroundColor = player.color;
    token.textContent = player.name.charAt(0).toUpperCase();
    token.title = player.name;
    tokens.append(token);
  });
  cell.append(tokens);

  const owner = game.players.find((player) => player.properties.includes(index));
  if (owner) {
    const ownerDot = document.createElement('span');
    ownerDot.className = 'tile-owner';
    ownerDot.style.backgroundColor = owner.color;
    ownerDot.setAttribute('aria-label', `Owned by ${owner.name}`);
    cell.append(ownerDot);
  }
  return cell;
}

function renderBoard() {
  board.querySelectorAll('.board-tile').forEach((tile) => tile.remove());
  tileData.forEach((_, index) => board.append(createTile(index)));
}

function renderPlayers() {
  const playerList = document.querySelector('#player-list');
  playerList.replaceChildren();
  game.players.forEach((player, index) => {
    const row = document.createElement('div');
    row.className = `player-row${index === game.current && game.started ? ' is-current' : ''}${player.out ? ' is-out' : ''}`;
    const swatch = document.createElement('span');
    swatch.className = 'player-swatch';
    swatch.style.backgroundColor = player.color;
    swatch.textContent = player.name.charAt(0).toUpperCase();
    const info = document.createElement('div');
    info.className = 'player-info';
    const name = document.createElement('div');
    name.className = 'player-name';
    name.textContent = player.name + (player.id === localPlayerId ? ' (you)' : '');
    const meta = document.createElement('div');
    meta.className = 'player-meta';
    meta.textContent = player.out ? 'OUT' : player.connected ? `${player.properties.length} STREETS` : 'RECONNECTING';
    const money = document.createElement('span');
    money.className = 'player-money';
    money.textContent = player.out ? '—' : `$${player.cash.toLocaleString()}`;
    info.append(name, meta);
    row.append(swatch, info, money);
    playerList.append(row);
  });
  document.querySelector('#player-count').textContent = `${game.players.length} / 4`;
}

function renderTradeControls() {
  const tradePanel = document.querySelector('#trade-panel');
  const tradeTarget = document.querySelector('#trade-target');
  const tradeOffer = document.querySelector('#trade-offer');
  const tradeRequest = document.querySelector('#trade-request');
  const tradeCash = document.querySelector('#trade-cash');
  const tradeRequestCash = document.querySelector('#trade-request-cash');
  const tradeButton = document.querySelector('#trade-button');
  const tradeAccept = document.querySelector('#trade-accept');
  const tradeDecline = document.querySelector('#trade-decline');
  const tradeCancel = document.querySelector('#trade-cancel');
  const tradeMessage = document.querySelector('#trade-message');

  tradeTarget.replaceChildren();
  tradeOffer.replaceChildren();
  tradeRequest.replaceChildren();

  if (!game.started || game.phase === 'finished') {
    tradePanel.hidden = true;
    return;
  }

  const current = game.players[game.current];
  const currentPlayer = game.players.find((player) => player.id === localPlayerId) || current;
  const isCurrentPlayer = current.id === localPlayerId;

  if (game.pendingTrade) {
    const trade = game.pendingTrade;
    const isRecipient = trade.to === localPlayerId;
    const isProposer = trade.from === localPlayerId;
    tradePanel.hidden = false;
    tradeTarget.disabled = true;
    tradeOffer.disabled = true;
    tradeRequest.disabled = true;
    tradeCash.disabled = true;
    tradeRequestCash.disabled = true;
    tradeButton.hidden = true;
    tradeAccept.hidden = !isRecipient;
    tradeDecline.hidden = !isRecipient;
    tradeCancel.hidden = !isProposer;
    const offeredNames = (trade.offerProperties || []).map((tileIndex) => tileData[tileIndex].name).join(', ');
    const requestedNames = (trade.requestProperties || []).map((tileIndex) => tileData[tileIndex].name).join(', ');
    const offerTerms = [offeredNames, trade.cash ? `+$${trade.cash}` : ''].filter(Boolean).join(' and ') || 'nothing';
    const requestTerms = [requestedNames, trade.requestCash ? `+$${trade.requestCash}` : ''].filter(Boolean).join(' and ') || 'nothing';
    tradeMessage.textContent = isRecipient
      ? `${game.players.find((player) => player.id === trade.from)?.name || 'A neighbor'} offers ${offerTerms} for ${requestTerms}.`
      : isProposer
        ? `Waiting for ${game.players.find((player) => player.id === trade.to)?.name || 'a neighbor'} to respond.`
        : 'A trade is on the table.';
    return;
  }

  tradePanel.hidden = !(isCurrentPlayer && (game.phase === 'roll' || game.phase === 'end'));
  tradeTarget.disabled = !isCurrentPlayer;
  tradeOffer.disabled = !isCurrentPlayer;
  tradeRequest.disabled = !isCurrentPlayer;
  tradeCash.disabled = !isCurrentPlayer;
  tradeRequestCash.disabled = !isCurrentPlayer;
  tradeButton.hidden = !isCurrentPlayer;
  tradeButton.disabled = !isCurrentPlayer;
  tradeAccept.hidden = true;
  tradeDecline.hidden = true;
  tradeCancel.hidden = true;

  const neighbors = game.players.filter((player) => player.id !== currentPlayer.id && !player.out);

  if (isCurrentPlayer) {
    const emptyTarget = document.createElement('option');
    emptyTarget.value = '';
    emptyTarget.textContent = 'Choose a neighbor';
    tradeTarget.append(emptyTarget);
    neighbors.forEach((player) => {
      const option = document.createElement('option');
      option.value = player.id;
      option.textContent = player.name;
      tradeTarget.append(option);
    });

    tradeOffer.multiple = true;
    tradeOffer.size = 4;
    currentPlayer.properties.forEach((tileIndex) => {
      const option = document.createElement('option');
      option.value = String(tileIndex);
      option.textContent = `${tileData[tileIndex].name} · $${tileData[tileIndex].price}`;
      tradeOffer.append(option);
    });

    tradeRequest.multiple = true;
    tradeRequest.size = 4;
    neighbors.forEach((player) => {
      player.properties.forEach((tileIndex) => {
        const option = document.createElement('option');
        option.value = `${player.id}:${tileIndex}`;
        option.textContent = `${player.name} · ${tileData[tileIndex].name}`;
        tradeRequest.append(option);
      });
    });

    const offerValues = [...tradeOffer.selectedOptions].map((option) => Number(option.value));
    const requestValues = [...tradeRequest.selectedOptions].map((option) => option.value);
    const cashValue = Math.max(0, Number(tradeCash.value) || 0);
    const requestCashValue = Math.max(0, Number(tradeRequestCash.value) || 0);
    const requestMatchesTarget = requestValues.every((value) => value.startsWith(`${tradeTarget.value}:`));
    tradeButton.disabled = !tradeTarget.value || !requestMatchesTarget || (!offerValues.length && !requestValues.length && cashValue === 0 && requestCashValue === 0);
    tradeCash.value = String(cashValue || 0);
    tradeRequestCash.value = String(requestCashValue || 0);
    tradeMessage.textContent = tradeButton.disabled
      ? 'Choose a neighbor and add property or cash to either side of the deal.'
      : 'Bundle properties and cash on both sides of the deal.';
  } else {
    tradeMessage.textContent = `Waiting for ${current.name} to make a move.`;
  }
}

function renderActions() {
  actionButtons.forEach((button) => { button.hidden = true; });
  if (!game.started || game.phase === 'finished' || game.phase === 'trade') return;
  const current = game.players[game.current];
  const myTurn = current.id === localPlayerId;
  if (game.phase === 'roll' && current.skipNextTurn) {
    skipButton.hidden = !myTurn;
    skipButton.disabled = !current.connected;
  } else if (game.phase === 'roll') {
    rollButton.hidden = false;
    rollButton.disabled = !myTurn || !current.connected;
  } else if (game.phase === 'buy') {
    const tile = tileData[current.position];
    buyButton.hidden = false;
    buyButton.disabled = !myTurn || current.cash < tile.price;
    passButton.hidden = false;
    passButton.disabled = !myTurn;
  } else if (game.phase === 'end') {
    finishButton.hidden = !myTurn;
    finishButton.disabled = !current.connected;
  }
}

function renderGame() {
  if (!game) return;
  renderBoard();
  renderPlayers();
  renderActions();
  renderTradeControls();

  const current = game.players[game.current];
  document.querySelector('#board-turn').textContent = game.started
    ? game.phase === 'finished' ? 'GAME OVER' : `${current.name.toUpperCase()}’S TURN`
    : 'WAITING FOR PLAYERS';
  document.querySelector('#turn-number').textContent = game.started ? `#${game.current + 1}` : '—';
  document.querySelector('#turn-heading').textContent = game.phase === 'finished' ? 'Neighborhood champ' : game.started ? `${current.name}’s move` : 'Make your move';
  document.querySelector('#turn-copy').textContent = game.started
    ? game.phase === 'finished' ? game.message : current.id === localPlayerId ? game.message : `Waiting for ${current.name} to play.`
    : game.message;
  centerKicker.textContent = game.phase === 'finished' ? 'GAME OVER' : game.started ? 'THE NEIGHBORHOOD' : 'ROOM LOBBY';
  centerTitle.innerHTML = game.phase === 'finished'
    ? `${escapeHtml(activePlayers()[0]?.name || 'A neighbor')}<br>wins the block!`
    : game.started ? `${escapeHtml(current.name)}’s<br>turn` : game.players.length < 2 ? 'Waiting for<br>the neighbors' : 'The table is<br>ready';
  centerMessage.textContent = game.message;
  diceDisplay.children[0].textContent = game.lastRoll ? String(game.lastRoll[0]) : '—';
  diceDisplay.children[1].textContent = game.lastRoll ? String(game.lastRoll[1]) : '—';

  lobbyControls.hidden = game.started;
  shareZone.hidden = !isHost() || game.started;
  startButton.hidden = !isHost() || game.started;
  startButton.disabled = game.players.length < 2 || game.players.some((player) => !player.connected);
  lobbyHint.textContent = isHost()
    ? game.players.length < 2 ? 'Invite at least one friend to start.' : game.players.some((player) => !player.connected) ? 'Everyone needs to be connected before you start.' : `${game.players.length} players are ready.`
    : 'Waiting for the host to start the game.';

  const feed = document.querySelector('#event-log');
  feed.replaceChildren();
  game.log.slice(0, 5).forEach((message) => {
    const entry = document.createElement('li');
    entry.textContent = message;
    feed.append(entry);
  });
  setConnectionStatus(game.players.some((player) => !player.connected) ? 'PLAYER RECONNECTING' : 'IN THE ROOM', game.players.every((player) => player.connected));
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

setupForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = nameInput.value.trim().slice(0, 16);
  if (!name) {
    showSetupMessage('Add your name before joining the table.');
    nameInput.focus();
    return;
  }
  localStorage.setItem(localNameKey, name);
  if (joinRoomId) joinRoom(name);
  else hostRoom(name);
});

document.querySelector('#copy-link').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(inviteLink.value);
    document.querySelector('#copy-link').textContent = '✓';
    setTimeout(() => { document.querySelector('#copy-link').textContent = '⧉'; }, 1400);
  } catch {
    inviteLink.select();
    document.execCommand('copy');
    showSetupMessage('Invite link copied.');
  }
});

startButton.addEventListener('click', () => sendAction({ type: 'START' }));
rollButton.addEventListener('click', () => sendAction({ type: 'ROLL' }));
buyButton.addEventListener('click', () => sendAction({ type: 'BUY' }));
passButton.addEventListener('click', () => sendAction({ type: 'PASS' }));
finishButton.addEventListener('click', () => sendAction({ type: 'END' }));
skipButton.addEventListener('click', () => sendAction({ type: 'END' }));
tradeButton.addEventListener('click', () => {
  const targetId = tradeTarget.value;
  const offerProperties = [...tradeOffer.selectedOptions].map((option) => Number(option.value));
  const requestProperties = [...tradeRequest.selectedOptions]
    .filter((option) => option.value.startsWith(`${targetId}:`))
    .map((option) => Number(option.value.split(':')[1]));
  const cashValue = Math.floor(Math.max(0, Number(tradeCash.value) || 0));
  const requestCashValue = Math.floor(Math.max(0, Number(tradeRequestCash.value) || 0));

  if (!targetId || (!offerProperties.length && !requestProperties.length && cashValue === 0 && requestCashValue === 0)) {
    const current = game.players[game.current];
    game.message = `Choose a neighbor and offer something before trading with ${current.name}.`;
    renderGame();
    return;
  }

  sendAction({
    type: 'TRADE_PROPOSE',
    to: targetId,
    offerProperties,
    requestProperties,
    cash: cashValue,
    requestCash: requestCashValue
  });
});
tradeAccept.addEventListener('click', () => sendAction({ type: 'TRADE_ACCEPT' }));
tradeDecline.addEventListener('click', () => sendAction({ type: 'TRADE_DECLINE' }));
tradeCancel.addEventListener('click', () => sendAction({ type: 'TRADE_CANCEL' }));

window.addEventListener('beforeunload', (event) => {
  if (isHost() && game?.started) {
    event.preventDefault();
    event.returnValue = '';
  }
});
