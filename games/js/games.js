/* =========================================================
   Games arcade — pure client-side, state saved in localStorage
========================================================= */
const Store = {
    get(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (e) { return fallback; }
    },
    set(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
    },
    remove(key) {
        try { localStorage.removeItem(key); } catch (e) {}
    }
};

const KEYS = {
    user: 'aakhil.games.user',
    pref: 'aakhil.sudoku.difficulty',
    stats: 'aakhil.sudoku.stats',
    save: 'aakhil.sudoku.save',
    ttt: 'aakhil.tictactoe.stats',
    snake: 'aakhil.snake.stats',
    g2048: 'aakhil.2048.stats',
    g2048Save: 'aakhil.2048.save',
    catan: 'aakhil.catan.stats',
    catanSave: 'aakhil.catan.save'
};

const DIFFICULTIES = { easy: 45, medium: 36, hard: 30 }; // number of given clues

// On the standalone page, leaving the arcade returns home.
function goHome() {
    window.location.href = '/';
}

const Games = {
    root: null,

    showArcade(container) {
        this.root = container;
        const name = Store.get(KEYS.user, null);
        if (!name) { this.renderNamePrompt(); return; }
        this.renderArcade(name);
    },

    renderNamePrompt() {
        this.root.innerHTML = '';
        const c = document.createElement('div');
        c.className = 'comment';
        c.textContent = "# first time here — what should I call you?";
        const form = document.createElement('form');
        form.className = 'name-form';
        const input = document.createElement('input');
        input.type = 'text';
        input.maxLength = 24;
        input.placeholder = 'your name';
        input.setAttribute('aria-label', 'your name');
        const btn = document.createElement('button');
        btn.type = 'submit';
        btn.className = 'btn primary';
        btn.textContent = 'save';
        form.append(input, btn);
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const val = input.value.trim() || 'Player';
            Store.set(KEYS.user, val);
            this.renderArcade(val);
        });
        this.root.append(c, form);
        input.focus();
    },

    renderArcade(name) {
        this.root.innerHTML = '';
        const greet = document.createElement('div');
        greet.innerHTML = `<span class="comment" style="display:inline"># welcome back, </span><span style="color:var(--folder)">${escapeHtml(name)}</span> ` +
            `<span class="comment" style="display:inline">(</span><span class="cd-link" style="margin:0;font-size:0.85em;">not you?</span><span class="comment" style="display:inline">)</span>`;
        greet.querySelector('.cd-link').onclick = () => {
            Store.remove(KEYS.user);
            this.renderNamePrompt();
        };

        const grid = document.createElement('div');
        grid.className = 'games-grid';

        const stats = Store.get(KEYS.stats, { played: 0, won: 0, best: {} });
        const sudokuTile = document.createElement('div');
        sudokuTile.className = 'game-tile';
        sudokuTile.innerHTML = `<span class="icon">🔢</span><span class="name">Sudoku</span>` +
            `<span class="meta">${stats.won || 0} solved</span>`;
        sudokuTile.onclick = () => this.launchSudoku();

        const tttStats = Store.get(KEYS.ttt, { win: 0, loss: 0, draw: 0 });
        const tttTile = document.createElement('div');
        tttTile.className = 'game-tile';
        tttTile.innerHTML = `<span class="icon">⭕</span><span class="name">Tic Tac Toe</span>` +
            `<span class="meta">${tttStats.win || 0} won</span>`;
        tttTile.onclick = () => this.launchTicTacToe();

        const snakeStats = Store.get(KEYS.snake, { best: 0, played: 0 });
        const snakeTile = document.createElement('div');
        snakeTile.className = 'game-tile';
        snakeTile.innerHTML = `<span class="icon">🐍</span><span class="name">Snake</span>` +
            `<span class="meta">best ${snakeStats.best || 0} · ${snakeStats.played || 0} games</span>`;
        snakeTile.onclick = () => this.launchSnake();

        const g2048Stats = Store.get(KEYS.g2048, { best: 0, played: 0, wins: 0 });
        const g2048Tile = document.createElement('div');
        g2048Tile.className = 'game-tile';
        g2048Tile.innerHTML = `<span class="icon">🧩</span><span class="name">2048</span>` +
            `<span class="meta">best ${g2048Stats.best || 0} · ${g2048Stats.played || 0} games</span>`;
        g2048Tile.onclick = () => this.launch2048();

        const catanStats = Store.get(KEYS.catan, { generated: 0 });
        const catanTile = document.createElement('div');
        catanTile.className = 'game-tile';
        catanTile.innerHTML = `<span class="icon">🏝️</span><span class="name">Catan</span>` +
            `<span class="meta">${catanStats.generated || 0} boards</span>`;
        catanTile.onclick = () => this.launchCatan();

        const soon = document.createElement('div');
        soon.className = 'game-tile soon';
        soon.innerHTML = `<span class="icon">🕹️</span><span class="name">More</span><span class="meta">coming soon</span>`;

        grid.append(sudokuTile, tttTile, snakeTile, g2048Tile, catanTile, soon);

        const statsLine = document.createElement('div');
        statsLine.className = 'stats-line';
        const best = stats.best || {};
        const bestParts = ['easy', 'medium', 'hard']
            .filter((d) => best[d] != null)
            .map((d) => `${d} ${formatTime(best[d])}`);
        statsLine.textContent = '# best times: ' + (bestParts.length ? bestParts.join('  ·  ') : 'none yet');

        const back = document.createElement('div');
        const cd = document.createElement('span');
        cd.className = 'cd-link';
        cd.textContent = 'cd ~';
        cd.onclick = () => goHome();
        back.appendChild(cd);

        this.root.append(greet, grid, statsLine, back);
    },

    launchSudoku() {
        Sudoku.mount(this.root, () => this.showArcade(this.root));
    },

    launchTicTacToe() {
        TicTacToe.mount(this.root, () => this.showArcade(this.root));
    },

    launchSnake() {
        Snake.mount(this.root, () => this.showArcade(this.root));
    },

    launch2048() {
        G2048.mount(this.root, () => this.showArcade(this.root));
    },

    launchCatan() {
        Catan.mount(this.root, () => this.showArcade(this.root));
    }
};

