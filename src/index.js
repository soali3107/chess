import './styles/index.css';
import Board from './scripts/board';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

let board = new Board();
let selectedPos = null;
let highlightedMoves = [];

function isSamePos(a, b) {
    return a && b && a[0] === b[0] && a[1] === b[1];
}

function capitalize(str) {
    return str[0].toUpperCase() + str.slice(1);
}

function handleSquareClick(row, col) {
    if (board.gameOver) return;

    const clickedPos = [row, col];
    const clickedPiece = board.rows[row][col];

    // Clicking the already selected piece deselects it
    if (isSamePos(selectedPos, clickedPos)) {
        selectedPos = null;
        highlightedMoves = [];
        render();
        return;
    }

    // If a piece is selected and the clicked square is a legal move, execute it
    if (selectedPos && board.includesPosition(highlightedMoves, clickedPos)) {
        board.movePiece(selectedPos, clickedPos);
        selectedPos = null;
        highlightedMoves = [];
        render();
        return;
    }

    // Clicking a friendly piece selects it and highlights its legal moves
    if (clickedPiece.color === board.currentPlayer) {
        selectedPos = clickedPos;
        highlightedMoves = board.legalMoves(clickedPos);
        render();
        return;
    }

    // Clicking an invalid square clears selection
    selectedPos = null;
    highlightedMoves = [];
    render();
}

function renderCaptured(containerSelector, symbols) {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    container.innerHTML = '';

    if (symbols.length === 0) {
        const empty = document.createElement('span');
        empty.className = 'captured-empty';
        empty.textContent = 'None';
        container.appendChild(empty);
        return;
    }

    for (const src of symbols) {
        const img = document.createElement('img');
        img.src = src;
        img.alt = '';
        container.appendChild(img);
    }
}

function renderStatus() {
    const turnEl = document.querySelector('.turn');
    const indicatorEl = document.querySelector('.turn-indicator');
    const checkEl = document.querySelector('.check-banner');
    const validEl = document.querySelector('.valid');

    const currentLabel = capitalize(board.currentPlayer);
    const winnerLabel = board.currentPlayer === 'white' ? 'Black' : 'White';

    if (indicatorEl) {
        indicatorEl.classList.toggle('black', board.currentPlayer === 'black');
    }

    checkEl.classList.remove('visible', 'draw');
    checkEl.textContent = '';

    if (board.status === 'checkmate') {
        turnEl.textContent = 'Game Over';
        checkEl.textContent = `Checkmate — ${winnerLabel} wins!`;
        checkEl.classList.add('visible');
        validEl.textContent = 'Click "New Game" to play again.';
    } else if (board.status === 'stalemate') {
        turnEl.textContent = 'Game Over';
        checkEl.textContent = 'Stalemate — Draw!';
        checkEl.classList.add('visible', 'draw');
        validEl.textContent = 'No legal moves remain. Click "New Game" to play again.';
    } else {
        turnEl.textContent = `${currentLabel}'s Turn`;
        if (board.status === 'check') {
            checkEl.textContent = `${currentLabel} is in check!`;
            checkEl.classList.add('visible');
        }

        if (selectedPos) {
            const count = highlightedMoves.length;
            validEl.textContent =
                count > 0
                    ? `${count} legal ${count === 1 ? 'move' : 'moves'} highlighted. Click a square to move.`
                    : 'This piece has no legal moves. Pick another piece.';
        } else {
            validEl.textContent = `Select a ${board.currentPlayer} piece to see legal moves.`;
        }
    }

    renderCaptured('.captured-black', board.captured.black);
    renderCaptured('.captured-white', board.captured.white);
}

function renderBoard() {
    const chessBoard = document.querySelector('.chess');
    if (!chessBoard) return;
    chessBoard.innerHTML = '';

    const checkedKingPos =
        board.status === 'check' || board.status === 'checkmate'
            ? board.findKing(board.currentPlayer)
            : null;

    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            const square = document.createElement('button');
            square.type = 'button';
            square.id = `${i}${j}`;
            square.dataset.row = i;
            square.dataset.col = j;
            square.setAttribute('role', 'gridcell');
            square.setAttribute('aria-label', `${FILES[j]}${8 - i}`);

            // Standard chess orientation: a8 ([0,0]) and h1 ([7,7]) are light squares
            const isLight = (i + j) % 2 === 0;
            square.className = `square ${isLight ? 'light' : 'dark'}`;

            const piece = board.rows[i][j];
            const isOwnPiece = !board.gameOver && piece.color === board.currentPlayer;
            if (isOwnPiece) {
                square.classList.add('selectable');
            }

            if (board.lastMove && (isSamePos(board.lastMove.from, [i, j]) || isSamePos(board.lastMove.to, [i, j]))) {
                square.classList.add('last-move');
            }

            if (isSamePos(selectedPos, [i, j])) {
                square.classList.add('selected');
            }

            if (isSamePos(checkedKingPos, [i, j])) {
                square.classList.add('in-check');
            }

            if (board.includesPosition(highlightedMoves, [i, j])) {
                square.classList.add('legal-move');
                square.classList.add(piece.color === 'null' ? 'move-quiet' : 'move-capture');
            }

            if (piece.color !== 'null') {
                const img = document.createElement('img');
                img.className = 'piece-img';
                img.src = piece.symbol();
                img.alt = `${piece.color} ${piece.constructor.name.toLowerCase()}`;
                square.appendChild(img);
            }

            if (j === 0) {
                const rank = document.createElement('span');
                rank.className = 'coord coord-rank';
                rank.textContent = String(8 - i);
                square.appendChild(rank);
            }

            if (i === 7) {
                const file = document.createElement('span');
                file.className = 'coord coord-file';
                file.textContent = FILES[j];
                square.appendChild(file);
            }

            square.addEventListener('click', () => handleSquareClick(i, j));
            chessBoard.appendChild(square);
        }
    }
}

function render() {
    renderBoard();
    renderStatus();
}

function setupReset() {
    const resetBtn = document.querySelector('.reset');
    if (!resetBtn) return;
    resetBtn.addEventListener('click', () => {
        board = new Board();
        selectedPos = null;
        highlightedMoves = [];
        render();
    });
}

function setupThemeToggle() {
    const STORAGE_KEY = 'chess-theme';
    const toggleBtn = document.querySelector('.theme-toggle');
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const getSavedTheme = () => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved === 'light' || saved === 'dark' ? saved : null;
        } catch {
            return null;
        }
    };

    const applyTheme = (theme) => {
        document.documentElement.dataset.theme = theme;
        if (toggleBtn) {
            const nextLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
            toggleBtn.setAttribute('aria-label', nextLabel);
            toggleBtn.setAttribute('title', nextLabel);
        }
    };

    applyTheme(getSavedTheme() ?? (mediaQuery.matches ? 'dark' : 'light'));

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
            const next = current === 'dark' ? 'light' : 'dark';
            try {
                localStorage.setItem(STORAGE_KEY, next);
            } catch {
                // Ignore storage errors in restricted contexts
            }
            applyTheme(next);
        });
    }

    mediaQuery.addEventListener('change', (event) => {
        if (!getSavedTheme()) {
            applyTheme(event.matches ? 'dark' : 'light');
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    setupThemeToggle();
    render();
    setupReset();
});
