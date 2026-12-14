# Madj Game

A two-player board game built with HTML, CSS, and vanilla JavaScript where Black and White compete to build the longest consecutive line of pieces.

## How to Play

1. Open `index.html` in a browser.
2. Enter a grid size when prompted (minimum 3; defaults to 6 if left blank or set too low).
3. A random draw decides which player goes first — an alert announces the starting player.
4. Players take turns clicking empty cells to place their piece (Black or White).
5. **Placement rule:** a piece may only be placed adjacent (including diagonally) to an already-occupied cell.
6. **Winning condition:** be the first to form a consecutive line of pieces equal to the grid size — horizontally, vertically, or diagonally.
7. If the board fills up with no winner, the player with the longest line wins. A tie is declared on equal longest lines.

### Forfeit

Press **Space** at any time to forfeit. The other player is immediately declared the winner.

## Scoring

Each player's score reflects the length of their longest consecutive line so far. Scores update live below the board.

## Project Structure

```
madjGame/
├── index.html               # Game markup
├── style.css                # Styles and animations
├── script.js                # Game logic
├── Success factors-amico.png  # Winner screen illustration
└── Creative writing-pana.png  # Asset
```

## Running the Game

No build step or server required — just open `index.html` directly in any modern browser.