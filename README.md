# Funzone Arcade

https://funzone.fredrico.dev

Funzone is a local multiplayer arcade with one big screen and a phone for each player. The portal, shared screen, and controllers are available in English, 简体中文, and Bahasa Indonesia.

| Game | Players | Goal |
| --- | --- | --- |
| Chess | 2 | Checkmate the other king |
| Checkers | 2 | Capture the other pieces or block their moves |
| Reversi | 2 | Finish with the most discs |
| Four in a Row | 2 | Connect four discs in any direction |
| Retro Ping Pong | 2 | Return the ball and score seven points |
| Galaxy | 2–4 | Catch stars, dodge rocks, and score eight points |
| Signal Sprint | 2–4 | Tap at the start signal and win five rounds |
| Meteor Hop | 2–4 | Jump over the most meteors |
| Beat Circuit | 2–4 | Hit the center on sixteen beats |
| Stack Shift | 2–4 | Stack seven moving blocks |
| Trail Clash | 2–4 | Outlast the other riders without crossing a trail |
| Tile Takeover | 2–4 | Claim the most tiles before time runs out |
| Gem Hunt | 2–4 | Race for seven gems in a shared arena |
| Maze Relay | 2–4 | Steer through five checkpoints in order |
| Bullseye | 2–4 | Aim at a moving target and score ten points |

## Run the arcade

Install Python 3.11 or later, then run these commands in the project folder.

```sh
python -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python server.py
```

On Windows, use `py -m venv .venv`, then run the last two commands with `.venv\Scripts\python.exe`. The default port is 3000. Use `server.py --port 3088` with the same Python command to choose a different port.

1. Open `http://localhost:3000` on the shared screen and choose a game. If the game offers a player count, select it before opening the room.
2. Connect the phones to the same Wi-Fi. On each phone, open the full controller address shown on screen and enter the code for that player's seat.
3. Select **Start match**. The shared screen can pause or resume any game. A disconnected controller pauses the match automatically. Rejoin using the same code, then resume from the shared screen.

If a phone cannot reach Funzone, check that the computer's firewall allows the chosen port and that the Wi-Fi allows devices to communicate. If the host has multiple network interfaces, open the portal using its Wi-Fi IP address so that address appears first. Use a trusted network.

## Board games

Play moves directly on your phone. Chess supports castling, en passant, and choice of promotion. Threefold repetition and the fifty-move rule end the match automatically. Checkers uses English draughts rules, including mandatory jumps and continuing captures with the same piece. Reversi passes the turn automatically if that player has no legal move.

## Tech stack

- Python and aiohttp serve the portal, run the game rules, and pair phones over WebSockets.
- HTML, CSS, and browser JavaScript render the portal, Canvas games, and controller UI. Animations respect the device's reduced-motion setting.
- [Chessnut](https://github.com/cgearhart/Chessnut) validates chess moves on the server.
- To add a game in your fork, give it a Python rules module under `games/`, a Canvas renderer under `public/games/`, and an entry in `public/catalog.json`. Register the rules in `server.py` and use a shared lane or grid renderer, or register a custom renderer in `public/play.js`. Add the display strings in `public/language.js`.

Run `.venv/bin/python -m unittest discover -s test -v` to test game rules, pairing, pause, and reconnect.

## Repository contributions

Fork `frederickrico05/funzone` and push changes to your own copy. The upstream owner manages releases and additions to the upstream catalog. Keep write access owner-only through GitHub **Settings → Collaborators & teams** and review **Deploy keys**, write-enabled GitHub Apps, and Actions workflow permissions. Forking a public repository is independent of upstream write access.
