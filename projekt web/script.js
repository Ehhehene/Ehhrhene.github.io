const canvas = document.getElementById('sceneCanvas');
const ctx = canvas.getContext('2d');
const msgBar = document.getElementById('message-bar');

let state = {};

function resetGame() {
  state = {
    wall: 1,
    inventory: [],
    selectedItem: null,
    rugMoved: false,
    smallKeyTaken: false,
    clockFixed: false,
    handsTaken: false,
    drawerUnlocked: false,
    screwdriverTaken: false,
    noteTaken: false,
    paintingMoved: false,
    safeUnlocked: false,
    doorKeyTaken: false,
    ventOpened: false,
    safeInput: "",
    blueKeyTaken: false,
    windowRevealed: false,
    books: [2, 0, 3, 1],
    selectedBookIdx: null,
    can1Taken: false,
    can2Taken: false,
    cabinetOpened: false,
    can3Taken: false,
    plantWatered: 0,
    greenKeyTaken: false,
    locks: {
      yellow: false,
      blue: false,
      green: false
    }
  };
  document.getElementById('win-screen').classList.add('hidden');
  document.getElementById('safe-modal').classList.add('hidden');
  document.getElementById('books-modal').classList.add('hidden');
  document.getElementById('door-modal').classList.add('hidden');
  setMessage("STĚNA 1: VIDÍŠ ČERNÉ DVEŘE A PENDLOVKY.");
  renderInventory();
  drawScene();
}

function setMessage(text) {
  msgBar.textContent = text;
}

const canSvg = `<svg width="36" height="36" viewBox="0 0 12 12" shape-rendering="crispEdges">
  <rect x="4" y="4" width="5" height="5" fill="#4da6ff"/>
  <rect x="5" y="2" width="3" height="2" fill="#4da6ff"/>
  <rect x="6" y="3" width="1" height="1" fill="#000000"/>
  <rect x="9" y="5" width="2" height="1" fill="#4da6ff"/>
  <rect x="2" y="5" width="2" height="1" fill="#4da6ff"/>
  <rect x="1" y="4" width="2" height="1" fill="#80c1ff"/>
</svg>`;

