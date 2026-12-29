# Postgame user guide

Postgame reviews your chess games for free. It rates every move, shows what you should have played, and explains why. It works with games from Chess.com and with any standard game you paste in.

**Contents**

1. [Quick start](#quick-start)
2. [Finding a game](#finding-a-game)
3. [Reading a review](#reading-a-review)
4. [What the move ratings mean](#what-the-move-ratings-mean)
5. [Practising your mistakes](#practising-your-mistakes)
6. [Exploring your own ideas](#exploring-your-own-ideas)
7. [Finding patterns across your games](#finding-patterns-across-your-games)
8. [Sharing a position](#sharing-a-position)
9. [Settings](#settings)
10. [Installing it as an app](#installing-it-as-an-app)
11. [Keyboard shortcuts](#keyboard-shortcuts)
12. [Privacy and saved data](#privacy-and-saved-data)
13. [Limits](#limits)
14. [Troubleshooting](#troubleshooting)
15. [Running it yourself](#running-it-yourself)

## Quick start

1. Type your Chess.com username and press **Find games**. You don't need a password.
2. Pick a game from the list.
3. Wait for the analysis, usually under a minute.
4. Press **Start review**, then step through the game with the arrow buttons.

No Chess.com account? Press **See this example review** on the first page.

## Finding a game

**From Chess.com.** The list shows your newest month first. Each game shows:

- whether you won, lost or drew
- a small square with the colour you played
- your opponent and their rating
- the opening, game speed and date
- Chess.com's own accuracy score, if it has one
- **Reviewed**, if you have already reviewed it here

Use the month menu for older games and **Show more** for the rest of the month. **Sync games** checks for games you have just finished. Chess.com can take a while to list a new game, so try again later if it is missing.

The app remembers the last username and loads its games on your next visit.

**From a PGN.** Open **Or paste a PGN**, paste the game's text and press **Review this game**. PGN is the standard text format for chess games, and most chess sites can export it. Pasted games are shown from White's side; press **Flip** to turn the board.

## Reading a review

![A review showing the board, the rating of a move and the reason for it](docs/review.png)

**The summary** comes first: both players' accuracy and how many moves of each rating they made. If the game has clock times, it also says how many weak moves were rushed or made in time trouble. Press **«** at any time to come back to it.

**The board** shows the last move in the colour of its rating, with a badge. A green arrow shows the engine's choice when it was different.

**The bar beside the board** shows who is ahead. The more white it has, the better for White.

**The coach card** explains the current move:

- the rating and the evaluation. `+1.5` means White is ahead by about a pawn and a half, `-1.5` means Black is. `M3` means White can force checkmate in 3 moves, `-M3` means Black can
- for weak moves, how much the player's winning chances dropped
- how long the move took and how much time was left
- why the move is good or bad
- what was better, and why
- the moves that could follow. Select any of them to see it on the board, then press **Back to the game**

**Next key moment** jumps to the next weak, great or brilliant move.

**The graph** shows White's winning chances through the game. Click it to jump to that point. Dots mark the most important moves.

**The move list** shows every move with its rating. Click one to go there.

## What the move ratings mean

Most ratings depend on how much a move lowers your chance of winning.

| Icon | Rating | Meaning |
|---|---|---|
| `!!` | Brilliant | A sacrifice that works |
| `!` | Great | The only strong move in the position |
| `★` | Best | The engine's first choice |
| `✓✓` | Excellent | Loses 2% or less |
| `✓` | Good | Loses 2 to 5% |
| `≡` | Book | A well-known opening move |
| `→` | Forced | The only legal move |
| `?!` | Inaccuracy | Loses 5 to 10% |
| `?` | Mistake | Loses 10 to 20% |
| `✕` | Miss | Fails to punish the opponent's mistake |
| `??` | Blunder | Loses more than 20% |

**Accuracy** is a score out of 100 for the whole game. It is tuned to be close to Chess.com's, but it won't be identical: in testing it was about 6 points away on average. Move ratings can differ too, because Chess.com doesn't publish its full method.

## Practising your mistakes

Press **Practise White's mistakes** (or Black's, if you played Black) on the summary, or **Try it yourself** on any weak move.

The board goes back to the position before the mistake, and you look for something better. Drag a piece, tap it and then its square, or type the move. The engine checks your answer, so any strong move counts, not only its first choice. If you're wrong, you see the reply that refutes your move. You can then try again or press **Show the answer**.

Practice covers mistakes, misses and blunders. It includes inaccuracies only if there is nothing worse.

## Exploring your own ideas

![Exploring: a move tried on the board, with the engine's verdict](docs/explore.png)

Ask "what if I had played this?" at any point in a finished review. Move any piece for the side to move, or press **Explore from here**.

- The engine rates your move and explains it
- Keep playing moves for both sides to follow a line as far as you like
- **Play the engine's move** shows its best reply
- **Undo** takes back a move, and **Back to the game** returns to where you were

On the board, pawns always promote to a queen. For another piece, type the move, for example `a8=N`.

## Finding patterns across your games

Open the **Patterns** tab above your game list. Choose 10 or 20 games and a game speed, then press **Find my patterns**. You get:

- **what to work on first**, with a tip
- **what keeps costing you**: types of mistake, ordered by how much they hurt. The buttons open real examples from your games
- **when it happens**: your accuracy in the opening, middlegame and endgame, and how many weak moves were rushed or made in time trouble
- **your openings**: score and accuracy for each one you played more than once

Games you haven't reviewed can take up to a minute each, so the first run may take 10 to 20 minutes. Leave the page open while it works. **Stop and show results** uses the games finished so far. Reviewed games are saved, so later runs are much faster.

## Sharing a position

Press **Share this position** below the move list. On a computer the link is copied; on a phone the share menu opens. The link opens the same game at the same move.

Whoever opens it waits for their own device to analyse the game. Links to Chess.com games contain the username and game number. Links to pasted games contain the game itself, including the players' names.

## Settings

Press **Settings** at the top of any page.

| Setting | Choices |
|---|---|
| Theme | Same as device, Light, Dark |
| Board | Slate, Wood, Green, High contrast |
| Move sounds | On or off |

## Installing it as an app

This works once the site is online, or on your own computer.

- **Chrome or Edge on a computer:** use the install icon in the address bar
- **Android:** open the browser menu and choose **Install app** or **Add to Home screen**
- **iPhone or iPad:** press Share, then **Add to Home Screen**

After the first visit and first review, the app also opens without internet. You can analyse pasted games offline, but loading games from Chess.com needs a connection.

## Keyboard shortcuts

| Key | Action |
|---|---|
| `→` | Next move |
| `←` | Previous move, or undo while exploring |
| `Home` | Start of the game and summary |
| `End` | Last move |

When practising or exploring you can type moves, for example `Nf3`, `exd5`, `O-O` or `e8=Q`.

## Privacy and saved data

- The analysis runs on your device. There is no account and no tracking.
- The app contacts Chess.com only to read public games.
- Your last username, settings and latest 100 reviews are saved in your browser. They don't move to other devices, and clearing the browser's site data removes them.

## Limits

- Standard chess only. Chess960 and other variants are not supported.
- The explanations are written by rules, not by a person. They are clearest for tactics such as unprotected pieces, forks, pins and checkmates. Subtle positional moves sometimes get only a general reason.
- The engine is a smaller version of Stockfish. It is far stronger than any human, but can prefer different moves from Chess.com's engine.
- It needs a fairly recent browser, from about 2024 or newer.

## Troubleshooting

| Problem | What to do |
|---|---|
| "No player with that username" | Check the spelling. Use the username, not the display name. |
| Chess.com can't be reached | Wait a minute and try again, or paste the game's PGN. |
| A new game is missing | Press **Sync games** again later, or paste its PGN. |
| "That game could not be read" | Paste the whole PGN and check that it is a standard chess game. |
| The analysis is slow | Close other heavy tabs, and on a laptop plug in the charger. |
| The engine could not start | Reload the page, then try updating the browser or using another one. |
| No sound | Check **Settings**, then your device's volume. |
| Reviews aren't remembered | The browser may be blocking site storage, or you may be in a private window. |

## Running it yourself

You need [Node.js](https://nodejs.org) 22 or newer.

```
npm install
npm run dev
```

Open the address it prints. To put the site online, see [README.md](README.md).
