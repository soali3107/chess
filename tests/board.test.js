import { describe, it, expect } from 'vitest';
import Board from '../src/scripts/board';
import King from '../src/scripts/piece/king';
import Queen from '../src/scripts/piece/queen';
import Rook from '../src/scripts/piece/rook';
import Pawn from '../src/scripts/piece/pawn';
import NullPiece from '../src/scripts/piece/nullpiece';

function clearBoard(board) {
    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            board.rows[i][j] = new NullPiece('null', board, [i, j]);
        }
    }
}

describe('Chess Board & Engine', () => {
    it('initializes with standard starting positions and white to move', () => {
        const board = new Board();
        expect(board.currentPlayer).toBe('white');
        expect(board.gameOver).toBe(false);
        expect(board.rows[0][3]).toBeInstanceOf(Queen);
        expect(board.rows[0][3].color).toBe('black');
        expect(board.rows[0][4]).toBeInstanceOf(King);
        expect(board.rows[7][3]).toBeInstanceOf(Queen);
        expect(board.rows[7][3].color).toBe('white');
        expect(board.rows[7][4]).toBeInstanceOf(King);
        expect(board.isEmpty([4, 4])).toBe(true);
        expect(board.isEmpty([-1, 0])).toBe(false);
    });

    it('prevents a pawn from jumping two squares onto an occupied square', () => {
        const board = new Board();
        // Place a black pawn 2 squares ahead of white's e2 pawn ([6,4] -> [4,4])
        board.rows[4][4] = new Pawn('black', board, [4, 4]);

        const legal = board.legalMoves([6, 4]);
        expect(legal).toEqual([[5, 4]]);
        expect(board.movePiece([6, 4], [4, 4])).toBe(false);

        // Also ensure it cannot jump onto a friendly piece
        board.rows[4][4] = new Pawn('white', board, [4, 4]);
        expect(board.legalMoves([6, 4])).toEqual([[5, 4]]);
    });

    it('allows pawn diagonal capture and promotes pawn to queen on final rank', () => {
        const board = new Board();
        clearBoard(board);
        board.rows[7][4] = new King('white', board, [7, 4]);
        board.rows[0][7] = new King('black', board, [0, 7]);
        board.rows[1][0] = new Pawn('white', board, [1, 0]);
        board.rows[0][1] = new Rook('black', board, [0, 1]);

        expect(board.movePiece([1, 0], [0, 1])).toBe(true);
        expect(board.rows[0][1]).toBeInstanceOf(Queen);
        expect(board.rows[0][1].color).toBe('white');
        expect(board.captured.black).toContain('./assets/rb.svg');
    });

    it('filters out moves that would leave the player king in check (pinned piece)', () => {
        const board = new Board();
        clearBoard(board);
        board.rows[7][4] = new King('white', board, [7, 4]);
        board.rows[6][4] = new Rook('white', board, [6, 4]);
        board.rows[0][4] = new Rook('black', board, [0, 4]);
        board.rows[0][0] = new King('black', board, [0, 0]);

        // White rook on e2 is pinned along the e-file: it can move vertically but not horizontally
        const legal = board.legalMoves([6, 4]);
        expect(legal.every(([, col]) => col === 4)).toBe(true);
        expect(board.movePiece([6, 4], [6, 5])).toBe(false);
        expect(board.movePiece([6, 4], [5, 4])).toBe(true);
    });

    it('detects checkmate (Fools Mate) and locks the board afterward', () => {
        const board = new Board();
        expect(board.movePiece([6, 5], [5, 5])).toBe(true); // f3
        expect(board.movePiece([1, 4], [3, 4])).toBe(true); // e5
        expect(board.movePiece([6, 6], [4, 6])).toBe(true); // g4
        expect(board.movePiece([0, 3], [4, 7])).toBe(true); // Qh4#

        expect(board.check('white')).toBe(true);
        expect(board.checkmate('white')).toBe(true);
        expect(board.status).toBe('checkmate');
        expect(board.gameOver).toBe(true);

        // Further moves must be rejected once gameOver is true
        expect(board.movePiece([6, 0], [5, 0])).toBe(false);
    });

    it('detects stalemate when player has no legal moves and is not in check', () => {
        const board = new Board();
        clearBoard(board);
        board.rows[0][0] = new King('black', board, [0, 0]);
        board.rows[2][2] = new King('white', board, [2, 2]);
        board.rows[1][3] = new Queen('white', board, [1, 3]);

        // White plays Qc7 ([1, 2]), leaving Black king on a8 with no legal moves and not in check
        expect(board.movePiece([1, 3], [1, 2])).toBe(true);
        expect(board.check('black')).toBe(false);
        expect(board.stalemate('black')).toBe(true);
        expect(board.status).toBe('stalemate');
        expect(board.gameOver).toBe(true);
    });
});