const ITEMS = {
  hands: {
    name: "RUČIČKY HODIN",
    svg: `<svg width="36" height="36" viewBox="0 0 12 12" shape-rendering="crispEdges">
            <rect x="4" y="2" width="2" height="7" fill="#ffff00"/>
            <rect x="3" y="3" width="4" height="1" fill="#ffff00"/>
            <rect x="4" y="7" width="6" height="2" fill="#ffff00"/>
            <rect x="8" y="6" width="1" height="4" fill="#ffff00"/>
          </svg>`
  },
  smallKey: {
    name: "MALÝ KLÍČEK",
    svg: `<svg width="36" height="36" viewBox="0 0 12 12" shape-rendering="crispEdges">
            <rect x="2" y="4" width="4" height="4" fill="#ffaa00"/>
            <rect x="3" y="5" width="2" height="2" fill="#000000"/>
            <rect x="6" y="5" width="5" height="2" fill="#ffaa00"/>
            <rect x="8" y="7" width="1" height="2" fill="#ffaa00"/>
            <rect x="10" y="7" width="1" height="2" fill="#ffaa00"/>
          </svg>`
  },
  screwdriver: {
    name: "ŠROUBOVÁK",
    svg: `<svg width="36" height="36" viewBox="0 0 12 12" shape-rendering="crispEdges">
            <rect x="2" y="7" width="3" height="3" fill="#ff4444"/>
            <rect x="5" y="5" width="2" height="2" fill="#cccccc"/>
            <rect x="7" y="3" width="2" height="2" fill="#cccccc"/>
            <rect x="9" y="2" width="1" height="1" fill="#ffffff"/>
          </svg>`
  },
  note: {
    name: "VZKAZ (ČAS JE KLÍČEM)",
    svg: `<svg width="36" height="36" viewBox="0 0 12 12" shape-rendering="crispEdges">
            <rect x="3" y="2" width="6" height="8" fill="#ffffff"/>
            <rect x="4" y="4" width="4" height="1" fill="#000000"/>
            <rect x="4" y="6" width="3" height="1" fill="#000000"/>
            <rect x="4" y="8" width="4" height="1" fill="#ff0000"/>
          </svg>`
  },
  can1: { name: "KONVICE S VODOU", svg: canSvg },
  can2: { name: "KONVICE S VODOU", svg: canSvg },
  can3: { name: "KONVICE S VODOU", svg: canSvg },
  doorKey: {
    name: "ŽLUTÝ KLÍČ",
    svg: `<svg width="36" height="36" viewBox="0 0 12 12" shape-rendering="crispEdges">
            <rect x="1" y="3" width="5" height="6" fill="#ffff00"/>
            <rect x="2" y="4" width="3" height="4" fill="#000000"/>
            <rect x="6" y="5" width="5" height="2" fill="#ffff00"/>
            <rect x="7" y="7" width="1" height="3" fill="#ffff00"/>
            <rect x="9" y="7" width="2" height="3" fill="#ffff00"/>
          </svg>`
  },
  blueKey: {
    name: "MODRÝ KLÍČ",
    svg: `<svg width="36" height="36" viewBox="0 0 12 12" shape-rendering="crispEdges">
            <rect x="1" y="3" width="5" height="6" fill="#3388ff"/>
            <rect x="2" y="4" width="3" height="4" fill="#000000"/>
            <rect x="6" y="5" width="5" height="2" fill="#3388ff"/>
            <rect x="7" y="7" width="1" height="3" fill="#3388ff"/>
            <rect x="9" y="7" width="2" height="3" fill="#3388ff"/>
          </svg>`
  },
  greenKey: {
    name: "ZELENÝ KLÍČ",
    svg: `<svg width="36" height="36" viewBox="0 0 12 12" shape-rendering="crispEdges">
            <rect x="1" y="3" width="5" height="6" fill="#33cc33"/>
            <rect x="2" y="4" width="3" height="4" fill="#000000"/>
            <rect x="6" y="5" width="5" height="2" fill="#33cc33"/>
            <rect x="7" y="7" width="1" height="3" fill="#33cc33"/>
            <rect x="9" y="7" width="2" height="3" fill="#33cc33"/>
          </svg>`
  }
};

function addItem(id) {
  if (!state.inventory.includes(id)) {
    state.inventory.push(id);
    renderInventory();
  }
}

function removeItem(id) {
  state.inventory = state.inventory.filter(item => item !== id);
  if (state.selectedItem === id) state.selectedItem = null;
  renderInventory();
}

function renderInventory() {
  const slots = document.querySelectorAll('.inv-slot');
  slots.forEach((slot, idx) => {
    slot.innerHTML = '';
    slot.classList.remove('selected');
    const itemId = state.inventory[idx];
    if (itemId && ITEMS[itemId]) {
      slot.innerHTML = ITEMS[itemId].svg;
      if (state.selectedItem === itemId) {
        slot.classList.add('selected');
      }
    }
  });
}

document.querySelectorAll('.inv-slot').forEach((slot, idx) => {
  slot.addEventListener('click', () => {
    const itemId = state.inventory[idx];
    if (!itemId) {
      state.selectedItem = null;
      renderInventory();
      return;
    }
    if (state.selectedItem === itemId) {
      state.selectedItem = null;
      setMessage("PŘEDMĚT ODLOŽEN.");
    } else {
      state.selectedItem = itemId;
      setMessage("VYBRÁNO: " + ITEMS[itemId].name);
    }
    renderInventory();
  });
});

document.getElementById('btn-left').addEventListener('click', () => {
  state.wall = state.wall === 1 ? 4 : state.wall - 1;
  onWallChange();
});

document.getElementById('btn-right').addEventListener('click', () => {
  state.wall = state.wall === 4 ? 1 : state.wall + 1;
  onWallChange();
});

function onWallChange() {
  const names = {
    1: "STĚNA 1: VÝCHODOVÉ DVEŘE A PENDLOVKY.",
    2: "STĚNA 2: PRACOVNÍ STŮL A POLIČKA S KNIHAMI.",
    3: "STĚNA 3: VELKÝ OBRAZ A KVĚTINÁČ.",
    4: "STĚNA 4: OKNO, VĚTRACÍ MŘÍŽKA A SKŘÍŇKA."
  };
  setMessage(names[state.wall]);
  drawScene();
}

