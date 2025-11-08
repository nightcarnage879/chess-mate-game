// Inisialisasi papan catur
let board = [
    ['♜', '♞', '♝', '♛', '♚', '♝', '♞', '♜'],
    ['♟', '♟', '♟', '♟', '♟', '♟', '♟', '♟'],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['♙', '♙', '♙', '♙', '♙', '♙', '♙', '♙'],
    ['♖', '♘', '♗', '♕', '♔', '♗', '♘', '♖']
];

let castlingRights = {
    white: { kingside: true, queenside: true },
    black: { kingside: true, queenside: true }
};

let currentPlayer = 'white'; // 'white' (biru) atau 'black' (merah)
let selectedSquare = null;
let possibleMoves = [];
let gameOver = false;
let losingKing = null;
let isFlipped = false;
let isPromoting = false;
let promotingFromRow, promotingFromCol, promotingToRow, promotingToCol, promotingPlayer;

function renderBoard() {
    chessboard.innerHTML = '';
    const startRow = isFlipped ? 7 : 0;
    const endRow = isFlipped ? -1 : 8;
    const rowStep = isFlipped ? -1 : 1;
    const startCol = isFlipped ? 7 : 0;
    const endCol = isFlipped ? -1 : 8;
    const colStep = isFlipped ? -1 : 1;

    for (let visualRow = startRow; visualRow !== endRow; visualRow += rowStep) {
        for (let visualCol = startCol; visualCol !== endCol; visualCol += colStep) {
            const logicalRow = isFlipped ? 7 - visualRow : visualRow;
            const logicalCol = isFlipped ? 7 - visualCol : visualCol;

            const square = document.createElement('div');
            square.classList.add('square');
            square.classList.add((visualRow + visualCol) % 2 === 0 ? 'white' : 'black');
            square.dataset.row = visualRow;
            square.dataset.col = visualCol;
            const piece = board[logicalRow][logicalCol];
            square.textContent = piece;
            if (piece) {
                const whitePieces = ['♔', '♕', '♖', '♗', '♘', '♙'];
                if (whitePieces.includes(piece)) {
                    square.classList.add('white-piece');
                } else {
                    square.classList.add('black-piece');
                }
            }
            square.addEventListener('click', handleSquareClick);
            if (gameOver && logicalRow === losingKing.row && logicalCol === losingKing.col) {
                square.classList.add('checkmate');
            }
            chessboard.appendChild(square);
        }
    }
}

// Fungsi untuk menangani klik kotak
function handleSquareClick(event) {
    console.log('Square clicked: visualRow=' + event.target.dataset.row + ', visualCol=' + event.target.dataset.col);
    if (gameOver) return;

    const visualRow = parseInt(event.target.dataset.row);
    const visualCol = parseInt(event.target.dataset.col);
    const logicalRow = isFlipped ? 7 - visualRow : visualRow;
    const logicalCol = isFlipped ? 7 - visualCol : visualCol;
    const piece = board[logicalRow][logicalCol];
    console.log('Logical position: row=' + logicalRow + ', col=' + logicalCol + ', piece=' + piece + ', currentPlayer=' + currentPlayer);

    if (selectedSquare) {
        // Jika sudah ada yang dipilih, coba gerak
        if (possibleMoves.some(move => move.row === logicalRow && move.col === logicalCol)) {
            console.log('Executing move to ' + logicalRow + ',' + logicalCol);
            movePiece(selectedSquare.row, selectedSquare.col, logicalRow, logicalCol);
            selectedSquare = null;
            possibleMoves = [];
            switchTurn();
            // Check for check or checkmate
            if (isInCheck(currentPlayer)) {
                const checkmateMsg = document.getElementById('checkmate-message');
                if (checkmateMsg) {
                    if (isCheckmate(currentPlayer)) {
                        checkmateMsg.textContent = 'SKAKMAT';
                        gameOver = true;
                        losingKing = findKingPosition(currentPlayer);
                        // Permanent show on checkmate
                    } else {
                        checkmateMsg.textContent = 'SKAKMAT';
                        // Brief show on check
                        setTimeout(() => {
                            if (checkmateMsg && !gameOver) {
                                checkmateMsg.style.display = 'none';
                            }
                        }, 3000);
                    }
                    checkmateMsg.style.display = 'block';
                }
            }
            renderBoard();
        } else {
            // Batal pilih
            console.log('Invalid move or deselect');
            selectedSquare = null;
            possibleMoves = [];
            renderBoard();
        }
    } else {
        // Pilih bidak jika milik pemain saat ini
        if (piece && isPieceOfCurrentPlayer(piece)) {
            console.log('Selecting piece, possible moves: ' + getLegalMoves(logicalRow, logicalCol, currentPlayer).length);
            selectedSquare = { row: logicalRow, col: logicalCol };
            possibleMoves = getLegalMoves(logicalRow, logicalCol, currentPlayer);
            renderBoard();
            highlightMoves();
        } else {
            console.log('Cannot select: not current player piece');
        }
    }
}