/* ---------------- Sudoku engine ---------------- */
const Sudoku = {
    root: null,
    onExit: null,
    state: null,
    timer: null,

    mount(container, onExit) {
        this.root = container;
        this.onExit = onExit;
        const saved = Store.get(KEYS.save, null);
        if (saved) { this.renderResumePrompt(saved); }
        else { this.renderSetup(); }
    },

    renderResumePrompt(saved) {
        this.stopTimer();
        this.root.innerHTML = '';
        const h = document.createElement('div');
        h.innerHTML = `<span class="prompt">aakhil@universe:~/games$</span> ./sudoku`;
        const note = document.createElement('div');
        note.className = 'comment';
        note.textContent = `# you have a ${saved.difficulty} game in progress (${formatTime(saved.elapsed)})`;
        const row = document.createElement('div');
        row.className = 'difficulty-row';
        const resume = document.createElement('button');
        resume.className = 'btn primary';
        resume.textContent = 'Resume';
        resume.onclick = () => this.startFromSave(saved);
        const fresh = document.createElement('button');
        fresh.className = 'btn';
        fresh.textContent = 'New game';
        fresh.onclick = () => { Store.remove(KEYS.save); this.renderSetup(); };
        row.append(resume, fresh);
        this.root.append(h, note, row, this.backToArcade());
    },

    renderSetup() {
        this.stopTimer();
        this.root.innerHTML = '';
        const h = document.createElement('div');
        h.innerHTML = `<span class="prompt">aakhil@universe:~/games$</span> ./sudoku`;
        const note = document.createElement('div');
        note.className = 'comment';
        note.textContent = '# pick a difficulty';
        const row = document.createElement('div');
        row.className = 'difficulty-row';
        const pref = Store.get(KEYS.pref, 'easy');
        Object.keys(DIFFICULTIES).forEach((diff) => {
            const b = document.createElement('button');
            b.className = 'btn' + (diff === pref ? ' active' : '');
            b.textContent = diff;
            b.onclick = () => { Store.set(KEYS.pref, diff); this.newGame(diff); };
            row.appendChild(b);
        });
        this.root.append(h, note, row, this.backToArcade());
    },

    backToArcade() {
        const wrap = document.createElement('div');
        const link = document.createElement('span');
        link.className = 'cd-link';
        link.textContent = '← back to games';
        link.onclick = () => { this.stopTimer(); this.onExit(); };
        wrap.appendChild(link);
        return wrap;
    },

    newGame(difficulty) {
        const solution = generateSolved();
        const puzzle = makePuzzle(solution, DIFFICULTIES[difficulty]);
        this.state = {
            difficulty,
            solution,
            puzzle,
            current: puzzle.map((r) => r.slice()),
            elapsed: 0,
            startTs: Date.now(),
            solved: false,
            hintsUsed: 0
        };
        this.save();
        this.renderGame();
        this.startTimer();
    },

    startFromSave(saved) {
        this.state = {
            difficulty: saved.difficulty,
            solution: saved.solution,
            puzzle: saved.puzzle,
            current: saved.current,
            elapsed: saved.elapsed,
            startTs: Date.now(),
            solved: false,
            hintsUsed: saved.hintsUsed || 0
        };
        this.renderGame();
        this.startTimer();
    },

    renderGame() {
        this.stopTimer();
        this.root.innerHTML = '';
        const s = this.state;

        const h = document.createElement('div');
        h.innerHTML = `<span class="prompt">aakhil@universe:~/games$</span> ./sudoku`;

        const bar = document.createElement('div');
        bar.className = 'sudoku-bar';
        bar.innerHTML = `<span class="comment">${s.difficulty}</span>` +
            `<span class="timer" id="sudoku-timer">${formatTime(s.elapsed)}</span>`;
        const newBtn = document.createElement('button');
        newBtn.className = 'btn';
        newBtn.textContent = 'New';
        newBtn.onclick = () => this.renderSetup();
        const checkBtn = document.createElement('button');
        checkBtn.className = 'btn';
        checkBtn.textContent = 'Check';
        checkBtn.onclick = () => this.highlightConflicts(true);
        const hintBtn = document.createElement('button');
        hintBtn.className = 'btn';
        hintBtn.textContent = 'Hint';
        hintBtn.onclick = () => this.giveHint();
        bar.append(newBtn, checkBtn, hintBtn);

        const board = document.createElement('div');
        board.className = 'sudoku-board';
        this.cells = [];
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const cell = document.createElement('input');
                cell.type = 'text';
                cell.inputMode = 'numeric';
                cell.maxLength = 1;
                cell.className = 'sudoku-cell';
                if ((c + 1) % 3 === 0 && c !== 8) cell.classList.add('box-edge-right');
                if ((r + 1) % 3 === 0 && r !== 8) cell.classList.add('box-edge-bottom');
                cell.dataset.r = r;
                cell.dataset.c = c;
                const given = s.puzzle[r][c] !== 0;
                if (given) {
                    cell.value = s.puzzle[r][c];
                    cell.readOnly = true;
                    cell.classList.add('given');
                } else if (s.current[r][c] !== 0) {
                    cell.value = s.current[r][c];
                }
                cell.addEventListener('input', (e) => this.onInput(e, r, c));
                cell.addEventListener('keydown', (e) => this.onKey(e, r, c));
                board.appendChild(cell);
                this.cells.push(cell);
            }
        }

        const pad = document.createElement('div');
        pad.className = 'num-pad';
        for (let n = 1; n <= 9; n++) {
            const b = document.createElement('button');
            b.className = 'btn';
            b.textContent = n;
            b.onclick = () => this.padInput(String(n));
            pad.appendChild(b);
        }
        const erase = document.createElement('button');
        erase.className = 'btn';
        erase.textContent = '⌫';
        erase.onclick = () => this.padInput('');
        pad.appendChild(erase);

        const banner = document.createElement('div');
        banner.id = 'sudoku-banner';

        this.root.append(h, bar, board, pad, banner, this.backToArcade());
        this.highlightConflicts(false);
    },

    onInput(e, r, c) {
        const v = e.target.value.replace(/[^1-9]/g, '');
        e.target.value = v;
        this.state.current[r][c] = v === '' ? 0 : parseInt(v, 10);
        this.save();
        this.highlightConflicts(false);
        if (v !== '') this.checkLineComplete(r, c);
        this.checkWin();
    },

    // Splash green across a row/column the moment it's completed correctly.
    checkLineComplete(r, c) {
        const s = this.state;
        let rowDone = true;
        for (let i = 0; i < 9; i++) {
            if (s.current[r][i] !== s.solution[r][i]) { rowDone = false; break; }
        }
        if (rowDone) this.flashLine(Array.from({ length: 9 }, (_, i) => this.cells[r * 9 + i]));

        let colDone = true;
        for (let i = 0; i < 9; i++) {
            if (s.current[i][c] !== s.solution[i][c]) { colDone = false; break; }
        }
        if (colDone) this.flashLine(Array.from({ length: 9 }, (_, i) => this.cells[i * 9 + c]));

        const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
        let boxDone = true;
        for (let i = 0; i < 3 && boxDone; i++) {
            for (let j = 0; j < 3; j++) {
                if (s.current[br + i][bc + j] !== s.solution[br + i][bc + j]) { boxDone = false; break; }
            }
        }
        if (boxDone) {
            const boxCells = [];
            for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
                boxCells.push(this.cells[(br + i) * 9 + (bc + j)]);
            }
            this.flashLine(boxCells);
        }
    },

    flashLine(cells) {
        cells.forEach((cell) => {
            cell.classList.remove('flash-complete');
            void cell.offsetWidth; // force reflow so the animation can replay
            cell.classList.add('flash-complete');
            cell.addEventListener('animationend', function handler() {
                cell.classList.remove('flash-complete');
                cell.removeEventListener('animationend', handler);
            });
        });
    },

    // Reveal one correct cell. Prefers the focused cell if it's blank/wrong,
    // otherwise picks a random unsolved cell.
    giveHint() {
        const s = this.state;
        if (!s || s.solved) return;

        let target = null;
        const active = document.activeElement;
        if (active && active.classList && active.classList.contains('sudoku-cell') && !active.readOnly) {
            const ar = +active.dataset.r, ac = +active.dataset.c;
            if (s.current[ar][ac] !== s.solution[ar][ac]) target = [ar, ac];
        }
        if (!target) {
            const candidates = [];
            for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
                if (s.puzzle[r][c] === 0 && s.current[r][c] !== s.solution[r][c]) candidates.push([r, c]);
            }
            if (!candidates.length) return;
            target = candidates[Math.floor(Math.random() * candidates.length)];
        }

        const [r, c] = target;
        const val = s.solution[r][c];
        s.current[r][c] = val;
        s.hintsUsed = (s.hintsUsed || 0) + 1;

        const cell = this.cells[r * 9 + c];
        cell.value = val;
        cell.readOnly = true;
        cell.classList.remove('conflict');
        cell.classList.add('hint');

        this.save();
        this.highlightConflicts(false);
        this.flashLine([cell]);
        this.checkLineComplete(r, c);
        this.checkWin();
    },

    onKey(e, r, c) {
        const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
        if (moves[e.key]) {
            e.preventDefault();
            const nr = (r + moves[e.key][0] + 9) % 9;
            const nc = (c + moves[e.key][1] + 9) % 9;
            const next = this.cells[nr * 9 + nc];
            if (next) next.focus();
        }
    },

    padInput(val) {
        const active = document.activeElement;
        if (!active || !active.classList.contains('sudoku-cell') || active.readOnly) return;
        active.value = val;
        active.dispatchEvent(new Event('input'));
    },

    highlightConflicts(showWrong) {
        const s = this.state;
        this.cells.forEach((cell) => cell.classList.remove('conflict'));
        const mark = (r, c) => this.cells[r * 9 + c].classList.add('conflict');
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const v = s.current[r][c];
                if (v === 0) continue;
                // duplicate in row/col/box
                for (let i = 0; i < 9; i++) {
                    if (i !== c && s.current[r][i] === v) { mark(r, c); }
                    if (i !== r && s.current[i][c] === v) { mark(r, c); }
                }
                const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
                for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
                    const rr = br + i, cc = bc + j;
                    if ((rr !== r || cc !== c) && s.current[rr][cc] === v) { mark(r, c); }
                }
                if (showWrong && v !== s.solution[r][c]) { mark(r, c); }
            }
        }
    },

    checkWin() {
        const s = this.state;
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (s.current[r][c] !== s.solution[r][c]) return;
            }
        }
        // Won!
        s.solved = true;
        this.stopTimer();
        Store.remove(KEYS.save);
        const stats = Store.get(KEYS.stats, { played: 0, won: 0, best: {} });
        stats.played = (stats.played || 0) + 1;
        stats.won = (stats.won || 0) + 1;
        stats.best = stats.best || {};
        const prevBest = stats.best[s.difficulty];
        const usedHints = (s.hintsUsed || 0) > 0;
        let isRecord = false;
        if (!usedHints && (prevBest == null || s.elapsed < prevBest)) { stats.best[s.difficulty] = s.elapsed; isRecord = true; }
        Store.set(KEYS.stats, stats);

        const hintNote = usedHints
            ? `${s.hintsUsed} hint${s.hintsUsed > 1 ? 's' : ''} used — time not recorded`
            : '';

        const banner = document.getElementById('sudoku-banner');
        const name = Store.get(KEYS.user, 'Player');
        if (banner) {
            banner.className = 'win-banner';
            let tail;
            if (usedHints) tail = `<span class="comment">${hintNote}</span>`;
            else if (isRecord) tail = `<span style="color:var(--accent)">New best for ${s.difficulty}!</span>`;
            else tail = `<span class="comment">best: ${formatTime(stats.best[s.difficulty])}</span>`;
            banner.innerHTML = `✔ Solved in ${formatTime(s.elapsed)}, ${escapeHtml(name)}! ` + tail;
        }
        this.cells.forEach((cell) => { cell.readOnly = true; });

        this.celebrate();
        let recordText;
        if (usedHints) recordText = hintNote;
        else if (isRecord) recordText = `New best for ${s.difficulty}!`;
        else recordText = `Best ${s.difficulty}: ${formatTime(stats.best[s.difficulty])}`;
        this.showWinModal(name, formatTime(s.elapsed), recordText);
    },

    celebrate() {
        throwConfetti();
    },

    showWinModal(name, time, recordText) {
        const overlay = document.createElement('div');
        overlay.className = 'win-modal';
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `<h3>🎉 Solved!</h3>` +
            `<div class="sub">Nice work, ${escapeHtml(name)} — done in ${time}.<br>` +
            `<span class="comment">${recordText}</span></div>`;
        const row = document.createElement('div');
        row.className = 'difficulty-row';
        const again = document.createElement('button');
        again.className = 'btn primary';
        again.textContent = 'New game';
        again.onclick = () => { overlay.remove(); this.renderSetup(); };
        const close = document.createElement('button');
        close.className = 'btn';
        close.textContent = 'Close';
        close.onclick = () => overlay.remove();
        row.append(again, close);
        card.appendChild(row);
        overlay.appendChild(card);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
        document.body.appendChild(overlay);
    },

    startTimer() {
        this.stopTimer();
        this.state.startTs = Date.now() - this.state.elapsed * 1000;
        this.timer = setInterval(() => {
            if (!this.state || this.state.solved) return;
            this.state.elapsed = Math.floor((Date.now() - this.state.startTs) / 1000);
            const t = document.getElementById('sudoku-timer');
            if (t) t.textContent = formatTime(this.state.elapsed);
            this.save();
        }, 1000);
    },

    stopTimer() {
        if (this.timer) { clearInterval(this.timer); this.timer = null; }
    },

    save() {
        if (!this.state || this.state.solved) return;
        Store.set(KEYS.save, {
            difficulty: this.state.difficulty,
            solution: this.state.solution,
            puzzle: this.state.puzzle,
            current: this.state.current,
            elapsed: this.state.elapsed,
            hintsUsed: this.state.hintsUsed || 0
        });
    }
};