function drawRoomBase() {
  ctx.fillStyle = '#7e7e7e';
  ctx.fillRect(0, 0, 160, 86);
  ctx.fillStyle = '#c4c4c4';
  ctx.fillRect(0, 86, 160, 24);
}

function drawWateringCan(x, y) {
  ctx.fillStyle = '#4da6ff';
  ctx.fillRect(x, y, 7, 6);
  ctx.fillRect(x + 1, y - 2, 5, 2);
  ctx.fillStyle = '#000000';
  ctx.fillRect(x + 2, y - 1, 3, 1);
  ctx.fillStyle = '#4da6ff';
  ctx.fillRect(x + 7, y + 1, 2, 2);
  ctx.fillRect(x - 3, y + 1, 3, 2);
  ctx.fillStyle = '#80c1ff';
  ctx.fillRect(x - 4, y, 2, 2);
}

function drawScene() {
  drawRoomBase();
  if (state.wall === 1) drawWall1();
  if (state.wall === 2) drawWall2();
  if (state.wall === 3) drawWall3();
  if (state.wall === 4) drawWall4();
}

function drawWall1() {
  ctx.fillStyle = '#000000';
  ctx.fillRect(18, 8, 44, 78);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(55, 45, 3, 3);

  if (!state.locks.yellow) {
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(38, 28, 4, 4);
  }
  if (!state.locks.blue) {
    ctx.fillStyle = '#3388ff';
    ctx.fillRect(38, 43, 4, 4);
  }
  if (!state.locks.green) {
    ctx.fillStyle = '#33cc33';
    ctx.fillRect(38, 58, 4, 4);
  }

  ctx.fillStyle = '#4a3525';
  if (!state.rugMoved) {
    ctx.fillRect(16, 90, 48, 10);
  } else {
    ctx.fillRect(6, 93, 32, 8);
    if (!state.smallKeyTaken) {
      ctx.fillStyle = '#ffaa00';
      ctx.fillRect(36, 93, 6, 3);
      ctx.fillRect(42, 94, 4, 1);
    }
  }

  if (!state.can1Taken) {
    drawWateringCan(145, 84);
  }

  ctx.fillStyle = '#a66b49';
  ctx.fillRect(110, 32, 38, 62);
  ctx.fillStyle = '#c8bfe7';
  ctx.fillRect(116, 44, 26, 42);
  ctx.fillStyle = '#c49a76';
  ctx.fillRect(127, 46, 4, 28);
  ctx.fillRect(124, 72, 10, 10);

  ctx.fillStyle = '#e5d4a1';
  ctx.fillRect(116, 14, 26, 28);
  ctx.fillRect(113, 18, 32, 20);
  ctx.fillStyle = '#c49a76';
  ctx.fillRect(120, 19, 18, 18);

  ctx.fillStyle = '#ffff00';
  const dots = [
    [128, 20], [133, 22], [135, 27], [133, 32],
    [128, 34], [123, 32], [121, 27], [123, 22]
  ];
  dots.forEach(([x, y]) => ctx.fillRect(x, y, 2, 2));

  if (state.clockFixed) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(128, 27, 8, 2);
    ctx.fillRect(128, 26, 6, 1);
  }
}