function isPieceOfPlayer(piece, player) {
    const whitePieces = ['♔', '♕', '♖', '♗', '♘', '♙'];
    if (player === 'white') {
        return whitePieces.includes(piece);
    } else {
        return piece && !whitePieces.includes(piece);
    }
}

// Fungsi untuk cek apakah bidak milik pemain saat ini
function isPieceOfCurrentPlayer(piece) {
    return isPieceOfPlayer(piece, currentPlayer);
}

// Fungsi untuk mendapatkan gerakan mungkin (sederhana, tanpa cek blokir)
function getPossibleMoves(row, col, player) {
    const piece = board[row][col];
    const moves = [];

    switch (piece) {
        case '♙': // Pion putih
            if (row > 0 && !board[row - 1][col]) moves.push({ row: row - 1, col });
            if (row === 6 && !board[row - 2][col]) moves.push({ row: row - 2, col });
            if (row > 0 && col > 0 && board[row - 1][col - 1] && !isPieceOfPlayer(board[row - 1][col - 1], player)) moves.push({ row: row - 1, col: col - 1 });
            if (row > 0 && col < 7 && board[row - 1][col + 1] && !isPieceOfPlayer(board[row - 1][col + 1], player)) moves.push({ row: row - 1, col: col + 1 });
            break;
        case '♟': // Pion hitam
            if (row < 7 && !board[row + 1][col]) moves.push({ row: row + 1, col });
            if (row === 1 && !board[row + 2][col]) moves.push({ row: row + 2, col });
            if (row < 7 && col > 0 && board[row + 1][col - 1] && !isPieceOfPlayer(board[row + 1][col - 1], player)) moves.push({ row: row + 1, col: col - 1 });
            if (row < 7 && col < 7 && board[row + 1][col + 1] && !isPieceOfPlayer(board[row + 1][col + 1], player)) moves.push({ row: row + 1, col: col + 1 });
            break;
        case '♖': case '♜': // Benteng
            for (let i = row - 1; i >= 0; i--) {
                if (!board[i][col]) moves.push({ row: i, col });
                else if (!isPieceOfPlayer(board[i][col], player)) { moves.push({ row: i, col }); break; }
                else break;
            }
            for (let i = row + 1; i < 8; i++) {
                if (!board[i][col]) moves.push({ row: i, col });
                else if (!isPieceOfPlayer(board[i][col], player)) { moves.push({ row: i, col }); break; }
                else break;
            }
            for (let j = col - 1; j >= 0; j--) {
                if (!board[row][j]) moves.push({ row, col: j });
                else if (!isPieceOfPlayer(board[row][j], player)) { moves.push({ row, col: j }); break; }
                else break;
            }
            for (let j = col + 1; j < 8; j++) {
                if (!board[row][j]) moves.push({ row, col: j });
                else if (!isPieceOfPlayer(board[row][j], player)) { moves.push({ row, col: j }); break; }
                else break;
            }
            break;
        case '♗': case '♝': // Gajah
            for (let i = 1; row - i >= 0 && col - i >= 0; i++) {
                if (!board[row - i][col - i]) moves.push({ row: row - i, col: col - i });
                else if (!isPieceOfPlayer(board[row - i][col - i], player)) { moves.push({ row: row - i, col: col - i }); break; }
                else break;
            }
            for (let i = 1; row - i >= 0 && col + i < 8; i++) {
                if (!board[row - i][col + i]) moves.push({ row: row - i, col: col + i });
                else if (!isPieceOfPlayer(board[row - i][col + i], player)) { moves.push({ row: row - i, col: col + i }); break; }
                else break;
            }
            for (let i = 1; row + i < 8 && col - i >= 0; i++) {
                if (!board[row + i][col - i]) moves.push({ row: row + i, col: col - i });
                else if (!isPieceOfPlayer(board[row + i][col - i], player)) { moves.push({ row: row + i, col: col - i }); break; }
                else break;
            }
            for (let i = 1; row + i < 8 && col + i < 8; i++) {
                if (!board[row + i][col + i]) moves.push({ row: row + i, col: col + i });
                else if (!isPieceOfPlayer(board[row + i][col + i], player)) { moves.push({ row: row + i, col: col + i }); break; }
                else break;
            }
            break;
        case '♘': case '♞': // Kuda
            const knightMoves = [
                { r: row - 2, c: col - 1 }, { r: row - 2, c: col + 1 },
                { r: row - 1, c: col - 2 }, { r: row - 1, c: col + 2 },
                { r: row + 1, c: col - 2 }, { r: row + 1, c: col + 2 },
                { r: row + 2, c: col - 1 }, { r: row + 2, c: col + 1 }
            ];
            knightMoves.forEach(move => {
                if (move.r >= 0 && move.r < 8 && move.c >= 0 && move.c < 8) {
                    if (!board[move.r][move.c] || !isPieceOfPlayer(board[move.r][move.c], player)) {
                        moves.push({ row: move.r, col: move.c });
                    }
                }
            });
            break;
        case '♕': case '♛': // Ratu (kombinasi benteng dan gajah)
            // Benteng
            for (let i = row - 1; i >= 0; i--) {
                if (!board[i][col]) moves.push({ row: i, col });
                else if (!isPieceOfPlayer(board[i][col], player)) { moves.push({ row: i, col }); break; }
                else break;
            }
            for (let i = row + 1; i < 8; i++) {
                if (!board[i][col]) moves.push({ row: i, col });
                else if (!isPieceOfPlayer(board[i][col], player)) { moves.push({ row: i, col }); break; }
                else break;
            }
            for (let j = col - 1; j >= 0; j--) {
                if (!board[row][j]) moves.push({ row, col: j });
                else if (!isPieceOfPlayer(board[row][j], player)) { moves.push({ row, col: j }); break; }
                else break;
            }
            for (let j = col + 1; j < 8; j++) {
                if (!board[row][j]) moves.push({ row, col: j });
                else if (!isPieceOfPlayer(board[row][j], player)) { moves.push({ row, col: j }); break; }
                else break;
            }
            // Gajah
            for (let i = 1; row - i >= 0 && col - i >= 0; i++) {
                if (!board[row - i][col - i]) moves.push({ row: row - i, col: col - i });
                else if (!isPieceOfPlayer(board[row - i][col - i], player)) { moves.push({ row: row - i, col: col - i }); break; }
                else break;
            }
            for (let i = 1; row - i >= 0 && col + i < 8; i++) {
                if (!board[row - i][col + i]) moves.push({ row: row - i, col: col + i });
                else if (!isPieceOfPlayer(board[row - i][col + i], player)) { moves.push({ row: row - i, col: col + i }); break; }
                else break;
            }
            for (let i = 1; row + i < 8 && col - i >= 0; i++) {
                if (!board[row + i][col - i]) moves.push({ row: row + i, col: col - i });
                else if (!isPieceOfPlayer(board[row + i][col - i], player)) { moves.push({ row: row + i, col: col - i }); break; }
                else break;
            }
            for (let i = 1; row + i < 8 && col + i < 8; i++) {
                if (!board[row + i][col + i]) moves.push({ row: row + i, col: col + i });
                else if (!isPieceOfPlayer(board[row + i][col + i], player)) { moves.push({ row: row + i, col: col + i }); break; }
                else break;
            }
            break;
        case '♔': case '♚': // Raja
            const kingMoves = [
                { r: row - 1, c: col - 1 }, { r: row - 1, c: col }, { r: row - 1, c: col + 1 },
                { r: row, c: col - 1 }, { r: row, c: col + 1 },
                { r: row + 1, c: col - 1 }, { r: row + 1, c: col }, { r: row + 1, c: col + 1 }
            ];
            kingMoves.forEach(move => {
                if (move.r >= 0 && move.r < 8 && move.c >= 0 && move.c < 8) {
                    if (!board[move.r][move.c] || !isPieceOfPlayer(board[move.r][move.c], player)) {
                        moves.push({ row: move.r, col: move.c });
                    }
                }
            });
            break;
    }

    return moves;
}