/* ---------------- Tic Tac Toe (vs unbeatable computer) ---------------- */
const TicTacToe = {
    root: null,
    onExit: null,
    board: null,
    over: false,
    locked: false,
    cells: null,

    HUMAN: 'X',
    CPU: 'O',
    LINES: [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ],

    mount(container, onExit) {
        this.root = container;
        this.onExit = onExit;
        this.newGame();
    },

    newGame() {
        this.board = Array(9).fill('');
        this.over = false;
        this.locked = false;
        this.render();
    },

    render() {
        this.root.innerHTML = '';
        const h = document.createElement('div');
        h.innerHTML = `<span class="prompt">aakhil@universe:~/games$</span> ./tictactoe`;

        const status = document.createElement('div');
        status.className = 'comment';
        status.id = 'ttt-status';
        status.textContent = '# your move — you are X';

        const bar = document.createElement('div');
        bar.className = 'sudoku-bar';
        const stats = Store.get(KEYS.ttt, { win: 0, loss: 0, draw: 0 });
        bar.innerHTML = `<span class="comment">won ${stats.win || 0} · lost ${stats.loss || 0} · drawn ${stats.draw || 0}</span>`;
        const newBtn = document.createElement('button');
        newBtn.className = 'btn';
        newBtn.textContent = 'New';
        newBtn.onclick = () => this.newGame();
        bar.append(newBtn);

        const board = document.createElement('div');
        board.className = 'ttt-board';
        this.cells = [];
        for (let i = 0; i < 9; i++) {
            const cell = document.createElement('button');
            cell.className = 'ttt-cell';
            cell.textContent = this.board[i];
            cell.onclick = () => this.playerMove(i);
            board.appendChild(cell);
            this.cells.push(cell);
        }

        this.root.append(h, status, bar, board, this.backToArcade());
    },

    backToArcade() {
        const wrap = document.createElement('div');
        const link = document.createElement('span');
        link.className = 'cd-link';
        link.textContent = '← back to games';
        link.onclick = () => this.onExit();
        wrap.appendChild(link);
        return wrap;
    },

    setStatus(text) {
        const el = document.getElementById('ttt-status');
        if (el) el.textContent = text;
    },

    playerMove(i) {
        if (this.over || this.locked || this.board[i] !== '') return;
        this.place(i, this.HUMAN);
        if (this.finishIfOver()) return;

        // Computer responds after a short beat.
        this.locked = true;
        this.setStatus('# thinking…');
        setTimeout(() => {
            const move = this.bestMove();
            if (move != null) this.place(move, this.CPU);
            this.locked = false;
            if (!this.finishIfOver()) this.setStatus('# your move');
        }, 280);
    },

    place(i, player) {
        this.board[i] = player;
        const cell = this.cells[i];
        cell.textContent = player;
        cell.classList.add(player === this.HUMAN ? 'x' : 'o');
    },

    finishIfOver() {
        const win = this.winner(this.board);
        if (win) {
            this.over = true;
            win.line.forEach((i) => this.cells[i].classList.add('ttt-win'));
            const stats = Store.get(KEYS.ttt, { win: 0, loss: 0, draw: 0 });
            if (win.player === this.HUMAN) {
                stats.win = (stats.win || 0) + 1;
                this.setStatus('# you win! 🎉');
                throwConfetti();
            } else {
                stats.loss = (stats.loss || 0) + 1;
                this.setStatus('# computer wins — try again');
            }
            Store.set(KEYS.ttt, stats);
            return true;
        }
        if (this.board.every((c) => c !== '')) {
            this.over = true;
            const stats = Store.get(KEYS.ttt, { win: 0, loss: 0, draw: 0 });
            stats.draw = (stats.draw || 0) + 1;
            Store.set(KEYS.ttt, stats);
            this.setStatus('# draw — well played');
            return true;
        }
        return false;
    },

    winner(b) {
        for (const line of this.LINES) {
            const [a, c, d] = line;
            if (b[a] && b[a] === b[c] && b[a] === b[d]) return { player: b[a], line };
        }
        return null;
    },

    // Minimax: computer (O) maximises, human (X) minimises.
    bestMove() {
        let bestScore = -Infinity, move = null;
        for (let i = 0; i < 9; i++) {
            if (this.board[i] === '') {
                this.board[i] = this.CPU;
                const score = this.minimax(this.board, 0, false);
                this.board[i] = '';
                if (score > bestScore) { bestScore = score; move = i; }
            }
        }
        return move;
    },

    minimax(b, depth, isMax) {
        const win = this.winner(b);
        if (win) return win.player === this.CPU ? 10 - depth : depth - 10;
        if (b.every((c) => c !== '')) return 0;

        if (isMax) {
            let best = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (b[i] === '') {
                    b[i] = this.CPU;
                    best = Math.max(best, this.minimax(b, depth + 1, false));
                    b[i] = '';
                }
            }
            return best;
        }
        let best = Infinity;
        for (let i = 0; i < 9; i++) {
            if (b[i] === '') {
                b[i] = this.HUMAN;
                best = Math.min(best, this.minimax(b, depth + 1, true));
                b[i] = '';
            }
        }
        return best;
    }
};

