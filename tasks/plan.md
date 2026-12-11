# Funzone implementation plan

Funzone runs on a computer connected to the shared screen. Players open the controller page on phones connected to the same local network. Each phone enters the six-digit code for its seat.

## Tech stack and architecture

- **Python 3.11+ and aiohttp** run rooms and the game loop on the host computer. Pygame experience transfers to the Python update loop, collision checks, and scoring.
- **HTML, CSS, JavaScript, and Canvas 2D** render the arcade and court in the browser. Phones send button input over WebSockets and need no installed app. Pygame renders into a desktop window, so the court renderer lives in the browser.
- Download the server dependency once. A match uses the local network and can run offline after setup.

- Keep one repository and one LAN server. The portal owns the game catalog, room lifecycle, seat pairing, and WebSocket connections. Keep each game's rules and display in its own directory under `games/` and `public/games/` respectively.
- The host screen creates a room and displays a controller address and one code per seat. The server assigns the seat by code, accepts input from its connected phone, advances the match, and sends game state to the shared screen.
- Rooms live in memory and close when the host screen leaves. The first game uses two seats. Future games declare their seat count in the catalog and can give their controllers a different layout.
- Revisit repository boundaries if a game needs an independent deployment or release schedule.

## Build order

1. **Arcade portal.** Show available and planned games and expose a direct link to the phone controller. Verify the catalog and routes at desktop and phone sizes.
2. **LAN pairing.** Open a room and display the controller URL and separate seat codes. Check invalid codes, occupied seats, distinct rooms, and phone reconnects before testing gameplay.
3. **Retro Ping Pong.** Add a shared court, hold-to-move phone controls, paddle rebounds, first-to-seven scoring, and rematches. Pause when a controller leaves and resume from the host after it returns.
4. **Galaxy.** Add an original space arcade game, starting with two to four players, once the first game is playable on real devices. Use it to validate room sizes above two and a different controller layout.

## LAN playtest

On the same Wi-Fi, open Funzone on the shared screen and join from two phones. Check touch release, backgrounding and reconnect, a completed match, and a rematch. Try the Wi-Fi network's main SSID if guest Wi-Fi isolates devices.

## Multiplayer portal expansion

The catalog lists game rules and source files for each playable game. Keep room creation, controller pairing, and pause in one shared flow. Galaxy and Signal Sprint use configurable two-to-four-player rooms. All pages share a language selector for English, Simplified Chinese, and Indonesian.

Before releasing, check touch release during slides and interruptions, pause and resume in every game, four-player room creation, and locale switching without reopening an active room. Upstream write access is managed through GitHub. Other players can modify their own forks.
