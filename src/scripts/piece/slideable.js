export const AxialDirections = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const DiagonalDirections = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
Object.freeze(AxialDirections);
Object.freeze(DiagonalDirections);

export function moves(directionalArray, position, board) {
    const allMoves = [];
    for (let i = 0; i < directionalArray.length; i++) {
        const [dx, dy] = directionalArray[i];
        allMoves.push(...growingMoves(dx, dy, position, board));
    }
    return allMoves;
}

export function growingMoves(dx, dy, position, board) {
    const oneDirectionalMoves = [];
    const pieceColor = board.rows[position[0]][position[1]].color;
    let currentPosition = [position[0] + dx, position[1] + dy];

    while (board.isValidPosition(currentPosition, pieceColor)) {
        const targetColor = board.rows[currentPosition[0]][currentPosition[1]].color;
        oneDirectionalMoves.push(currentPosition);
        if (targetColor === 'white' || targetColor === 'black') {
            break;
        }
        currentPosition = [currentPosition[0] + dx, currentPosition[1] + dy];
    }
    return oneDirectionalMoves;
}