/* ---------------- Snake ---------------- */
const Snake = {
    root: null,
    onExit: null,
    state: 'idle',          // idle | running | paused | over
    snake: null,
    dir: null,
    queue: null,
    food: null,
    score: 0,
    stepMs: 150,
    acc: 0,
    lastTs: null,
    raf: null,
    keyHandler: null,
    visHandler: null,
    canvas: null,
    ctx: null,
    cell: 0,
    wasRecord: false,

    COLS: 20,
    ROWS: 20,
    START_MS: 150,
    MIN_MS: 70,
    SPEEDUP: 2.5,

    mount(container, onExit) {
        this.root = container;
        this.onExit = onExit;
        // Document-level listeners need explicit teardown on exit.
        this.keyHandler = (e) => this.onKey(e);
        this.visHandler = () => { if (document.hidden) this.pause(); };
        document.addEventListener('keydown', this.keyHandler);
        document.addEventListener('visibilitychange', this.visHandler);
        this.newGame();
    },

    unmount() {
        this.stopLoop();
        if (this.keyHandler) document.removeEventListener('keydown', this.keyHandler);
        if (this.visHandler) document.removeEventListener('visibilitychange', this.visHandler);
        this.keyHandler = null;
        this.visHandler = null;
    },

    newGame() {
        this.stopLoop();
        this.state = 'idle';
        const mid = Math.floor(this.ROWS / 2);
        this.snake = [{ x: mid, y: mid }, { x: mid - 1, y: mid }, { x: mid - 2, y: mid }];
        this.dir = { x: 1, y: 0 };
        this.queue = [];
        this.score = 0;
        this.stepMs = this.START_MS;
        this.wasRecord = false;
        this.spawnFood();
        this.render();
        this.draw();
    },

    render() {
        this.root.innerHTML = '';
        const h = document.createElement('div');
        h.innerHTML = `<span class="prompt">aakhil@universe:~/games$</span> ./snake`;

        const status = document.createElement('div');
        status.className = 'comment';
        status.id = 'snake-status';
        status.textContent = isTouchDevice()
            ? '# swipe or tap ▶ to start'
            : '# press ↑ ↓ ← → or WASD to start';

        const bar = document.createElement('div');
        bar.className = 'sudoku-bar';
        const stats = Store.get(KEYS.snake, { best: 0, played: 0 });
        bar.innerHTML = `<span class="comment">score <span class="snake-score" id="snake-score">0</span>` +
            ` · best ${stats.best || 0}</span>`;
        const newBtn = document.createElement('button');
        newBtn.className = 'btn';
        newBtn.textContent = 'New';
        newBtn.onclick = () => this.newGame();
        const pauseBtn = document.createElement('button');
        pauseBtn.className = 'btn';
        pauseBtn.id = 'snake-pause-btn';
        pauseBtn.textContent = 'Pause';
        pauseBtn.onclick = () => this.togglePause();
        bar.append(newBtn, pauseBtn);

        const canvas = document.createElement('canvas');
        canvas.className = 'snake-board';
        canvas.setAttribute('aria-label', 'snake game board');
        this.canvas = canvas;
        this.attachTouch(canvas);

        this.root.append(h, status, bar, canvas, this.makePad(), this.backToArcade());

        // Size the backing store now that the canvas is in the DOM (crisp on HiDPI).
        const dpr = window.devicePixelRatio || 1;
        const px = Math.max(1, Math.round(canvas.clientWidth * dpr));
        canvas.width = px;
        canvas.height = px;
        this.cell = px / this.COLS;
        this.ctx = canvas.getContext('2d');
        this.syncCenter();
    },

    backToArcade() {
        const wrap = document.createElement('div');
        const link = document.createElement('span');
        link.className = 'cd-link';
        link.textContent = '← back to games';
        link.onclick = () => { this.unmount(); this.onExit(); };
        wrap.appendChild(link);
        return wrap;
    },

    // On-screen d-pad — CSS shows it only on touch devices.
    makePad() {
        const pad = document.createElement('div');
        pad.className = 'snake-pad';
        const mk = (label, d) => {
            const b = document.createElement('button');
            b.className = 'btn';
            b.textContent = label;
            if (d) {
                b.setAttribute('aria-label', `move ${label}`);
                b.onclick = () => {
                    if (this.state === 'idle') this.start(d);
                    else if (this.state === 'running') this.pushDir(d);
                };
            } else {
                b.disabled = true;
                b.style.visibility = 'hidden';
            }
            return b;
        };
        const up = mk('▲', { x: 0, y: -1 });
        const down = mk('▼', { x: 0, y: 1 });
        const left = mk('◀', { x: -1, y: 0 });
        const right = mk('▶', { x: 1, y: 0 });

        // Center: play / pause / resume / restart depending on state.
        const center = document.createElement('button');
        center.className = 'btn primary';
        center.id = 'snake-center-btn';
        center.onclick = () => this.centerAction();

        [null, up, null, left, center, right, null, down, null].forEach((b) => {
            pad.appendChild(b || mk(''));
        });
        return pad;
    },

    centerAction() {
        if (this.state === 'idle') this.start();
        else if (this.state === 'running') this.pause();
        else if (this.state === 'paused') this.resume();
        else if (this.state === 'over') this.newGame();
    },

    // Label the d-pad center button for the current state.
    syncCenter() {
        const b = document.getElementById('snake-center-btn');
        if (!b) return;
        const map = {
            idle: ['▶', 'play'],
            running: ['❚❚', 'pause'],
            paused: ['▶', 'resume'],
            over: ['↻', 'restart']
        };
        const [label, aria] = map[this.state] || ['▶', 'play'];
        b.textContent = label;
        b.setAttribute('aria-label', aria);
    },

    // Swipes on the board steer the snake (canvas has touch-action: none).
    attachTouch(canvas) {
        let sx = 0, sy = 0;
        canvas.addEventListener('touchstart', (e) => {
            const t = e.changedTouches[0];
            sx = t.clientX; sy = t.clientY;
        }, { passive: true });
        canvas.addEventListener('touchend', (e) => {
            const t = e.changedTouches[0];
            const dx = t.clientX - sx, dy = t.clientY - sy;
            if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return; // ignore taps
            const d = Math.abs(dx) > Math.abs(dy)
                ? { x: dx > 0 ? 1 : -1, y: 0 }
                : { x: 0, y: dy > 0 ? 1 : -1 };
            if (this.state === 'idle') this.start(d);
            else if (this.state === 'running') this.pushDir(d);
        }, { passive: true });
    },

    start(d) {
        if (d) this.pushDir(d);
        this.state = 'running';
        this.setStatus('# go!');
        this.setPauseLabel('Pause');
        this.syncCenter();
        this.startLoop();
        this.draw();
    },

    pause() {
        if (this.state !== 'running') return;
        this.state = 'paused';
        this.stopLoop();
        this.setStatus(isTouchDevice() ? '# paused — tap ▶ to resume' : '# paused — press P to resume');
        this.setPauseLabel('Resume');
        this.syncCenter();
        this.draw();
    },

    resume() {
        if (this.state !== 'paused') return;
        this.state = 'running';
        this.setStatus('# go!');
        this.setPauseLabel('Pause');
        this.syncCenter();
        this.startLoop();
        this.draw();
    },

    togglePause() {
        if (this.state === 'running') this.pause();
        else if (this.state === 'paused') this.resume();
    },

    setStatus(text) {
        const el = document.getElementById('snake-status');
        if (el) el.textContent = text;
    },

    setPauseLabel(text) {
        const b = document.getElementById('snake-pause-btn');
        if (b) b.textContent = text;
    },

    updateScore() {
        const el = document.getElementById('snake-score');
        if (el) el.textContent = this.score;
    },

    onKey(e) {
        if (this.state === 'over' && e.key === 'Enter') {
            e.preventDefault();
            this.newGame();
            return;
        }
        if (e.key === 'p' || e.key === 'P') {
            this.togglePause();
            return;
        }
        const map = {
            ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
            w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
            W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0]
        };
        const m = map[e.key];
        if (!m) return;
        e.preventDefault();
        const d = { x: m[0], y: m[1] };
        if (this.state === 'idle') this.start(d);
        else if (this.state === 'running') this.pushDir(d);
    },

    // Queue up to two turns so quick double-presses within one tick
    // can't be lost or turned into an accidental 180°.
    pushDir(d) {
        const last = this.queue.length ? this.queue[this.queue.length - 1] : this.dir;
        if (d.x === last.x && d.y === last.y) return;    // same direction
        if (d.x === -last.x && d.y === -last.y) return;  // reversal
        if (this.queue.length >= 2) return;
        this.queue.push(d);
    },

    spawnFood() {
        const free = [];
        for (let x = 0; x < this.COLS; x++) {
            for (let y = 0; y < this.ROWS; y++) {
                if (!this.snake.some((s) => s.x === x && s.y === y)) free.push({ x, y });
            }
        }
        this.food = free.length ? free[Math.floor(Math.random() * free.length)] : null;
    },

    step() {
        if (this.queue.length) this.dir = this.queue.shift();
        const head = { x: this.snake[0].x + this.dir.x, y: this.snake[0].y + this.dir.y };

        // walls are deadly
        if (head.x < 0 || head.x >= this.COLS || head.y < 0 || head.y >= this.ROWS) {
            this.gameOver();
            return;
        }
        const ate = this.food && head.x === this.food.x && head.y === this.food.y;
        // the tail cell vacates this tick unless we grow, so exclude it when not eating
        const body = ate ? this.snake : this.snake.slice(0, -1);
        if (body.some((s) => s.x === head.x && s.y === head.y)) {
            this.gameOver();
            return;
        }

        this.snake.unshift(head);
        if (ate) {
            this.score++;
            this.stepMs = Math.max(this.MIN_MS, this.stepMs - this.SPEEDUP);
            this.spawnFood();
            this.updateScore();
        } else {
            this.snake.pop();
        }
        this.draw();
    },

    startLoop() {
        this.stopLoop();
        this.acc = 0;
        this.lastTs = null;
        const tick = (ts) => {
            if (this.lastTs == null) this.lastTs = ts;
            this.acc += ts - this.lastTs;
            this.lastTs = ts;
            while (this.acc >= this.stepMs && this.state === 'running') {
                this.acc -= this.stepMs;
                this.step();
            }
            if (this.state !== 'running') return;
            this.raf = requestAnimationFrame(tick);
        };
        this.raf = requestAnimationFrame(tick);
    },

    stopLoop() {
        if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    },

    gameOver() {
        this.stopLoop();
        this.state = 'over';
        const stats = Store.get(KEYS.snake, { best: 0, played: 0 });
        stats.played = (stats.played || 0) + 1;
        this.wasRecord = this.score > (stats.best || 0) && this.score > 0;
        if (this.wasRecord) stats.best = this.score;
        Store.set(KEYS.snake, stats);
        if (this.wasRecord) {
            this.setStatus(`# new best: ${this.score}! 🎉`);
            throwConfetti();
        } else {
            this.setStatus(`# game over — score ${this.score} · best ${stats.best}`);
        }
        this.syncCenter();
        this.draw();
    },

    draw() {
        const ctx = this.ctx;
        if (!ctx) return;
        const c = this.cell;

        ctx.fillStyle = '#181c20';
        ctx.fillRect(0, 0, this.COLS * c, this.ROWS * c);

        // faint dot grid for terminal texture
        ctx.fillStyle = 'rgba(195, 232, 141, 0.08)';
        for (let x = 0; x < this.COLS; x++) {
            for (let y = 0; y < this.ROWS; y++) {
                ctx.fillRect(x * c + c / 2 - 1, y * c + c / 2 - 1, 2, 2);
            }
        }

        // food — the red traffic-light dot
        if (this.food) {
            ctx.fillStyle = '#ff5f56';
            ctx.beginPath();
            ctx.arc(this.food.x * c + c / 2, this.food.y * c + c / 2, c * 0.3, 0, Math.PI * 2);
            ctx.fill();
        }

        // snake — green blocks, brighter head
        this.snake.forEach((seg, i) => {
            ctx.fillStyle = i === 0 ? '#27c93f' : '#c3e88d';
            const pad = Math.max(1, c * 0.08);
            ctx.fillRect(seg.x * c + pad, seg.y * c + pad, c - pad * 2, c - pad * 2);
        });

        if (this.state !== 'running') this.drawOverlay(ctx, c);
    },

    drawOverlay(ctx, c) {
        const w = this.COLS * c, hgt = this.ROWS * c;
        const cx = w / 2, cy = hgt / 2;
        ctx.fillStyle = 'rgba(24, 28, 32, 0.78)';
        ctx.fillRect(0, 0, w, hgt);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const mono = "'Fira Mono', Consolas, monospace";
        const line = (text, y, color, scale) => {
            ctx.fillStyle = color;
            ctx.font = `bold ${Math.round(c * scale)}px ${mono}`;
            ctx.fillText(text, cx, y);
        };
        const touch = isTouchDevice();
        if (this.state === 'idle') {
            line('# snake', cy - c * 1.4, '#5c6370', 0.75);
            if (touch) {
                line('swipe or tap ▶ to start', cy, '#c3e88d', 0.8);
            } else {
                line('press ↑ ↓ ← →', cy, '#c3e88d', 0.8);
                line('or WASD to start', cy + c * 1.4, '#5c6370', 0.7);
            }
        } else if (this.state === 'paused') {
            line('# paused', cy - c * 0.7, '#c3e88d', 0.9);
            line(touch ? 'tap ▶ to resume' : 'press P to resume', cy + c * 1.1, '#5c6370', 0.7);
        } else if (this.state === 'over') {
            const stats = Store.get(KEYS.snake, { best: 0, played: 0 });
            line('# game over', cy - c * 2.2, '#5c6370', 0.75);
            line(`score ${this.score}`, cy - c * 0.6, '#ffd700', 1.3);
            if (this.wasRecord) line('new best!', cy + c * 0.9, '#c3e88d', 0.8);
            else line(`best ${stats.best}`, cy + c * 0.9, '#5c6370', 0.7);
            line(touch ? 'tap ↻ to restart' : 'Enter or New to restart', cy + c * 2.4, '#82aaff', 0.65);
        }
    }
};