// Fungsi untuk highlight gerakan
function highlightMoves() {
    const squares = document.querySelectorAll('.square');
    squares.forEach(square => {
        const visualRow = parseInt(square.dataset.row);
        const visualCol = parseInt(square.dataset.col);
        const logicalRow = isFlipped ? 7 - visualRow : visualRow;
        const logicalCol = isFlipped ? 7 - visualCol : visualCol;
        square.classList.remove('selected', 'highlight');
        if (selectedSquare && selectedSquare.row === logicalRow && selectedSquare.col === logicalCol) {
            square.classList.add('selected');
        } else if (possibleMoves.some(move => move.row === logicalRow && move.col === logicalCol)) {
            square.classList.add('highlight');
        }
    });
}

function getLegalMoves(row, col, player) {
    const piece = board[row][col];
    const rawMoves = getPossibleMoves(row, col, player);
    const legalMoves = [];

    // Filter normal moves
    for (let move of rawMoves) {
        const captured = board[move.row][move.col];
        board[move.row][move.col] = piece;
        board[row][col] = '';

        const inCheckAfter = isInCheck(player);

        // Restore
        board[row][col] = piece;
        board[move.row][move.col] = captured;

        if (!inCheckAfter) {
            legalMoves.push(move);
        }
    }

    // Add castling moves if applicable
    if ((piece === '♔' || piece === '♚') && col === 4 && row === (player === 'white' ? 7 : 0) && !isInCheck(player)) {
        const kingRow = row;
        const rights = castlingRights[player];

        // Kingside
        if (rights.kingside) {
            const rookCol = 7;
            const rookPiece = board[kingRow][rookCol];
            if (rookPiece === (player === 'white' ? '♖' : '♜') &&
                !board[kingRow][5] && !board[kingRow][6] &&
                !isSquareAttacked(kingRow, 5, player) && !isSquareAttacked(kingRow, 6, player)) {

                // Simulate kingside castling
                const kingToCol = 6;
                const rookToCol = 5;
                const capturedKing = board[kingRow][kingToCol];
                const capturedRook = board[kingRow][rookToCol];

                board[kingRow][kingToCol] = piece;
                board[kingRow][col] = '';
                board[kingRow][rookToCol] = rookPiece;
                board[kingRow][rookCol] = '';

                const inCheckAfter = isInCheck(player);

                // Restore
                board[kingRow][col] = piece;
                board[kingRow][kingToCol] = capturedKing;
                board[kingRow][rookCol] = rookPiece;
                board[kingRow][rookToCol] = capturedRook;

                if (!inCheckAfter) {
                    legalMoves.push({ row: kingRow, col: kingToCol, castling: 'kingside' });
                }
            }
        }

        // Queenside
        if (rights.queenside) {
            const rookCol = 0;
            const rookPiece = board[kingRow][rookCol];
            if (rookPiece === (player === 'white' ? '♖' : '♜') &&
                !board[kingRow][1] && !board[kingRow][2] && !board[kingRow][3] &&
                !isSquareAttacked(kingRow, 2, player) && !isSquareAttacked(kingRow, 3, player)) {

                // Simulate queenside castling
                const kingToCol = 2;
                const rookToCol = 3;
                const capturedKing = board[kingRow][kingToCol];
                const capturedRook = board[kingRow][rookToCol];

                board[kingRow][kingToCol] = piece;
                board[kingRow][col] = '';
                board[kingRow][rookToCol] = rookPiece;
                board[kingRow][rookCol] = '';

                const inCheckAfter = isInCheck(player);

                // Restore
                board[kingRow][col] = piece;
                board[kingRow][kingToCol] = capturedKing;
                board[kingRow][rookCol] = rookPiece;
                board[kingRow][rookToCol] = capturedRook;

                if (!inCheckAfter) {
                    legalMoves.push({ row: kingRow, col: kingToCol, castling: 'queenside' });
                }
            }
        }
    }

    return legalMoves;
}

