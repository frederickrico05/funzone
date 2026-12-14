import unittest

from Chessnut import Game
from aiohttp.test_utils import TestClient, TestServer

from games.checkers import Match as Checkers
from games.chess_game import Match as Chess
from games.four_in_a_row import Match as FourInARow
from games.reversi import Match as Reversi
from server import create_app
from test_arcade import event


def play(match, move):
    return match.play(match.turn, match.legal.index(move), match.revision)


def chess_move(match, uci):
    return play(match, (Game.xy2i(uci[:2]), Game.xy2i(uci[2:4]), *uci[4:]))


class BoardRulesTests(unittest.TestCase):
    def test_chess_checkmate_and_server_move_validation(self):
        match = Chess(2)
        self.assertEqual(len(match.legal), 20)
        self.assertFalse(match.play(0, 0, 0))
        match.phase = "playing"
        self.assertFalse(match.play(1, 0, 0))
        self.assertFalse(match.play(0, True, 0))
        self.assertFalse(match.play(0, 0, 10))
        for move in ("f2f3", "e7e5", "g2g4", "d8h4"):
            self.assertTrue(chess_move(match, move))
        self.assertEqual((match.phase, match.winner, match.legal), ("finished", 1, []))

    def test_chess_special_moves(self):
        castle = Chess(2, "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1")
        castle.phase = "playing"
        self.assertTrue(chess_move(castle, "e1g1"))
        self.assertEqual(castle.cells[61:64], ["R", "K", "."])

        en_passant = Chess(2)
        en_passant.phase = "playing"
        for move in ("e2e4", "a7a6", "e4e5", "d7d5", "e5d6"):
            self.assertTrue(chess_move(en_passant, move))
        self.assertEqual(en_passant.cells[Game.xy2i("d5")], ".")
        self.assertEqual(en_passant.cells[Game.xy2i("d6")], "P")

        promote = Chess(2, "7k/P7/8/8/8/8/8/7K w - - 0 1")
        promote.phase = "playing"
        self.assertEqual({move[2] for move in promote.legal if len(move) == 3}, set("qrbn"))
        self.assertTrue(chess_move(promote, "a7a8r"))
        self.assertEqual(promote.cells[0], "R")

    def test_chess_draw_by_repetition(self):
        match = Chess(2)
        match.phase = "playing"
        for move in ("g1f3", "g8f6", "f3g1", "f6g8") * 2:
            self.assertTrue(chess_move(match, move))
        self.assertEqual((match.phase, match.winner), ("finished", None))

    def test_checkers_requires_chain_capture(self):
        match = Checkers(2)
        match.phase = "playing"
        match.cells = ["."] * 64
        match.cells[40] = match.cells[62] = "M"
        match.cells[1] = match.cells[19] = match.cells[33] = "m"
        match.legal = match.moves()
        self.assertEqual(match.legal, [(40, 26)])
        self.assertTrue(play(match, (40, 26)))
        self.assertEqual((match.turn, match.forced, match.legal), (0, 26, [(26, 12)]))
        self.assertTrue(play(match, (26, 12)))
        self.assertEqual((match.turn, match.forced, match.cells[19]), (1, None, "."))

    def test_reversi_flips_and_passes_when_opponent_cannot_play(self):
        match = Reversi(2)
        match.phase = "playing"
        match.cells = ["D"] * 64
        match.cells[0] = match.cells[63] = "."
        match.cells[1] = match.cells[62] = "d"
        match.legal = match.moves()
        self.assertTrue(play(match, (None, 0)))
        self.assertEqual((match.cells[1], match.turn, match.legal), ("D", 0, [(None, 63)]))
        self.assertTrue(play(match, (None, 63)))
        self.assertEqual((match.winner, match.score), (0, [64, 0]))

    def test_four_in_a_row_gravity_and_diagonal_win(self):
        match = FourInARow(2)
        match.phase = "playing"
        self.assertEqual(match.legal[0], (None, 35))
        for column in (0, 1, 1, 2, 5, 2, 2, 3, 5, 3, 6, 3, 3):
            target = next(move for move in match.legal if move[1] % 7 == column)
            self.assertTrue(play(match, target))
        self.assertEqual((match.phase, match.winner), ("finished", 0))


class BoardRoomTests(unittest.IsolatedAsyncioTestCase):
    async def test_two_seats_sync_moves_and_respect_pause(self):
        async with TestClient(TestServer(create_app())) as client:
            origin = str(client.make_url("/")).rstrip("/")
            headers = {"Origin": origin}
            async with (
                client.ws_connect("/arcade", headers=headers) as host,
                client.ws_connect("/arcade", headers=headers) as white,
                client.ws_connect("/arcade", headers=headers) as black,
            ):
                await host.send_json({"type": "host", "game": "chess"})
                first, second = (await event(host, "room"))["codes"]
                await white.send_json({"type": "join", "code": first})
                await black.send_json({"type": "join", "code": second})
                await event(white, "joined", player=1)
                await event(black, "joined", player=2)
                await event(host, "state", phase="waiting", connected=[True, True])
                await host.send_json({"type": "start"})
                initial = await event(white, "board", phase="playing", revision=0)
                index = initial["legal"].index([52, 36])
                move = {"type": "move", "index": index, "revision": 0}
                await black.send_json(move)
                await host.send_json({"type": "pause"})
                await event(white, "board", phase="paused", revision=0)
                await white.send_json(move)
                await host.send_json({"type": "start"})
                await event(white, "board", phase="playing", revision=0)
                await white.send_json(move)
                state = await event(host, "state", revision=1, turn=1)
                self.assertEqual((state["cells"][36], state["cells"][52]), ("P", "."))
                self.assertEqual((await event(black, "board", revision=1))["cells"], state["cells"])
