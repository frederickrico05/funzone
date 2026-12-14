import argparse
from asyncio import Transport
import asyncio
import json
import os
import socket
from dataclasses import dataclass, field
from pathlib import Path
from secrets import randbelow
from urllib.parse import urlsplit

from aiohttp import WSMsgType, web

from games.beat_circuit import Match as BeatCircuit
from games.bullseye import Match as Bullseye
from games.checkers import Match as Checkers
from games.chess_game import Match as Chess
from games.four_in_a_row import Match as FourInARow
from games.reversi import Match as Reversi
from games.meteor_hop import Match as MeteorHop
from games.stack_shift import Match as StackShift
from games.gem_hunt import Match as GemHunt
from games.maze_relay import Match as MazeRelay
from games.tile_takeover import Match as TileTakeover
from games.trail_clash import Match as TrailClash
from games.galaxy import Match as Galaxy
from games.retro_pingpong import Match as Pong
from games.signal_sprint import Match as SignalSprint

PUBLIC = Path(__file__).resolve().parent / "public"
GAMES = {
    game["id"]: game for game in json.loads((PUBLIC / "catalog.json").read_text())
}
MATCHES = {
    "chess": Chess, "checkers": Checkers, "reversi": Reversi, "four-in-a-row": FourInARow,
    "retro-pingpong": lambda players: Pong(), "galaxy": Galaxy, "signal-sprint": SignalSprint,
    "meteor-hop": MeteorHop, "beat-circuit": BeatCircuit, "stack-shift": StackShift,
    "bullseye": Bullseye, "trail-clash": TrailClash, "tile-takeover": TileTakeover, "gem-hunt": GemHunt, "maze-relay": MazeRelay,
}

def controller_urls(host, port):
    hostname = urlsplit(f"http://{host}").hostname
    addresses = []
    if hostname not in ("localhost", "127.0.0.1", "::1"):
        addresses.append(host)
    # A UDP connect selects the LAN interface without sending a packet.
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as route:
        try:
            route.connect(("192.0.2.1", 80))
            addresses.append(f"{route.getsockname()[0]}:{port}")
        except OSError:
            pass
    try:
        address = socket.gethostbyname(socket.gethostname())
        if not address.startswith("127."):
            addresses.append(f"{address}:{port}")
    except OSError:
        pass
    return [f"http://{address}/controller/" for address in dict.fromkeys(addresses or [host])]


@dataclass
class Seat:
    code: str
    room: "Room"
    number: int
    controller: web.WebSocketResponse | None = None
    direction: int = 0
    last_input: float = 0
    last_status: tuple | None = None


@dataclass(eq=False)
class Room:
    host: web.WebSocketResponse
    transport: Transport
    game: str
    match: object
    players: list[Seat] = field(default_factory=list)
    board_stamp: tuple | None = None

    @property
    def ready(self):
        return all(player.controller is not None for player in self.players)

    def pause(self):
        self.match.phase = "paused"
        for player in self.players:
            player.direction = 0