/* ---------------- 2048 ---------------- */
const G2048 = {
    root: null,
    onExit: null,
    grid: null,           // 4x4 array of {id, value} | null
    tileEls: null,        // Map: tile id -> its DOM element
    bgEls: null,
    board: null,
    tileId: 0,
    gen: 0,               // bumps on reset/exit; stale animation callbacks abort
    cell: 0,
    score: 0,
    over: false,
    won: false,
    keepPlaying: false,
    animLock: false,
    stats: null,
    keyHandler: null,
    resizeHandler: null,
    winOverlay: null,

    SIZE: 4,
    GAP: 10,
    SLIDE_MS: 110,
    TARGET: 2048,

    mount(container, onExit) {
        this.root = container;
        this.onExit = onExit;
        // Document/window-level listeners need explicit teardown on exit.
        this.keyHandler = (e) => this.onKey(e);
        this.resizeHandler = () => this.layout();
        document.addEventListener('keydown', this.keyHandler);
        window.addEventListener('resize', this.resizeHandler);
        const saved = Store.get(KEYS.g2048Save, null);
        if (saved && saved.grid) { this.restore(saved); } else { this.newGame(); }
    },

    unmount() {
        this.gen++; // cancel any in-flight animation callback
        if (this.keyHandler) document.removeEventListener('keydown', this.keyHandler);
        if (this.resizeHandler) window.removeEventListener('resize', this.resizeHandler);
        this.keyHandler = null;
        this.resizeHandler = null;
        if (this.winOverlay) { this.winOverlay.remove(); this.winOverlay = null; }
    },

    newGame() {
        this.grid = Array.from({ length: this.SIZE }, () => Array(this.SIZE).fill(null));
        this.tileEls = new Map();
        this.tileId = 0;
        this.score = 0;
        this.over = false;
        this.won = false;
        this.keepPlaying = false;
        this.stats = Store.get(KEYS.g2048, { best: 0, played: 0, wins: 0 });
        this.render();
        this.spawn();
        this.spawn();
        this.save();
    },

    restore(saved) {
        this.stats = Store.get(KEYS.g2048, { best: 0, played: 0, wins: 0 });
        this.tileEls = new Map();
        this.tileId = 0;
        this.score = saved.score || 0;
        this.over = false;
        this.won = !!saved.won;
        // resuming a won game means the player already chose to keep going
        this.keepPlaying = this.won;
        this.grid = saved.grid.map((row) => row.map((v) => (v ? { id: ++this.tileId, value: v } : null)));
        this.render();
        for (let r = 0; r < this.SIZE; r++) {
            for (let c = 0; c < this.SIZE; c++) {
                const t = this.grid[r][c];
                if (t) this.tileEls.set(t.id, this.makeTile(t.value, r, c, null));
            }
        }
    },

    render() {
        this.gen++;
        this.animLock = false;
        this.root.innerHTML = '';
        const h = document.createElement('div');
        h.innerHTML = `<span class="prompt">aakhil@universe:~/games$</span> ./2048`;

        const status = document.createElement('div');
        status.className = 'comment';
        status.id = 'g2048-status';
        status.textContent = this.hintText();

        const bar = document.createElement('div');
        bar.className = 'sudoku-bar';
        bar.innerHTML = `<span class="comment">score <span class="g2048-score" id="g2048-score">0</span>` +
            ` · best <span id="g2048-best">${this.stats.best || 0}</span></span>`;
        const newBtn = document.createElement('button');
        newBtn.className = 'btn';
        newBtn.textContent = 'New';
        newBtn.onclick = () => this.newGame();
        bar.append(newBtn);

        const board = document.createElement('div');
        board.className = 'g2048-board';
        board.setAttribute('aria-label', '2048 board — arrow keys or swipe to move tiles');
        this.board = board;
        this.attachSwipe(board);
        this.bgEls = [];
        for (let r = 0; r < this.SIZE; r++) {
            for (let c = 0; c < this.SIZE; c++) {
                const bg = document.createElement('div');
                bg.className = 'g2048-bg';
                board.appendChild(bg);
                this.bgEls.push(bg);
            }
        }

        this.root.append(h, status, bar, board, this.backToArcade());
        this.layout();
        this.updateScore();
    },

    // Compute the cell size from the live board width, then position every
    // background cell and tile to match (re-run on window resize).
    layout() {
        if (!this.board) return;
        const w = this.board.clientWidth;
        if (!w) return;
        this.cell = (w - this.GAP * (this.SIZE + 1)) / this.SIZE;
        this.bgEls.forEach((bg, i) => this.place(bg, Math.floor(i / this.SIZE), i % this.SIZE));
        for (let r = 0; r < this.SIZE; r++) {
            for (let c = 0; c < this.SIZE; c++) {
                const t = this.grid && this.grid[r][c];
                if (t && this.tileEls.has(t.id)) {
                    const el = this.tileEls.get(t.id);
                    this.place(el, r, c);
                    this.sizeText(el, t.value);
                }
            }
        }
    },

    place(el, r, c) {
        const step = this.cell + this.GAP;
        el.style.width = this.cell + 'px';
        el.style.height = this.cell + 'px';
        el.style.transform = `translate(${this.GAP + c * step}px, ${this.GAP + r * step}px)`;
    },

    sizeText(el, value) {
        const scale = value < 100 ? 0.45 : value < 1000 ? 0.38 : 0.3;
        el.firstChild.style.fontSize = Math.round(this.cell * scale) + 'px';
    },

    tileClass(value) {
        return value > this.TARGET ? 'tile-super' : 'tile-v' + value;
    },

    // kind: 'new' (spawn pop), 'merged' (merge pop), or null (no animation)
    makeTile(value, r, c, kind) {
        const el = document.createElement('div');
        el.className = 'g2048-tile ' + this.tileClass(value);
        const inner = document.createElement('span');
        inner.className = 'g2048-tile-inner' + (kind ? ' ' + kind : '');
        inner.textContent = value;
        el.appendChild(inner);
        this.sizeText(el, value);
        this.place(el, r, c);
        this.board.appendChild(el);
        return el;
    },

    attachSwipe(el) {
        let sx = 0, sy = 0;
        el.addEventListener('touchstart', (e) => {
            const t = e.changedTouches[0];
            sx = t.clientX; sy = t.clientY;
        }, { passive: true });
        el.addEventListener('touchend', (e) => {
            const t = e.changedTouches[0];
            const dx = t.clientX - sx, dy = t.clientY - sy;
            if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return; // ignore taps
            const dir = Math.abs(dx) > Math.abs(dy)
                ? (dx > 0 ? 'right' : 'left')
                : (dy > 0 ? 'down' : 'up');
            this.move(dir);
        }, { passive: true });
    },

    hintText() {
        return isTouchDevice()
            ? '# swipe to move — merge equal tiles'
            : '# press ↑ ↓ ← → or WASD — merge equal tiles';
    },

    setStatus(text) {
        const el = document.getElementById('g2048-status');
        if (el) el.textContent = text;
    },

    updateScore() {
        const el = document.getElementById('g2048-score');
        if (el) el.textContent = this.score;
    },

    onKey(e) {
        if (this.over) {
            if (e.key === 'Enter') { e.preventDefault(); this.newGame(); }
            return;
        }
        const map = {
            ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
            w: 'up', s: 'down', a: 'left', d: 'right',
            W: 'up', S: 'down', A: 'left', D: 'right'
        };
        const dir = map[e.key];
        if (!dir) return;
        e.preventDefault();
        this.move(dir);
    },

    move(dir) {
        if (this.over || this.animLock) return;
        if (this.won && !this.keepPlaying) return; // waiting on the win modal

        const vec = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[dir];
        const rows = [0, 1, 2, 3], cols = [0, 1, 2, 3];
        // traverse toward the movement direction so tiles settle in order
        if (vec[0] === 1) rows.reverse();
        if (vec[1] === 1) cols.reverse();

        let moved = false;
        const merges = [];
        const mergedIds = new Set(); // merge results can't merge again this move

        for (const r of rows) {
            for (const c of cols) {
                const tile = this.grid[r][c];
                if (!tile) continue;
                // farthest empty cell along the direction
                let nr = r, nc = c;
                while (true) {
                    const fr = nr + vec[0], fc = nc + vec[1];
                    if (fr < 0 || fr >= this.SIZE || fc < 0 || fc >= this.SIZE || this.grid[fr][fc]) break;
                    nr = fr; nc = fc;
                }
                const fr = nr + vec[0], fc = nc + vec[1];
                const next = (fr >= 0 && fr < this.SIZE && fc >= 0 && fc < this.SIZE) ? this.grid[fr][fc] : null;
                if (next && next.value === tile.value && !mergedIds.has(next.id)) {
                    this.grid[r][c] = null;
                    const merged = { id: ++this.tileId, value: tile.value * 2 };
                    this.grid[fr][fc] = merged;
                    mergedIds.add(merged.id);
                    merges.push({ tile: merged, r: fr, c: fc, sources: [tile, next] });
                    moved = true;
                } else if (nr !== r || nc !== c) {
                    this.grid[r][c] = null;
                    this.grid[nr][nc] = tile;
                    moved = true;
                }
            }
        }

        if (!moved) return;

        this.animLock = true;
        this.addScore(merges.reduce((sum, m) => sum + m.tile.value, 0));

        // slide survivors and both merge sources into place
        for (let r = 0; r < this.SIZE; r++) {
            for (let c = 0; c < this.SIZE; c++) {
                const t = this.grid[r][c];
                if (t && this.tileEls.has(t.id)) this.place(this.tileEls.get(t.id), r, c);
            }
        }
        merges.forEach((m) => {
            m.sources.forEach((s) => {
                const el = this.tileEls.get(s.id);
                if (el) this.place(el, m.r, m.c);
            });
        });

        const gen = this.gen;
        setTimeout(() => {
            if (gen !== this.gen) return; // a new game started mid-animation
            merges.forEach((m) => {
                m.sources.forEach((s) => {
                    const el = this.tileEls.get(s.id);
                    if (el) el.remove();
                    this.tileEls.delete(s.id);
                });
                this.tileEls.set(m.tile.id, this.makeTile(m.tile.value, m.r, m.c, 'merged'));
            });
            this.spawn();
            this.save();
            this.animLock = false;
            this.checkEnd(merges);
        }, this.SLIDE_MS);
    },

    spawn() {
        const empty = [];
        for (let r = 0; r < this.SIZE; r++) {
            for (let c = 0; c < this.SIZE; c++) {
                if (!this.grid[r][c]) empty.push([r, c]);
            }
        }
        if (!empty.length) return null;
        const [r, c] = empty[Math.floor(Math.random() * empty.length)];
        const tile = { id: ++this.tileId, value: Math.random() < 0.9 ? 2 : 4 };
        this.grid[r][c] = tile;
        this.tileEls.set(tile.id, this.makeTile(tile.value, r, c, 'new'));
        return tile;
    },

    addScore(n) {
        this.score += n;
        this.updateScore();
        // best is a high-water mark, so it survives abandoned games
        if (n > 0 && this.score > (this.stats.best || 0)) {
            this.stats.best = this.score;
            Store.set(KEYS.g2048, this.stats);
            const el = document.getElementById('g2048-best');
            if (el) el.textContent = this.stats.best;
        }
    },

    movesAvailable() {
        for (let r = 0; r < this.SIZE; r++) {
            for (let c = 0; c < this.SIZE; c++) {
                const t = this.grid[r][c];
                if (!t) return true;
                if (c < this.SIZE - 1 && this.grid[r][c + 1] && this.grid[r][c + 1].value === t.value) return true;
                if (r < this.SIZE - 1 && this.grid[r + 1][c] && this.grid[r + 1][c].value === t.value) return true;
            }
        }
        return false;
    },

    checkEnd(merges) {
        if (!this.won && merges.some((m) => m.tile.value >= this.TARGET)) {
            this.won = true;
            this.stats.wins = (this.stats.wins || 0) + 1;
            Store.set(KEYS.g2048, this.stats);
            this.save();
            throwConfetti();
            this.showWinModal();
            return;
        }
        if (!this.movesAvailable()) this.gameOver();
    },

    gameOver() {
        this.over = true;
        Store.remove(KEYS.g2048Save);
        this.stats.played = (this.stats.played || 0) + 1;
        Store.set(KEYS.g2048, this.stats);
        this.setStatus(`# game over — score ${this.score} · best ${this.stats.best}`);
        this.showOverOverlay();
    },

    showOverOverlay() {
        const ov = document.createElement('div');
        ov.className = 'g2048-overlay';
        const title = document.createElement('div');
        title.className = 'comment';
        title.textContent = '# game over';
        const final = document.createElement('div');
        final.className = 'final';
        final.textContent = `score ${this.score}`;
        const hint = document.createElement('div');
        hint.className = 'comment';
        hint.textContent = isTouchDevice() ? 'tap New to restart' : 'Enter or New to restart';
        const newBtn = document.createElement('button');
        newBtn.className = 'btn primary';
        newBtn.textContent = 'New';
        newBtn.onclick = () => this.newGame();
        ov.append(title, final, hint, newBtn);
        this.board.appendChild(ov);
    },

    showWinModal() {
        const overlay = document.createElement('div');
        overlay.className = 'win-modal';
        this.winOverlay = overlay;
        const card = document.createElement('div');
        card.className = 'card';
        const name = Store.get(KEYS.user, 'Player');
        card.innerHTML = `<h3>🎉 2048!</h3>` +
            `<div class="sub">Nice work, ${escapeHtml(name)} — you hit 2048 with ${this.score} points.<br>` +
            `<span class="comment">keep going for a higher score</span></div>`;
        const row = document.createElement('div');
        row.className = 'difficulty-row';
        const keep = document.createElement('button');
        keep.className = 'btn primary';
        keep.textContent = 'Keep going';
        keep.onclick = () => this.continueAfterWin();
        const fresh = document.createElement('button');
        fresh.className = 'btn';
        fresh.textContent = 'New game';
        fresh.onclick = () => { overlay.remove(); this.winOverlay = null; this.newGame(); };
        row.append(keep, fresh);
        card.appendChild(row);
        overlay.appendChild(card);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) this.continueAfterWin(); });
        document.body.appendChild(overlay);
    },

    continueAfterWin() {
        if (this.winOverlay) { this.winOverlay.remove(); this.winOverlay = null; }
        this.keepPlaying = true;
        this.save();
        this.setStatus('# keep going!');
        if (!this.movesAvailable()) this.gameOver();
    },

    save() {
        if (this.over) return;
        Store.set(KEYS.g2048Save, {
            grid: this.grid.map((row) => row.map((t) => (t ? t.value : 0))),
            score: this.score,
            won: this.won
        });
    },

    backToArcade() {
        const wrap = document.createElement('div');
        const link = document.createElement('span');
        link.className = 'cd-link';
        link.textContent = '← back to games';
        link.onclick = () => { this.unmount(); this.onExit(); };
        wrap.appendChild(link);
        return wrap;
    }
};

