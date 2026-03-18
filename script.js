// Initialize the grid
const gridSize = 9;
let grid = Array(9).fill(null).map(() => Array(9).fill(0));
let originalGrid = Array(9).fill(null).map(() => Array(9).fill(0));
let isSolving = false;

// Create the sudoku grid
function createGrid() {
    const sudokuGrid = document.getElementById('sudokuGrid');
    sudokuGrid.innerHTML = '';

    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            const cell = document.createElement('input');
            cell.type = 'text';
            cell.className = 'sudoku-cell';
            cell.id = `cell-${i}-${j}`;
            cell.maxLength = '1';
            cell.inputMode = 'numeric';

            cell.addEventListener('input', (e) => handleInput(e, i, j));
            cell.addEventListener('keydown', (e) => handleKeyDown(e, i, j));

            sudokuGrid.appendChild(cell);
        }
    }
}

function handleInput(e, row, col) {
    const value = e.target.value;

    // Only allow numbers 1-9
    if (value && (isNaN(value) || value < 1 || value > 9)) {
        e.target.value = '';
        return;
    }

    grid[row][col] = value ? parseInt(value) : 0;
    validateInput();
}

function handleKeyDown(e, row, col) {
    if (e.key === 'ArrowUp' && row > 0) {
        document.getElementById(`cell-${row - 1}-${col}`).focus();
    } else if (e.key === 'ArrowDown' && row < 8) {
        document.getElementById(`cell-${row + 1}-${col}`).focus();
    } else if (e.key === 'ArrowLeft' && col > 0) {
        document.getElementById(`cell-${row}-${col - 1}`).focus();
    } else if (e.key === 'ArrowRight' && col < 8) {
        document.getElementById(`cell-${row}-${col + 1}`).focus();
    }
}

function validateInput() {
    clearConflicts();
    let hasConflict = false;

    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (grid[i][j] !== 0) {
                if (hasConflictAt(i, j)) {
                    markConflict(i, j);
                    hasConflict = true;
                }
            }
        }
    }

    if (hasConflict) {
        showMessage('Invalid input: Duplicate numbers found!', 'error');
    }
}

function hasConflictAt(row, col) {
    const num = grid[row][col];

    // Check row
    for (let j = 0; j < 9; j++) {
        if (j !== col && grid[row][j] === num) return true;
    }

    // Check column
    for (let i = 0; i < 9; i++) {
        if (i !== row && grid[i][col] === num) return true;
    }

    // Check 3x3 box
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let i = boxRow; i < boxRow + 3; i++) {
        for (let j = boxCol; j < boxCol + 3; j++) {
            if ((i !== row || j !== col) && grid[i][j] === num) return true;
        }
    }

    return false;
}

function markConflict(row, col) {
    document.getElementById(`cell-${row}-${col}`).classList.add('conflict');
}

function clearConflicts() {
    document.querySelectorAll('.sudoku-cell').forEach(cell => {
        cell.classList.remove('conflict');
    });
}

function isValid(row, col, num) {
    // Check row
    for (let j = 0; j < 9; j++) {
        if (grid[row][j] === num) return false;
    }

    // Check column
    for (let i = 0; i < 9; i++) {
        if (grid[i][col] === num) return false;
    }

    // Check 3x3 box
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let i = boxRow; i < boxRow + 3; i++) {
        for (let j = boxCol; j < boxCol + 3; j++) {
            if (grid[i][j] === num) return false;
        }
    }

    return true;
}

