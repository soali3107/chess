export function allMoves(moves, position, board) {
    const possibleMoves = [];
    const pieceColor = board.rows[position[0]][position[1]].color;

    for (let i = 0; i < moves.length; i++) {
        const [dx, dy] = moves[i];
        const newPosition = [position[0] + dx, position[1] + dy];
        if (board.isValidPosition(newPosition, pieceColor)) {
            possibleMoves.push(newPosition);
        }
    }
    return possibleMoves;
}