def create_app():
    app = web.Application()
    rooms = set()
    seats = {}
    connections = set()

    async def send_board(room):
        match = room.match
        connected = tuple(player.controller is not None for player in room.players)
        stamp = (match, match.phase, match.revision, connected)
        pending = [player for player in room.players if player.controller is not None and player.last_status != stamp]
        if room.board_stamp == stamp and not pending:
            return
        state = {
            "type": "state", "phase": match.phase, "score": match.score,
            "winner": match.winner, "connected": connected, **match.snapshot(),
        }
        if room.board_stamp != stamp and room.transport.get_write_buffer_size() < 32768:
            try:
                await room.host.send_json(state)
                room.board_stamp = stamp
            except ConnectionError:
                pass
        for player in pending:
            controller = player.controller
            if controller is None:
                continue
            try:
                await controller.send_json({**state, "type": "board"})
                if controller is player.controller:
                    player.last_status = stamp
            except ConnectionError:
                continue

    async def tick():
        loop = asyncio.get_running_loop()
        last_tick = loop.time()
        while True:
            await asyncio.sleep(1 / 60)
            now = loop.time()
            dt = min(now - last_tick, 1 / 30)
            last_tick = now
            for room in tuple(rooms):
                if GAMES[room.game]["controls"] == "board":
                    await send_board(room)
                    continue
                match = room.match
                match.step(
                    [seat.direction if now - seat.last_input < 0.5 else 0 for seat in room.players],
                    dt,
                )
                for player in room.players:
                    if player.controller is None:
                        continue
                    status = (match.phase, player.number - 1 in getattr(match, "locked", ()))
                    if status == player.last_status:
                        continue
                    try:
                        await player.controller.send_json({
                            "type": "phase", "phase": status[0], "locked": status[1],
                        })
                        player.last_status = status
                    except ConnectionError:
                        continue
                if room.transport.get_write_buffer_size() >= 32768:
                    continue
                try:
                    await room.host.send_json({
                        "type": "state", "phase": match.phase, "score": match.score,
                        "winner": match.winner, "connected": [seat.controller is not None for seat in room.players],
                        **match.snapshot(),
                    })
                except ConnectionError:
                    continue

    async def simulation(app):
        task = asyncio.create_task(tick())
        yield
        task.cancel()
        await asyncio.gather(task, return_exceptions=True)

    async def close_connections(app):
        await asyncio.gather(*(ws.close(code=1001) for ws in tuple(connections)))

    async def arcade(request):
        host = request.host
        if request.headers.get("Origin") != f"http://{host}":
            raise web.HTTPForbidden()
        transport = request.transport
        port = transport.get_extra_info("sockname")[1]
        ws = web.WebSocketResponse(heartbeat=5, timeout=2, max_msg_size=1024, compress=False)
        await ws.prepare(request)
        connections.add(ws)
        room = None
        seat = None

        try:
            async for message in ws:
                if message.type != WSMsgType.TEXT:
                    continue
                try:
                    command = message.json()
                except ValueError:
                    continue
                if not isinstance(command, dict):
                    continue
                action = command.get("type")

                if seat is not None:
                    match = seat.room.match
                    if match.phase != "playing":
                        continue
                    controls = GAMES[seat.room.game]["controls"]
                    if controls == "board":
                        if action == "move":
                            match.play(seat.number - 1, command.get("index"), command.get("revision"))
                        continue
                    direction = command.get("direction")
                    allowed = (-2, -1, 0, 1, 2) if controls == "grid" else (-1, 0, 1)
                    if action == "input" and type(direction) is int and direction in allowed:
                        seat.direction = direction
                        seat.last_input = asyncio.get_running_loop().time()
                    if action == "tap" and controls in ("tap", "aim"):
                        match.press(seat.number - 1)
                    continue

                if room is not None:
                    if action == "pause" and room.match.phase == "playing":
                        room.pause()
                    if action == "start" and room.ready and room.match.phase != "playing":
                        if room.match.phase == "finished":
                            room.match = MATCHES[room.game](len(room.players))
                        room.match.phase = "playing"
                    continue

                if action == "host":
                    game_id = command.get("game")
                    game = GAMES.get(game_id) if isinstance(game_id, str) else None
                    if game is None or len(rooms) >= 32:
                        reason = "unavailable" if game is None else "arcadeFull"
                        await ws.send_json({"type": "error", "reason": reason})
                        continue
                    minimum, maximum = game["players"]
                    players = command.get("players", minimum)
                    if type(players) is not int or not minimum <= players <= maximum:
                        await ws.send_json({"type": "error", "reason": "badPlayerCount"})
                        continue
                    room = Room(ws, transport, game_id, MATCHES[game_id](players))
                    for number in range(1, players + 1):
                        while (code := str(100000 + randbelow(900000))) in seats:
                            pass
                        player = Seat(code, room, number)
                        seats[code] = player
                        room.players.append(player)
                    rooms.add(room)
                    await ws.send_json({
                        "type": "room",
                        "urls": controller_urls(host, port),
                        "codes": [player.code for player in room.players],
                    })

                if action == "join":
                    code = command.get("code")
                    player = seats.get(code) if isinstance(code, str) else None
                    if player is None:
                        await ws.send_json({
                            "type": "error",
                            "reason": "codeMissing",
                        })
                    elif player.controller is not None:
                        await ws.send_json({
                            "type": "error",
                            "reason": "occupied",
                        })
                    else:
                        seat = player
                        seat.controller = ws
                        seat.direction = 0
                        seat.last_status = None
                        await ws.send_json({
                            "type": "joined", "player": seat.number, "game": seat.room.game,
                            "phase": seat.room.match.phase,
                        })
        except ConnectionError:
            pass
        finally:
            connections.discard(ws)
            if seat is not None:
                seat.controller = None
                seat.direction = 0
                if seat.room.match.phase == "playing":
                    seat.room.pause()
            if room is not None:
                rooms.discard(room)
                for player in room.players:
                    del seats[player.code]
                # Phone connections must close even if the host request is cancelled.
                await asyncio.shield(asyncio.gather(*(
                    player.controller.close(code=4000, message=b"Room closed")
                    for player in room.players if player.controller is not None
                )))

        return ws

    async def page(request):
        path = request.path
        if path.startswith("/games/"):
            return web.FileResponse(PUBLIC / "play.html")
        return web.FileResponse(PUBLIC / path.lstrip("/") / "index.html")

    async def add_slash(request):
        raise web.HTTPPermanentRedirect(f"{request.path}/")

    app.cleanup_ctx.append(simulation)
    app.on_shutdown.append(close_connections)
    app.router.add_get("/arcade", arcade)
    app.router.add_get("/", page)
    for route in ("/controller", *(f"/games/{game}" for game in GAMES)):
        app.router.add_get(route, add_slash)
        app.router.add_get(f"{route}/", page)
    app.router.add_static("/", PUBLIC)
    return app


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run the Funzone arcade on your local network.")
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "3000")))
    options = parser.parse_args()
    if not 1 <= options.port <= 65535:
        parser.error("port must be between 1 and 65535")

    def show_addresses(_):
        host = f"localhost:{options.port}"
        print(f"Shared screen  http://{host}", flush=True)
        for url in controller_urls(host, options.port):
            print(f"Controllers    {url}", flush=True)

    web.run_app(create_app(), host="0.0.0.0", port=options.port, print=show_addresses)
