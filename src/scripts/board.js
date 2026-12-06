import King from './piece/king';
import Knight from './piece/knight';
import Queen from './piece/queen';
import Rook from './piece/rook';
import Bishop from './piece/bishop';
import NullPiece from './piece/nullpiece';
import Pawn from './piece/pawn';

class Board {
    constructor() {
        this.rows = [];
        this.currentPlayer = 'white';
        this.lastMove = null;
        this.captured = { white: [], black: [] };
        this.gameOver = false;
        this.status = 'playing';

        for (let i = 0; i < 8; i++) {
            this.rows[i] = [];
            for (let j = 0; j < 8; j++) {
                this.rows[i][j] = new NullPiece('null', this, [i, j]);
            }
        }

        this.populateBoard = this.populateBoard.bind(this);
        this.isEmpty = this.isEmpty.bind(this);
        this.movePiece = this.movePiece.bind(this);
        this.findKing = this.findKing.bind(this);
        this.check = this.check.bind(this);
        this.checkmate = this.checkmate.bind(this);
        this.stalemate = this.stalemate.bind(this);
        this.legalMoves = this.legalMoves.bind(this);
        this.isValidPosition = this.isValidPosition.bind(this);
        this.includesPosition = this.includesPosition.bind(this);
        this.changeCurrentPlayer = this.changeCurrentPlayer.bind(this);
        this.promotion = this.promotion.bind(this);

        this.populateBoard();
    }

    populateBoard() {
        const colors = ['black', 'white'];
        for (let i = 0; i < this.rows.length; i++) {
            for (let j = 0; j < this.rows[i].length; j++) {
                const position = [i, j];
                if (i === 0 || i === 7) {
                    const PieceClass = this.backRow(j);
                    this.rows[i][j] = new PieceClass(colors[i % 2], this, position);
                } else if (i === 1 || i === 6) {
                    this.rows[i][j] = new Pawn(colors[(i + 1) % 2], this, position);
                }
            }
        }
    }

    backRow(index) {
        const backPieces = [Rook, Knight, Bishop, Queen, King, Bishop, Knight, Rook];
        return backPieces[index];
    }

    isEmpty(pos) {
        return this.isOnBoard(pos) && this.rows[pos[0]][pos[1]].color === 'null';
    }

    legalMoves(pos) {
        if (!this.isOnBoard(pos)) return [];
        const [startRow, startCol] = pos;
        const piece = this.rows[startRow][startCol];
        if (piece.color === 'null') return [];

        const candidates = piece.moveDirections();
        const legal = [];

        for (const [endRow, endCol] of candidates) {
            const captured = this.rows[endRow][endCol];
            this.rows[endRow][endCol] = piece;
            this.rows[startRow][startCol] = new NullPiece('null', this, [startRow, startCol]);
            piece.movePosition([endRow, endCol]);

            const leavesKingInCheck = this.check(piece.color);

            this.rows[startRow][startCol] = piece;
            piece.movePosition([startRow, startCol]);
            this.rows[endRow][endCol] = captured;

            if (!leavesKingInCheck) {
                legal.push([endRow, endCol]);
            }
        }

        return legal;
    }

    movePiece(startPos, endPos = []) {
        if (this.gameOver) return false;
        if (!this.isOnBoard(startPos) || !this.isOnBoard(endPos)) return false;

        const piece = this.rows[startPos[0]][startPos[1]];
        if (piece.color !== this.currentPlayer) return false;

        const legal = this.legalMoves(startPos);
        if (!this.includesPosition(legal, endPos)) return false;

        const target = this.rows[endPos[0]][endPos[1]];
        if (target.color !== 'null') {
            this.captured[target.color].push(target.symbol());
        }

        this.rows[endPos[0]][endPos[1]] = piece;
        this.rows[startPos[0]][startPos[1]] = new NullPiece('null', this, startPos);
        piece.movePosition(endPos);

        if (piece instanceof Pawn && (endPos[0] === 0 || endPos[0] === 7)) {
            this.promotion(endPos, Queen);
        }

        this.lastMove = { from: [...startPos], to: [...endPos] };
        this.changeCurrentPlayer();
        this.updateGameStatus();
        return true;
    }

    updateGameStatus() {
        if (this.checkmate(this.currentPlayer)) {
            this.gameOver = true;
            this.status = 'checkmate';
        } else if (this.stalemate(this.currentPlayer)) {
            this.gameOver = true;
            this.status = 'stalemate';
        } else if (this.check(this.currentPlayer)) {
            this.status = 'check';
        } else {
            this.status = 'playing';
        }
    }

    findKing(inputColor) {
        for (let i = 0; i < 8; i++) {
            for (let j = 0; j < 8; j++) {
                const piece = this.rows[i][j];
                if (piece instanceof King && piece.color === inputColor) {
                    return [i, j];
                }
            }
        }
        return null;
    }

    check(inputColor) {
        const kingPosition = this.findKing(inputColor);
        if (!kingPosition) return false;
        const oppColor = inputColor === 'white' ? 'black' : 'white';

        for (let i = 0; i < 8; i++) {
            for (let j = 0; j < 8; j++) {
                const piece = this.rows[i][j];
                if (
                    piece.color === oppColor &&
                    this.includesPosition(piece.moveDirections(), kingPosition)
                ) {
                    return true;
                }
            }
        }
        return false;
    }

    hasAnyLegalMoves(inputColor) {
        for (let i = 0; i < 8; i++) {
            for (let j = 0; j < 8; j++) {
                if (
                    this.rows[i][j].color === inputColor &&
                    this.legalMoves([i, j]).length > 0
                ) {
                    return true;
                }
            }
        }
        return false;
    }

    checkmate(inputColor) {
        return this.check(inputColor) && !this.hasAnyLegalMoves(inputColor);
    }

    stalemate(inputColor) {
        return !this.check(inputColor) && !this.hasAnyLegalMoves(inputColor);
    }

    isOnBoard(pos) {
        return (
            Array.isArray(pos) &&
            pos.length === 2 &&
            pos[0] >= 0 &&
            pos[0] < 8 &&
            pos[1] >= 0 &&
            pos[1] < 8
        );
    }

    isValidPosition(pos, color) {
        return this.isOnBoard(pos) && this.rows[pos[0]][pos[1]].color !== color;
    }

    promotion(pos, NewPiece) {
        const oldPiece = this.rows[pos[0]][pos[1]];
        this.rows[pos[0]][pos[1]] = new NewPiece(oldPiece.color, this, [...pos]);
    }

    includesPosition(positions, target) {
        return positions.some((pos) => this.areEqualArrays(pos, target));
    }

    areEqualArrays(arr1, arr2) {
        return (
            Array.isArray(arr1) &&
            Array.isArray(arr2) &&
            arr1.length === arr2.length &&
            arr1.every((val, idx) => val === arr2[idx])
        );
    }

    changeCurrentPlayer() {
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
    }
}

export default Board;