function findKingPosition(player) {
    const king = player === 'white' ? '♔' : '♚';
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (board[r][c] === king) {
                return { row: r, col: c };
            }
        }
    }
    return null;
}

function isInCheck(player) {
    const opponent = player === 'white' ? 'black' : 'white';
    const kingPos = findKingPosition(player);
    if (!kingPos) return false;

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece && isPieceOfPlayer(piece, opponent)) {
                const attacks = getPossibleMoves(r, c, opponent);
                if (attacks.some(m => m.row === kingPos.row && m.col === kingPos.col)) {
                    return true;
                }
            }
        }
    }
    return false;
}

function isSquareAttacked(row, col, player) {
    const opponent = player === 'white' ? 'black' : 'white';
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece && isPieceOfPlayer(piece, opponent)) {
                const attacks = getPossibleMoves(r, c, opponent);
                if (attacks.some(m => m.row === row && m.col === col)) {
                    return true;
                }
            }
        }
    }
    return false;
}

function isCheckmate(player) {
    if (!isInCheck(player)) return false;

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece && isPieceOfPlayer(piece, player)) {
                const moves = getLegalMoves(r, c, player);
                for (let m of moves) {
                    // Simulate move
                    const captured = board[m.row][m.col];
                    board[m.row][m.col] = piece;
                    board[r][c] = '';

                    const stillInCheck = isInCheck(player);

                    // Restore
                    board[r][c] = piece;
                    board[m.row][m.col] = captured;

                    if (!stillInCheck) {
                        return false;
                    }
                }
            }
        }
    }
    return true;
}