function drawWall2() {
  ctx.fillStyle = '#7a4928';
  ctx.fillRect(30, 56, 100, 8);
  ctx.fillStyle = '#5c351b';
  ctx.fillRect(34, 64, 8, 30);
  ctx.fillRect(118, 64, 8, 30);
  ctx.fillStyle = '#8f5834';
  ctx.fillRect(54, 64, 52, 16);
  ctx.fillStyle = '#ffff00';
  ctx.fillRect(78, 70, 4, 4);

  if (!state.noteTaken) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(45, 50, 10, 6);
    ctx.fillStyle = '#cccccc';
    ctx.fillRect(47, 52, 5, 2);
  }

  if (!state.can2Taken) {
    drawWateringCan(112, 50);
  }

  ctx.fillStyle = '#5c351b';
  ctx.fillRect(18, 26, 44, 4);
  ctx.fillRect(22, 30, 3, 6);
  ctx.fillRect(55, 30, 3, 6);

  const bookColors = ['#ff3333', '#33cc33', '#3388ff', '#ffff33'];
  let startX = 22;
  for (let i = 0; i < 4; i++) {
    let colorIdx = state.books[i];
    ctx.fillStyle = bookColors[colorIdx];
    ctx.fillRect(startX + (i * 9), 16, 7, 10);
    ctx.fillStyle = '#000000';
    ctx.fillRect(startX + (i * 9) + 2, 18, 3, 1);
  }

  if (!state.blueKeyTaken && isBooksCorrect()) {
    ctx.fillStyle = '#3388ff';
    ctx.fillRect(36, 21, 6, 3);
    ctx.fillRect(42, 22, 4, 1);
  }
}

function isBooksCorrect() {
  const correct = [0, 1, 2, 3];
  return state.books.every((val, idx) => val === correct[idx]);
}

function drawWall3() {
  drawFlowerPot();

  if (state.paintingMoved) {
    ctx.fillStyle = '#333333';
    ctx.fillRect(62, 28, 36, 36);
    ctx.fillStyle = '#555555';
    ctx.fillRect(65, 31, 30, 30);
    ctx.fillStyle = state.safeUnlocked ? '#00ff00' : '#ff0000';
    ctx.fillRect(70, 35, 20, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(72, 44, 16, 12);
    drawPainting(108, 22);
  } else {
    drawPainting(56, 22);
  }
}

function drawFlowerPot() {
  const px = 14;
  const py = 82;

  ctx.fillStyle = '#2eb82e';
  if (state.plantWatered === 0) {
    ctx.fillRect(px + 9, py - 5, 2, 5);
    ctx.fillRect(px + 7, py - 6, 2, 2);
    ctx.fillRect(px + 11, py - 6, 2, 2);
  } else if (state.plantWatered === 1) {
    ctx.fillRect(px + 9, py - 11, 2, 11);
    ctx.fillRect(px + 6, py - 8, 3, 2);
    ctx.fillRect(px + 11, py - 10, 3, 2);
  } else if (state.plantWatered === 2) {
    ctx.fillRect(px + 9, py - 17, 2, 17);
    ctx.fillRect(px + 5, py - 10, 4, 2);
    ctx.fillRect(px + 11, py - 13, 4, 2);
    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(px + 8, py - 20, 4, 3);
  } else {
    ctx.fillRect(px + 9, py - 22, 2, 22);
    ctx.fillRect(px + 4, py - 11, 5, 3);
    ctx.fillRect(px + 11, py - 15, 5, 3);
    ctx.fillStyle = '#ff4444';
    ctx.fillRect(px + 6, py - 27, 8, 6);
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(px + 9, py - 25, 2, 2);

    if (!state.greenKeyTaken) {
      ctx.fillStyle = '#33cc33';
      ctx.fillRect(px + 22, py + 11, 6, 3);
      ctx.fillRect(px + 28, py + 12, 4, 1);
    }
  }

  ctx.fillStyle = '#b35900';
  ctx.fillRect(px, py, 20, 4);
  ctx.fillStyle = '#994d00';
  ctx.fillRect(px + 2, py + 4, 16, 12);
}

function drawPainting(x, y) {
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(x, y, 48, 42);
  ctx.fillStyle = '#1b263b';
  ctx.fillRect(x + 4, y + 4, 40, 34);
  ctx.fillStyle = '#ffff00';
  ctx.fillRect(x + 32, y + 8, 6, 6);
  ctx.fillStyle = '#415a77';
  ctx.fillRect(x + 6, y + 24, 18, 14);
  ctx.fillRect(x + 20, y + 20, 22, 18);
}

function drawWall4() {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(28, 18, 48, 48);

  if (!state.windowRevealed) {
    ctx.fillStyle = '#2b3a4a';
    ctx.fillRect(32, 22, 40, 40);
    ctx.fillStyle = '#4f6275';
    ctx.fillRect(35, 26, 12, 3);
    ctx.fillRect(55, 48, 13, 3);
  } else {
    ctx.fillStyle = '#0d1b2a';
    ctx.fillRect(32, 22, 40, 40);
    ctx.fillStyle = '#ff3333'; ctx.fillRect(35, 29, 5, 5);
    ctx.fillStyle = '#33cc33'; ctx.fillRect(43, 29, 5, 5);
    ctx.fillStyle = '#3388ff'; ctx.fillRect(55, 29, 5, 5);
    ctx.fillStyle = '#ffff33'; ctx.fillRect(63, 29, 5, 5);
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(51, 22, 2, 40);
  ctx.fillRect(32, 41, 40, 2);

  ctx.fillStyle = '#444444';
  ctx.fillRect(104, 24, 30, 22);
  if (!state.ventOpened) {
    ctx.fillStyle = '#999999';
    ctx.fillRect(106, 26, 26, 18);
    ctx.fillStyle = '#222222';
    ctx.fillRect(109, 29, 20, 2);
    ctx.fillRect(109, 34, 20, 2);
    ctx.fillRect(109, 39, 20, 2);
  } else {
    ctx.fillStyle = '#111111';
    ctx.fillRect(106, 26, 26, 18);
    if (!state.handsTaken) {
      ctx.fillStyle = '#ffff00';
      ctx.fillRect(116, 31, 2, 8);
      ctx.fillRect(116, 37, 7, 2);
    }
  }

  ctx.fillStyle = '#5c351b';
  ctx.fillRect(100, 62, 38, 32);
  if (!state.cabinetOpened) {
    ctx.fillStyle = '#7a4928';
    ctx.fillRect(103, 65, 15, 26);
    ctx.fillRect(120, 65, 15, 26);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(115, 76, 2, 4);
    ctx.fillRect(121, 76, 2, 4);
  } else {
    ctx.fillStyle = '#261408';
    ctx.fillRect(103, 65, 32, 26);
    if (!state.can3Taken) {
      drawWateringCan(116, 82);
    }
  }
}

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor(((e.clientX - rect.left) / rect.width) * 160);
  const y = Math.floor(((e.clientY - rect.top) / rect.height) * 110);

  if (state.wall === 1) handleWall1Click(x, y);
  else if (state.wall === 2) handleWall2Click(x, y);
  else if (state.wall === 3) handleWall3Click(x, y);
  else if (state.wall === 4) handleWall4Click(x, y);

  drawScene();
});

