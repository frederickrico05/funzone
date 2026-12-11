import asyncio
import unittest

from aiohttp import WSMsgType
from aiohttp.test_utils import TestClient, TestServer

from games.galaxy import Match as Galaxy
from games.signal_sprint import Match as SignalSprint
from games.retro_pingpong import BALL_RADIUS, HEIGHT, PADDLE, WIDTH, WIN_SCORE, Match
from server import create_app


class MatchTests(unittest.TestCase):
    def test_move_and_bounce(self):
        match = Match(phase="playing", paddles=[119, 220])
        match.step([1, -1], 1 / 60)
        self.assertGreater(match.paddles[0], 119)
        self.assertLess(match.paddles[1], 220)
        match.serve_time = 0
        match.ball = PADDLE["x"][0] + PADDLE["width"] + BALL_RADIUS + 1, match.paddles[0]
        match.velocity = -360, 100
        match.step([0, 0], 1 / 60)
        self.assertGreater(match.velocity[0], 0)
        self.assertEqual(match.score, [0, 0])

    def test_point_and_match_end(self):
        match = Match(phase="playing", score=[WIN_SCORE - 2, 0])
        for point in (WIN_SCORE - 1, WIN_SCORE):
            match.ball = WIDTH + BALL_RADIUS - 1, HEIGHT / 2
            match.velocity = 360, 0
            match.serve_time = 0
            match.step([0, 0], 1 / 60)
            self.assertEqual(match.score, [point, 0])
        self.assertEqual((match.phase, match.winner), ("finished", 0))


class NewGameTests(unittest.TestCase):
    def test_galaxy_credits_drops_once_and_finishes(self):
        match = Galaxy(4, phase="playing")
        match.until_drop = 5
        match.drops = [[0.5, 0.75, "rock", []], [0.5, 0.75, "star", []]]
        match.step([0] * 4, 0.02)
        match.step([0] * 4, 0.02)
        self.assertEqual(match.score, [1, 1, 1, 1])
        match.score[3] = 7
        match.ships[3] = 0.8
        match.drops = [[0.8, 0.75, "star", []]]
        match.step([0] * 4, 0.02)
        self.assertEqual((match.phase, match.winner), ("finished", 3))

    def test_signal_rejects_early_tap_and_freezes_when_paused(self):
        match = SignalSprint(3, phase="playing")
        match.press(0)
        match.until_signal = 0
        match.step([0, 0, 0], 0.02)
        match.press(0)
        self.assertEqual(match.score, [0, 0, 0])
        match.press(1)
        self.assertEqual(match.score, [0, 1, 0])
        match.phase = "paused"
        remaining = match.until_signal
        match.step([0, 0, 0], 5)
        self.assertEqual(match.until_signal, remaining)


async def event(ws, kind, **fields):
    async with asyncio.timeout(2):
        while True:
            message = await ws.receive_json()
            if message["type"] == kind and all(message[key] == value for key, value in fields.items()):
                return message


class RoomTests(unittest.IsolatedAsyncioTestCase):
    async def test_pair_start_move_disconnect_rejoin_and_close(self):
        async with TestClient(TestServer(create_app())) as client:
            origin = str(client.make_url("/")).rstrip("/")
            headers = {"Origin": origin}
            for route in ("/", "/controller", "/games/retro-pingpong", "/games/galaxy", "/games/signal-sprint"):
                async with client.get(route) as response:
                    self.assertEqual(response.status, 200)

            async with client.get("/game-files/galaxy/galaxy.py") as response:
                self.assertEqual(response.content_type, "text/plain")
                self.assertIn("class Match", await response.text())
            async with client.get("/game-files/galaxy/server.py") as response:
                self.assertEqual(response.status, 404)

            async with (
                client.ws_connect("/arcade", headers=headers) as host,
                client.ws_connect("/arcade", headers=headers) as other_host,
            ):
                await host.send_json({"type": "host", "game": "retro-pingpong"})
                room = await event(host, "room")
                first, second = room["codes"]
                self.assertRegex(first, r"^\d{6}$")
                self.assertNotEqual(first, second)
                await other_host.send_json({"type": "host", "game": "galaxy", "players": 4})
                other_room = await event(other_host, "room")
                self.assertFalse(set(room["codes"]) & set(other_room["codes"]))
                self.assertEqual(len(other_room["codes"]), 4)
                self.assertTrue(room["urls"][0].endswith("/controller/"))
                async with (
                    client.ws_connect("/arcade", headers=headers) as phone_one,
                    client.ws_connect("/arcade", headers=headers) as phone_two,
                ):
                    await phone_one.send_json({"type": "join", "code": first})
                    await event(phone_one, "joined", player=1)
                    await phone_two.send_json({"type": "join", "code": "000000"})
                    await event(phone_two, "error")
                    await phone_two.send_json({"type": "join", "code": first})
                    await event(phone_two, "error", reason="occupied")
                    await host.send_json({"type": "start"})
                    await event(host, "state", phase="waiting", connected=[True, False])
                    await phone_two.send_json({"type": "join", "code": second})
                    await event(phone_two, "joined", player=2)
                    await event(host, "state", phase="waiting", connected=[True, True])
                    await event(other_host, "state", phase="waiting", connected=[False] * 4)
                    await host.send_json({"type": "start"})
                    playing = await event(host, "state", phase="playing")
                    await phone_one.send_json({"type": "input", "direction": -1})
                    async with asyncio.timeout(2):
                        while True:
                            state = await event(host, "state", phase="playing")
                            if state["paddles"][0] < playing["paddles"][0]:
                                self.assertEqual(state["paddles"][1], playing["paddles"][1])
                                break
                    await host.send_json({"type": "pause"})
                    paused = await event(host, "state", phase="paused")
                    await phone_one.send_json({"type": "input", "direction": 1})
                    frozen = await event(host, "state", phase="paused")
                    self.assertEqual(frozen["paddles"], paused["paddles"])
                    await host.send_json({"type": "start"})
                    resumed = await event(host, "state", phase="playing")
                    self.assertEqual(resumed["paddles"], frozen["paddles"])
                    await phone_one.close()
                    await event(host, "state", phase="paused", connected=[False, True])
                    async with client.ws_connect("/arcade", headers=headers) as phone_rejoined:
                        await phone_rejoined.send_json({"type": "join", "code": first})
                        await event(phone_rejoined, "joined", player=1)
                        await host.send_json({"type": "start"})
                        await event(host, "state", phase="playing", connected=[True, True])
                        await host.close()
                        closed = await phone_rejoined.receive(timeout=2)
                        while closed.type == WSMsgType.TEXT:
                            closed = await phone_rejoined.receive(timeout=2)
                        self.assertEqual((closed.type, closed.data), (WSMsgType.CLOSE, 4000))
            async with client.ws_connect("/arcade", headers=headers) as phone:
                await phone.send_json({"type": "join", "code": first})
                await event(phone, "error")