/* ---------------- Sudoku helpers ---------------- */
function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function isSafe(board, r, c, n) {
    for (let i = 0; i < 9; i++) {
        if (board[r][i] === n || board[i][c] === n) return false;
    }
    const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        if (board[br + i][bc + j] === n) return false;
    }
    return true;
}

function fillBoard(board) {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] === 0) {
                for (const n of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
                    if (isSafe(board, r, c, n)) {
                        board[r][c] = n;
                        if (fillBoard(board)) return true;
                        board[r][c] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

function generateSolved() {
    const board = Array.from({ length: 9 }, () => Array(9).fill(0));
    fillBoard(board);
    return board;
}

function countSolutions(board, limit) {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] === 0) {
                let count = 0;
                for (let n = 1; n <= 9; n++) {
                    if (isSafe(board, r, c, n)) {
                        board[r][c] = n;
                        count += countSolutions(board, limit);
                        board[r][c] = 0;
                        if (count >= limit) return count;
                    }
                }
                return count;
            }
        }
    }
    return 1;
}

function makePuzzle(solution, clues) {
    const puzzle = solution.map((r) => r.slice());
    const cells = shuffle([...Array(81).keys()]);
    let filled = 81;
    for (const idx of cells) {
        if (filled <= clues) break;
        const r = Math.floor(idx / 9), c = idx % 9;
        if (puzzle[r][c] === 0) continue;
        const backup = puzzle[r][c];
        puzzle[r][c] = 0;
        const copy = puzzle.map((row) => row.slice());
        if (countSolutions(copy, 2) !== 1) {
            puzzle[r][c] = backup; // removing broke uniqueness — keep it
        } else {
            filled--;
        }
    }
    return puzzle;
}