// Fungsi untuk gerak bidak
function movePiece(fromRow, fromCol, toRow, toCol) {
    const piece = board[fromRow][fromCol];
    if ((piece === '♙' && toRow === 0) || (piece === '♟' && toRow === 7)) {
        // Promotion
        isPromoting = true;
        promotingFromRow = fromRow;
        promotingFromCol = fromCol;
        promotingToRow = toRow;
        promotingToCol = toCol;
        promotingPlayer = currentPlayer;
        showPromotionModal();
        return; // Don't complete move yet
    }

    // Check for castling
    if ((piece === '♔' || piece === '♚') && fromRow === toRow && Math.abs(toCol - fromCol) === 2) {
        const kingRow = fromRow;
        let rookFromCol, rookToCol;
        if (toCol > fromCol) { // kingside
            rookFromCol = 7;
            rookToCol = 5;
        } else { // queenside
            rookFromCol = 0;
            rookToCol = 3;
        }
        const rook = board[kingRow][rookFromCol];
        board[kingRow][rookToCol] = rook;
        board[kingRow][rookFromCol] = '';
    }

    // Normal move
    board[toRow][toCol] = piece;
    board[fromRow][fromCol] = '';

    // Update castling rights
    if (piece === '♔' || piece === '♚') {
        castlingRights[currentPlayer].kingside = false;
        castlingRights[currentPlayer].queenside = false;
    } else if ((piece === '♖' && currentPlayer === 'white') || (piece === '♜' && currentPlayer === 'black')) {
        const kingRow = currentPlayer === 'white' ? 7 : 0;
        if (fromRow === kingRow) {
            if (fromCol === 0) {
                castlingRights[currentPlayer].queenside = false;
            } else if (fromCol === 7) {
                castlingRights[currentPlayer].kingside = false;
            }
        }
    }
}