function handleWall1Click(x, y) {
  if (x >= 18 && x <= 62 && y >= 8 && y <= 86) {
    openDoorModal();
    return;
  }

  if (y >= 88 && y <= 104 && x >= 6 && x <= 66) {
    if (!state.rugMoved) {
      state.rugMoved = true;
      setMessage("ODHRNUL JSI ROHOŽKU! POD NÍ LEŽÍ MALÝ KLÍČEK.");
    } else if (!state.smallKeyTaken && x >= 32 && x <= 50) {
      state.smallKeyTaken = true;
      addItem('smallKey');
      setMessage("SEBRAL JSI MALÝ KLÍČEK.");
    }
    return;
  }

  if (!state.can1Taken && x >= 145 && x <= 159 && y >= 80 && y <= 94) {
    state.can1Taken = true;
    addItem('can1');
    setMessage("VZAL JSI KONVICI ZPOZA HODIN!");
    return;
  }

  if (x >= 110 && x <= 148 && y >= 14 && y <= 94) {
    if (state.selectedItem === 'hands') {
      removeItem('hands');
      state.clockFixed = true;
      setMessage("NASADIL JSI RUČIČKY! HODINY UKAZUJÍ ČAS 03:15.");
    } else if (state.clockFixed) {
      setMessage("HODINY STOJÍ NA ČASE 03:15.");
    } else {
      setMessage("PENDLOVKÁM CHYBÍ RUČIČKY NA CIFERNÍKU!");
    }
  }
}

function openDoorModal() {
  document.getElementById('door-modal').classList.remove('hidden');
  updateDoorModal();
}