// Same query the CSS uses to show touch-only widgets, so hints always
// match which controls are actually visible.
function isTouchDevice() {
    return window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
}

function formatTime(totalSeconds) {
    const s = Math.max(0, totalSeconds | 0);
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
}

/* =========================================================
   Catan board generator — base game (3-4 players), official frame
   Not a game: it deals out a legal layout to copy onto the real
   pieces. Rules: 6 and 8 never adjacent; robber starts on desert.
========================================================= */
const Catan = {
    root: null,
    onExit: null,
    board: null,   // { terrains[19], numbers[19] (0 = none), ports[9], strict }
    strict: false, // also forbid equal numbers on adjacent hexes
    geo: null,

    SIZE: 30,
    TERRAIN_POOL: [
        'forest', 'forest', 'forest', 'forest',
        'fields', 'fields', 'fields', 'fields',
        'pasture', 'pasture', 'pasture', 'pasture',
        'hills', 'hills', 'hills',
        'mountains', 'mountains', 'mountains',
        'desert'
    ],
    TOKEN_POOL: [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12],
    PORT_POOL: ['any', 'any', 'any', 'any', 'forest', 'fields', 'pasture', 'hills', 'mountains'],
    // The official frame has 9 fixed harbor slots on the 30 coast edges
    // (gaps of 3,2,2 edges repeating); only which harbor sits where is shuffled.
    PORT_SLOTS: [0, 4, 7, 10, 14, 17, 20, 24, 27],
    INFO: {
        forest:    { emoji: '🌲', color: '#2f7d3a', label: 'lumber' },
        fields:    { emoji: '🌾', color: '#d9b93c', label: 'grain' },
        pasture:   { emoji: '🐑', color: '#8fc653', label: 'wool' },
        hills:     { emoji: '🧱', color: '#c0623a', label: 'brick' },
        mountains: { emoji: '⛰️', color: '#7d8791', label: 'ore' },
        desert:    { emoji: '🏜️', color: '#dcc58f', label: 'desert' }
    },

    mount(container, onExit) {
        this.root = container;
        this.onExit = onExit;
        const saved = Store.get(KEYS.catanSave, null);
        this.strict = !!(saved && saved.strict);
        if (saved && this.isValidBoard(saved)) {
            this.board = saved;
        } else {
            this.newBoard();
            return;
        }
        this.render();
    },

    /* ---------- geometry (computed once) ---------- */
    layout() {
        if (this.geo) return this.geo;
        const S = this.SIZE;
        const hexes = [];
        for (let r = -2; r <= 2; r++) {
            for (let q = -2; q <= 2; q++) {
                if (Math.abs(q + r) > 2) continue;
                hexes.push({ q, r, x: S * Math.sqrt(3) * (q + r / 2), y: S * 1.5 * r, nbrs: [] });
            }
        }
        const at = (q, r) => hexes.findIndex((h) => h.q === q && h.r === r);
        const dirs = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
        const corner = (h, i) => {
            const a = (60 * i - 30) * Math.PI / 180;
            return [h.x + S * Math.cos(a), h.y + S * Math.sin(a)];
        };
        const edges = [];
        hexes.forEach((h, idx) => {
            dirs.forEach(([dq, dr]) => {
                const n = at(h.q + dq, h.r + dr);
                if (n >= 0) { h.nbrs.push(n); return; }
                // pointy-top: the edge facing a neighbor at screen angle a spans corners i and i+1
                const nx = S * Math.sqrt(3) * ((h.q + dq) + (h.r + dr) / 2) - h.x;
                const ny = S * 1.5 * (h.r + dr) - h.y;
                const i = (((Math.round(Math.atan2(ny, nx) * 180 / Math.PI / 60)) % 6) + 6) % 6;
                const a = corner(h, i), b = corner(h, (i + 1) % 6);
                const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
                edges.push({ a, b, mx, my, angle: Math.atan2(my, mx) });
            });
        });
        edges.sort((e1, e2) => e1.angle - e2.angle);
        this.geo = { hexes, edges };
        return this.geo;
    },

    /* ---------- generation ---------- */
    shuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    },

    numbersOk(numbers, strict) {
        const { hexes } = this.layout();
        for (let i = 0; i < hexes.length; i++) {
            if (!numbers[i]) continue;
            const red = numbers[i] === 6 || numbers[i] === 8;
            for (const n of hexes[i].nbrs) {
                if (!numbers[n]) continue;
                if (red && (numbers[n] === 6 || numbers[n] === 8)) return false;
                if (strict && numbers[n] === numbers[i]) return false;
            }
        }
        return true;
    },

    generate(strict) {
        const terrains = this.shuffle(this.TERRAIN_POOL);
        let numbers;
        do {
            const tokens = this.shuffle(this.TOKEN_POOL);
            numbers = terrains.map((t) => (t === 'desert' ? 0 : tokens.pop()));
        } while (!this.numbersOk(numbers, strict));
        return { terrains, numbers, ports: this.shuffle(this.PORT_POOL), strict: !!strict };
    },

    isValidBoard(b) {
        return b && Array.isArray(b.terrains) && b.terrains.length === 19 &&
            Array.isArray(b.numbers) && b.numbers.length === 19 &&
            Array.isArray(b.ports) && b.ports.length === 9 &&
            b.terrains.every((t) => this.INFO[t]);
    },

    newBoard() {
        this.board = this.generate(this.strict);
        Store.set(KEYS.catanSave, this.board);
        const stats = Store.get(KEYS.catan, { generated: 0 });
        stats.generated = (stats.generated || 0) + 1;
        Store.set(KEYS.catan, stats);
        this.render();
    },

    toggleStrict() {
        this.strict = !this.strict;
        this.newBoard();
    },

    /* ---------- rendering ---------- */
    boardSvg() {
        const S = this.SIZE;
        const { hexes, edges } = this.layout();
        const b = this.board;
        let svg = `<svg viewBox="-175 -165 350 330" role="img" aria-label="Catan board">`;
        svg += `<rect x="-175" y="-165" width="350" height="330" rx="14" class="catan-sea"/>`;

        hexes.forEach((h, i) => {
            const info = this.INFO[b.terrains[i]];
            const pts = [0, 1, 2, 3, 4, 5].map((k) => {
                const a = (60 * k - 30) * Math.PI / 180;
                return (h.x + S * Math.cos(a)).toFixed(1) + ',' + (h.y + S * Math.sin(a)).toFixed(1);
            }).join(' ');
            svg += `<g><title>${info.label}${b.numbers[i] ? ' ' + b.numbers[i] : ''}</title>` +
                `<polygon points="${pts}" fill="${info.color}" class="catan-hex"/>`;
            if (b.numbers[i]) {
                const n = b.numbers[i];
                svg += `<text x="${h.x}" y="${h.y - 11}" class="catan-emoji" text-anchor="middle">${info.emoji}</text>` +
                    `<circle cx="${h.x}" cy="${h.y + 6}" r="11" class="catan-token"/>` +
                    `<text x="${h.x}" y="${h.y + 10.5}" text-anchor="middle" class="catan-num${n === 6 || n === 8 ? ' red' : ''}">${n}</text>`;
            } else {
                svg += `<text x="${h.x}" y="${h.y + 2}" class="catan-emoji big" text-anchor="middle">${info.emoji}</text>` +
                    `<text x="${h.x}" y="${h.y + 15}" class="catan-robber" text-anchor="middle">robber</text>`;
            }
            svg += `</g>`;
        });

        this.PORT_SLOTS.forEach((slot, k) => {
            const e = edges[slot];
            const len = Math.hypot(e.mx, e.my);
            const px = e.mx + (e.mx / len) * S * 0.9;
            const py = e.my + (e.my / len) * S * 0.9;
            const type = b.ports[k];
            const info = type === 'any' ? null : this.INFO[type];
            svg += `<g><title>${info ? '2:1 ' + info.label : '3:1 any'}</title>` +
                `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${e.a[0].toFixed(1)}" y2="${e.a[1].toFixed(1)}" class="catan-pier"/>` +
                `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${e.b[0].toFixed(1)}" y2="${e.b[1].toFixed(1)}" class="catan-pier"/>` +
                `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="12" class="catan-port" fill="${info ? info.color : '#e8e2cf'}"/>`;
            if (info) {
                svg += `<text x="${px.toFixed(1)}" y="${(py - 1).toFixed(1)}" text-anchor="middle" class="catan-pemoji">${info.emoji}</text>` +
                    `<text x="${px.toFixed(1)}" y="${(py + 9).toFixed(1)}" text-anchor="middle" class="catan-ratio">2:1</text>`;
            } else {
                svg += `<text x="${px.toFixed(1)}" y="${(py + 3.5).toFixed(1)}" text-anchor="middle" class="catan-ratio dark">3:1</text>`;
            }
            svg += `</g>`;
        });
        return svg + `</svg>`;
    },

    render() {
        this.root.innerHTML = '';
        const h = document.createElement('div');
        h.innerHTML = `<span class="prompt">aakhil@universe:~/games$</span> ./catan`;

        const status = document.createElement('div');
        status.className = 'comment';
        status.textContent = '# robber starts on the desert — 6 and 8 never touch' +
            (this.strict ? ', no equal numbers touch' : '');

        const bar = document.createElement('div');
        bar.className = 'sudoku-bar';
        const stats = Store.get(KEYS.catan, { generated: 0 });
        bar.innerHTML = `<span class="comment">${stats.generated || 0} generated</span>`;
        const newBtn = document.createElement('button');
        newBtn.className = 'btn primary';
        newBtn.textContent = 'New';
        newBtn.onclick = () => this.newBoard();
        const strictBtn = document.createElement('button');
        strictBtn.className = 'btn' + (this.strict ? ' active' : '');
        strictBtn.textContent = this.strict ? 'Strict: on' : 'Strict: off';
        strictBtn.title = 'Strict also keeps equal numbers apart';
        strictBtn.onclick = () => this.toggleStrict();
        bar.append(newBtn, strictBtn);

        const board = document.createElement('div');
        board.className = 'catan-board';
        board.innerHTML = this.boardSvg();

        this.root.append(h, status, bar, board, this.backToArcade());
    },

    backToArcade() {
        const wrap = document.createElement('div');
        const link = document.createElement('span');
        link.className = 'cd-link';
        link.textContent = '← back to games';
        link.onclick = () => this.onExit();
        wrap.appendChild(link);
        return wrap;
    }
};

// Shared win celebration — rains confetti across the viewport.
function throwConfetti() {
    const colors = ['#82aaff', '#ffd700', '#c3e88d', '#ff5f56', '#27c93f', '#ffbd2e'];
    const layer = document.createElement('div');
    layer.className = 'confetti-layer';
    for (let i = 0; i < 130; i++) {
        const piece = document.createElement('span');
        piece.className = 'confetti';
        piece.style.left = (Math.random() * 100) + 'vw';
        piece.style.background = colors[i % colors.length];
        piece.style.animationDelay = (Math.random() * 0.6) + 's';
        piece.style.animationDuration = (2 + Math.random() * 1.6) + 's';
        layer.appendChild(piece);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 4500);
}

/* ---------------- Boot ---------------- */
document.addEventListener('DOMContentLoaded', () => {
    const mount = document.getElementById('games-root');
    if (mount) Games.showArcade(mount);
});