function solve() {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (grid[i][j] === 0) {
                for (let num = 1; num <= 9; num++) {
                    if (isValid(i, j, num)) {
                        grid[i][j] = num;

                        if (solve()) {
                            return true;
                        }

                        grid[i][j] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

function solveSudoku() {
    if (isSolving) return;

    // Validate initial grid
    clearConflicts();
    let hasError = false;

    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (grid[i][j] !== 0 && hasConflictAt(i, j)) {
                markConflict(i, j);
                hasError = true;
            }
        }
    }

    if (hasError) {
        showMessage('Invalid input: Provided sudoku configuration has conflicts!', 'error');
        return;
    }

    isSolving = true;
    document.querySelector('.btn-solve').disabled = true;

    try {
        // Create a copy of the grid for solving
        let solvingGrid = grid.map(row => [...row]);
        let solved = false;

        // Solve the grid
        function solveWithCopy(gridCopy) {
            for (let i = 0; i < 9; i++) {
                for (let j = 0; j < 9; j++) {
                    if (gridCopy[i][j] === 0) {
                        for (let num = 1; num <= 9; num++) {
                            // Check if valid in the copy
                            let valid = true;
                            
                            // Check row
                            for (let k = 0; k < 9; k++) {
                                if (gridCopy[i][k] === num) valid = false;
                            }
                            
                            // Check column
                            if (valid) {
                                for (let k = 0; k < 9; k++) {
                                    if (gridCopy[k][j] === num) valid = false;
                                }
                            }
                            
                            // Check 3x3 box
                            if (valid) {
                                const boxRow = Math.floor(i / 3) * 3;
                                const boxCol = Math.floor(j / 3) * 3;
                                for (let x = boxRow; x < boxRow + 3; x++) {
                                    for (let y = boxCol; y < boxCol + 3; y++) {
                                        if (gridCopy[x][y] === num) valid = false;
                                    }
                                }
                            }
                            
                            if (valid) {
                                gridCopy[i][j] = num;
                                if (solveWithCopy(gridCopy)) {
                                    return true;
                                }
                                gridCopy[i][j] = 0;
                            }
                        }
                        return false;
                    }
                }
            }
            return true;
        }

        if (solveWithCopy(solvingGrid)) {
            // Update the grid with solved values
            for (let i = 0; i < 9; i++) {
                for (let j = 0; j < 9; j++) {
                    if (grid[i][j] === 0) {
                        grid[i][j] = solvingGrid[i][j];
                        const cell = document.getElementById(`cell-${i}-${j}`);
                        cell.value = solvingGrid[i][j];
                        cell.classList.add('solved');
                    }
                }
            }
            showMessage('Solved successfully!', 'success');
        } else {
            showMessage('Invalid input: No solution exists for this sudoku!', 'error');
        }
    } finally {
        isSolving = false;
        document.querySelector('.btn-solve').disabled = false;
    }
}

function loadExample() {
    clearGrid();
    const example = [
        [5, 3, 0, 0, 7, 0, 0, 0, 0],
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9]
    ];

    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            grid[i][j] = example[i][j];
            originalGrid[i][j] = example[i][j];
            const cell = document.getElementById(`cell-${i}-${j}`);
            if (example[i][j] !== 0) {
                cell.value = example[i][j];
                cell.classList.add('given');
                cell.readOnly = true;
            }
        }
    }

    showMessage('Example puzzle loaded!', 'info');
}

function clearGrid() {
    grid = Array(9).fill(null).map(() => Array(9).fill(0));
    originalGrid = Array(9).fill(null).map(() => Array(9).fill(0));

    document.querySelectorAll('.sudoku-cell').forEach(cell => {
        cell.value = '';
        cell.classList.remove('given', 'conflict', 'solving', 'solved');
        cell.readOnly = false;
    });

    closeMessage();
}

function showMessage(text, type) {
    const messageEl = document.getElementById('message');
    const messageText = document.getElementById('messageText');
    messageEl.className = `message show ${type}`;
    messageText.textContent = text;

    setTimeout(() => {
        if (messageEl.classList.contains('show')) {
            closeMessage();
        }
    }, 4000);
}

function closeMessage() {
    const messageEl = document.getElementById('message');
    messageEl.classList.remove('show');
}

// Initialize on load
createGrid();