// Fungsi untuk ganti giliran
function switchTurn() {
    currentPlayer = currentPlayer === 'white' ? 'black' : 'white';
    checkGameEnd();
}

// Fungsi untuk cek akhir game
function checkGameEnd() {
    const opponent = currentPlayer;
    if (isInCheck(opponent)) {
    if (isCheckmate(opponent)) {
        // Checkmate
        const winner = opponent === 'white' ? 'Hitam' : 'Putih';
        const checkmateMsg = document.getElementById('checkmate-message');
        checkmateMsg.textContent = `${winner} Menang`;
        checkmateMsg.className = 'checkmate-message ' + (winner === 'Putih' ? 'white-win' : 'black-win');
        checkmateMsg.style.display = 'block';
        gameOver = true;
        losingKing = findKingPosition(opponent);
    } else {
        // Check (temporary)
        const checkmateMsg = document.getElementById('checkmate-message');
        checkmateMsg.textContent = 'SKAKMAT';
        checkmateMsg.className = 'checkmate-message';
        checkmateMsg.style.display = 'block';
        setTimeout(() => {
            if (checkmateMsg && !gameOver) {
                checkmateMsg.style.display = 'none';
            }
        }, 3000);
    }
    } else if (!hasLegalMoves(opponent)) {
        // Stalemate
        const checkmateMsg = document.getElementById('checkmate-message');
        checkmateMsg.textContent = 'Seri karena Stalemate';
        checkmateMsg.className = 'checkmate-message draw';
        checkmateMsg.style.display = 'block';
        gameOver = true;
    }
}

// Fungsi untuk cek apakah pemain memiliki gerakan legal
function hasLegalMoves(player) {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece && isPieceOfPlayer(piece, player)) {
                const moves = getLegalMoves(r, c, player);
                if (moves.length > 0) {
                    return true;
                }
            }
        }
    }
    return false;
}

// Fungsi untuk tampilkan modal promosi
function showPromotionModal() {
    const modal = document.getElementById('promotion-modal');
    const choices = document.querySelector('.promotion-choices');
    const buttons = choices.querySelectorAll('.promotion-btn');

    // Set piece colors based on promoting player
    buttons.forEach(btn => {
        btn.classList.remove('black-piece');
        if (promotingPlayer === 'black') {
            btn.classList.add('black-piece');
        }
    });

    modal.classList.add('active');
}

// Fungsi untuk selesai promosi
function completePromotion(piece) {
    board[promotingToRow][promotingToCol] = piece;
    board[promotingFromRow][promotingFromCol] = '';
    isPromoting = false;
    hidePromotionModal();
    switchTurn();
    renderBoard();
}

// Fungsi untuk sembunyi modal promosi
function hidePromotionModal() {
    const modal = document.getElementById('promotion-modal');
    modal.classList.remove('active');
}

const chessboard = document.getElementById('chessboard');

// Render papan awal
renderBoard();

// Sembunyikan loading screen setelah delay singkat untuk demo
setTimeout(() => {
    document.getElementById('loading-screen').style.display = 'none';
}, 2000);

const rotateButton = document.getElementById('rotate-board');

rotateButton.addEventListener('click', () => {
    isFlipped = !isFlipped;
    chessboard.classList.toggle('flipped', isFlipped);
    renderBoard();
});

// Music controls
const musicToggle = document.getElementById('music-toggle');
const bgMusic = document.getElementById('bg-music');

if (bgMusic && musicToggle) {
    bgMusic.volume = 0.3; // Set volume low
    let isPlaying = false;

    musicToggle.addEventListener('click', () => {
        if (isPlaying) {
            bgMusic.pause();
            musicToggle.classList.add('paused');
            isPlaying = false;
        } else {
            bgMusic.play().catch(e => console.log('Audio play failed:', e)); // Handle autoplay policy
            musicToggle.classList.remove('paused');
            isPlaying = true;
        }
    });

    // Optional: Start music after first user interaction (e.g., board click)
    // But toggle button handles it directly
}
