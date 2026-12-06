import Piece from './piece';

class Pawn extends Piece {
    constructor(color, board, position) {
        super(color, board, position);
        this.status = false;

        this.moveDirections = this.moveDirections.bind(this);
        this.direction = this.direction.bind(this);
        this.atStart = this.atStart.bind(this);
        this.forwardDirections = this.forwardDirections.bind(this);
        this.sideSteps = this.sideSteps.bind(this);
    }

    symbol() {
        return this.color === 'white' ? './assets/pw.svg' : './assets/pb.svg';
    }

    moveDirections() {
        const allMoves = [];
        const oneStep = this.forwardDirections();

        if (oneStep.length > 0) {
            allMoves.push(oneStep);
            if (this.atStart()) {
                const twoStep = [oneStep[0] + this.direction(), oneStep[1]];
                if (this.board.isEmpty(twoStep)) {
                    allMoves.push(twoStep);
                }
            }
        }

        const diagonalMoves = this.sideSteps();
        for (let i = 0; i < diagonalMoves.length; i++) {
            allMoves.push(diagonalMoves[i]);
        }

        return allMoves;
    }

    direction() {
        return this.color === 'white' ? -1 : 1;
    }

    atStart() {
        return (this.color === 'white' ? 6 : 1) === this.position[0];
    }

    forwardDirections() {
        const oneStep = [this.position[0] + this.direction(), this.position[1]];
        if (this.board.isEmpty(oneStep)) {
            return oneStep;
        }
        return [];
    }

    sideSteps() {
        const oppositeColor = this.color === 'white' ? 'black' : 'white';
        const forwardRow = this.position[0] + this.direction();
        const steps = [];
        const candidateCols = [this.position[1] - 1, this.position[1] + 1];

        for (const col of candidateCols) {
            const coord = [forwardRow, col];
            if (
                this.board.isOnBoard(coord) &&
                this.board.rows[coord[0]][coord[1]].color === oppositeColor
            ) {
                steps.push(coord);
            }
        }

        return steps;
    }
}

export default Pawn;