function updateDoorModal() {
  const colors = ['yellow', 'blue', 'green'];
  colors.forEach(c => {
    const lockEl = document.getElementById('lock-' + c);
    const statusEl = document.getElementById('status-' + c);
    if (state.locks[c]) {
      lockEl.classList.add('unlocked');
      statusEl.textContent = "ODEMČ.";
    } else {
      lockEl.classList.remove('unlocked');
      statusEl.textContent = "ZAMČ.";
    }
  });

  const allUnlocked = state.locks.yellow && state.locks.blue && state.locks.green;
  const titleEl = document.getElementById('door-modal-title');
  const escapeBtn = document.getElementById('escape-now-btn');

  if (allUnlocked) {
    titleEl.textContent = "VŠECHNY ZÁMKY ODEMČENY!";
    escapeBtn.classList.remove('hidden');
  } else {
    titleEl.textContent = "VYBER KLÍČ A KLIKNI NA ZÁMEK";
    escapeBtn.classList.add('hidden');
  }
}

document.querySelectorAll('.lock-item').forEach(lockEl => {
  lockEl.addEventListener('click', () => {
    const color = lockEl.dataset.color;
    if (state.locks[color]) {
      setMessage("TENTO ZÁMEK UŽ JE ODEMČENÝ.");
      return;
    }

    if (color === 'yellow') {
      if (state.selectedItem === 'doorKey') {
        removeItem('doorKey');
        state.locks.yellow = true;
        setMessage("ODEMKL JSI ŽLUTÝ ZÁMEK!");
      } else {
        setMessage("POTŘEBUJEŠ ŽLUTÝ KLÍČ.");
      }
    } else if (color === 'blue') {
      if (state.selectedItem === 'blueKey') {
        removeItem('blueKey');
        state.locks.blue = true;
        setMessage("ODEMKL JSI MODRÝ ZÁMEK!");
      } else {
        setMessage("POTŘEBUJEŠ MODRÝ KLÍČ.");
      }
    } else if (color === 'green') {
      if (state.selectedItem === 'greenKey') {
        removeItem('greenKey');
        state.locks.green = true;
        setMessage("ODEMKL JSI ZELENÝ ZÁMEK!");
      } else {
        setMessage("POTŘEBUJEŠ ZELENÝ KLÍČ.");
      }
    }

    updateDoorModal();
    drawScene();

    if (state.locks.yellow && state.locks.blue && state.locks.green) {
      setMessage("DVEŘE JSOU ODEMČENÉ! KLIKNI NA OTEVŘÍT DVEŘE.");
    }
  });
});

document.getElementById('escape-now-btn').addEventListener('click', () => {
  document.getElementById('door-modal').classList.add('hidden');
  document.getElementById('win-screen').classList.remove('hidden');
});

document.getElementById('close-door-btn').addEventListener('click', () => {
  document.getElementById('door-modal').classList.add('hidden');
});

function handleWall2Click(x, y) {
  if (x >= 16 && x <= 64 && y >= 12 && y <= 36) {
    state.selectedBookIdx = null;
    openBooksModal();
    return;
  }

  if (!state.noteTaken && x >= 42 && x <= 58 && y >= 46 && y <= 58) {
    state.noteTaken = true;
    addItem('note');
    setMessage("SEBRAL JSI VZKAZ: 'ČAS JE KLÍČEM K TREZORU'.");
    return;
  }

  if (!state.can2Taken && x >= 106 && x <= 124 && y >= 46 && y <= 58) {
    state.can2Taken = true;
    addItem('can2');
    setMessage("SEBRAL JSI KONVICI ZE STOLU!");
    return;
  }

  if (x >= 54 && x <= 106 && y >= 62 && y <= 82) {
    if (!state.drawerUnlocked) {
      if (state.selectedItem === 'smallKey') {
        removeItem('smallKey');
        state.drawerUnlocked = true;
        state.screwdriverTaken = true;
        addItem('screwdriver');
        setMessage("ODEMKL JSI ŠUPLÍK! NAŠEL JSI ŠROUBOVÁK.");
      } else {
        setMessage("ŠUPLÍK JE ZAMČENÝ MALÝM ZÁMKEM.");
      }
    } else {
      setMessage("ŠUPLÍK JE PRÁZDNÝ.");
    }
  }
}

function openBooksModal() {
  document.getElementById('books-modal').classList.remove('hidden');
  renderBooksModal();
}

function renderBooksModal() {
  const row = document.getElementById('books-row');
  const title = document.getElementById('books-modal-title');
  row.innerHTML = '';

  const bookColors = ['#ff3333', '#33cc33', '#3388ff', '#ffff33'];

  state.books.forEach((colorIdx, posIdx) => {
    const bookEl = document.createElement('div');
    bookEl.className = 'modal-book';
    if (state.selectedBookIdx === posIdx) {
      bookEl.classList.add('selected-book');
    }
    bookEl.style.backgroundColor = bookColors[colorIdx];
    bookEl.innerHTML = `<div class="book-stripe"></div><div class="book-stripe"></div>`;

    bookEl.addEventListener('click', () => {
      if (state.blueKeyTaken) return;

      if (state.selectedBookIdx === null) {
        state.selectedBookIdx = posIdx;
      } else if (state.selectedBookIdx === posIdx) {
        state.selectedBookIdx = null;
      } else {
        const temp = state.books[state.selectedBookIdx];
        state.books[state.selectedBookIdx] = state.books[posIdx];
        state.books[posIdx] = temp;
        state.selectedBookIdx = null;
      }
      renderBooksModal();
      drawScene();
    });

    row.appendChild(bookEl);
  });

  if (isBooksCorrect() && !state.blueKeyTaken) {
    title.textContent = "SPRÁVNÉ POŘADÍ! VEZMI SI MODRÝ KLÍČ.";
    const keyBtn = document.createElement('div');
    keyBtn.id = 'modal-blue-key';
    keyBtn.innerHTML = ITEMS.blueKey.svg;
    keyBtn.title = "Sebrat modrý klíč";
    keyBtn.addEventListener('click', () => {
      state.blueKeyTaken = true;
      addItem('blueKey');
      setMessage("ZÍSKAL JSI MODRÝ KLÍČ Z POLIČKY!");
      document.getElementById('books-modal').classList.add('hidden');
      drawScene();
    });
    row.appendChild(keyBtn);
  } else if (state.blueKeyTaken) {
    title.textContent = "KNIHY JSOU SROVNANÉ.";
  } else {
    title.textContent = "KLIKNI NA DVĚ KNIHY PRO PROHOZENÍ";
  }
}

document.getElementById('close-books-btn').addEventListener('click', () => {
  state.selectedBookIdx = null;
  document.getElementById('books-modal').classList.add('hidden');
});

function handleWall3Click(x, y) {
  if (x >= 10 && x <= 48 && y >= 55 && y <= 102) {
    if (state.plantWatered >= 3 && !state.greenKeyTaken) {
      state.greenKeyTaken = true;
      addItem('greenKey');
      setMessage("SEBRAL JSI ZELENÝ KLÍČ OD KYTKY!");
      return;
    }

    if (['can1', 'can2', 'can3'].includes(state.selectedItem)) {
      removeItem(state.selectedItem);
      state.plantWatered++;
      if (state.plantWatered === 1) {
        setMessage("ZALIL JSI KYTKU (1/3). TROCHU POVYROSTLA!");
      } else if (state.plantWatered === 2) {
        setMessage("ZALIL JSI KYTKU (2/3). OBJEVILO SE POUPĚ!");
      } else if (state.plantWatered >= 3) {
        state.greenKeyTaken = true;
        addItem('greenKey');
        setMessage("KYTKA ROZKVETLA A DALA TI ZELENÝ KLÍČ!");
      }
      return;
    }

    if (state.plantWatered < 3) {
      setMessage(`MALÁ KYTKA V KVĚTINÁČI (${state.plantWatered}/3 ZALITÍ). POTŘEBUJE VODU!`);
    } else {
      setMessage("KRÁSNĚ ROZKVETLÁ KYTKA.");
    }
    return;
  }

  if (!state.paintingMoved) {
    if (x >= 56 && x <= 104 && y >= 22 && y <= 64) {
      state.paintingMoved = true;
      setMessage("ODSUNUL JSI OBRAZ A ODHALIL SKRYTÝ TREZOR!");
    }
  } else {
    if (x >= 62 && x <= 98 && y >= 28 && y <= 64) {
      if (state.safeUnlocked) {
        if (!state.doorKeyTaken) {
          state.doorKeyTaken = true;
          addItem('doorKey');
          setMessage("VZAL JSI ŽLUTÝ KLÍČ OD HLAVNÍCH DVEŘÍ!");
        } else {
          setMessage("TREZOR JE UŽ PRÁZDNÝ.");
        }
      } else {
        state.safeInput = "";
        updateSafeDisplay();
        document.getElementById('safe-modal').classList.remove('hidden');
      }
    }
  }
}

function handleWall4Click(x, y) {
  if (x >= 28 && x <= 76 && y >= 18 && y <= 66) {
    if (!state.windowRevealed) {
      state.windowRevealed = true;
      setMessage("SETŘEL JSI OKNO! OBJEVILY SE BARVY: ČERVENÁ, ZELENÁ, MODRÁ, ŽLUTÁ.");
    } else {
      setMessage("NA OKNĚ SVÍTÍ POŘADÍ: ČERVENÁ, ZELENÁ, MODRÁ, ŽLUTÁ.");
    }
    return;
  }

  if (x >= 104 && x <= 134 && y >= 24 && y <= 46) {
    if (!state.ventOpened) {
      if (state.selectedItem === 'screwdriver') {
        removeItem('screwdriver');
        state.ventOpened = true;
        setMessage("ODŠROUBOVAL JSI MŘÍŽKU! UVNITŘ NĚCO ŽLUTĚ SVÍTÍ.");
      } else {
        setMessage("MŘÍŽKA JE PŘIPEVNĚNÁ ŠROUBKY.");
      }
    } else if (!state.handsTaken) {
      state.handsTaken = true;
      addItem('hands');
      setMessage("VYNDAL JSI ŽLUTÉ RUČIČKY OD HODIN!");
    } else {
      setMessage("VĚTRACÍ ŠACHTA JE PRÁZDNÁ.");
    }
    return;
  }

  if (x >= 100 && x <= 138 && y >= 62 && y <= 94) {
    if (!state.cabinetOpened) {
      state.cabinetOpened = true;
      setMessage("OTEVŘEL JSI SKŘÍŇKU! UVNITŘ STOJÍ KONVICE.");
    } else if (!state.can3Taken) {
      state.can3Taken = true;
      addItem('can3');
      setMessage("VZAL JSI KONVICI ZE SKŘÍŇKY!");
    } else {
      setMessage("SKŘÍŇKA JE PRÁZDNÁ.");
    }
  }
}

function updateSafeDisplay() {
  const padded = state.safeInput.padEnd(4, '-');
  document.getElementById('safe-display').textContent = padded;
}

document.querySelectorAll('.key-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.k;
    if (k === 'C') {
      state.safeInput = "";
    } else if (k === 'OK') {
      if (state.safeInput === "0315") {
        state.safeUnlocked = true;
        document.getElementById('safe-modal').classList.add('hidden');
        state.doorKeyTaken = true;
        addItem('doorKey');
        setMessage("TREZOR OTEVŘEN! ZÍSKAL JSI ŽLUTÝ KLÍČ OD DVEŘÍ!");
        drawScene();
      } else {
        setMessage("ŠPATNÝ KÓD! ZKUS TO ZNOVU.");
        state.safeInput = "";
      }
    } else if (state.safeInput.length < 4) {
      state.safeInput += k;
    }
    updateSafeDisplay();
  });
});

document.getElementById('close-safe-btn').addEventListener('click', () => {
  document.getElementById('safe-modal').classList.add('hidden');
});

document.getElementById('start-door-btn').addEventListener('click', () => {
  document.getElementById('title-screen').classList.add('hidden');
  document.getElementById('game-wrapper').classList.remove('hidden');
  resetGame();
});

document.getElementById('restart-btn').addEventListener('click', () => {
  resetGame();
});

document.getElementById('menu-btn').addEventListener('click', () => {
  document.getElementById('game-wrapper').classList.add('hidden');
  document.getElementById('title-screen').classList.remove('hidden');
});