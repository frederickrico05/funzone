import unittest

from games.bullseye import Match as Bullseye
from games.beat_circuit import Match as BeatCircuit, PERIOD
from games.gem_hunt import Match as GemHunt
from games.maze_relay import CHECKPOINTS, Match as MazeRelay
from games.tile_takeover import Match as TileTakeover
from games.trail_clash import Match as TrailClash
from games.meteor_hop import FIRST_ROCK, Match as MeteorHop
from games.stack_shift import BASE, Match as StackShift


class LaneGamesTests(unittest.TestCase):
    def test_meteor_jump_and_finish(self):
        match = MeteorHop(2)
        match.phase = "playing"
        match.clock = FIRST_ROCK - 0.19
        match.score[0] = 7
        match.press(0)
        for _ in range(14):
            match.step([0, 0], 1 / 60)
        self.assertEqual(match.score, [8, 0])
        self.assertEqual((match.phase, match.winner), ("finished", 0))

    def test_beat_awards_once_and_can_draw(self):
        match = BeatCircuit(2)
        match.phase = "playing"
        match.clock = PERIOD
        match.press(1)
        match.press(1)
        match.clock = 2 * PERIOD
        match.press(0)
        match.step([0, 0], 20)
        self.assertEqual(match.score, [2, 2])
        self.assertEqual((match.phase, match.winner), ("finished", None))

    def test_stack_overlap_and_reset(self):
        match = StackShift(2)
        match.clock = 0.5 / 1.05
        match.press(0)
        self.assertEqual(match.score, [1, 0])
        self.assertAlmostEqual(match.stacks[0][-1][0], BASE[0])
        match.clock = 4
        match.block = lambda player: (0.01, 0.11)
        match.press(0)
        self.assertEqual(match.stacks[0], [BASE])
        self.assertEqual(match.score[0], 1)


    def test_bullseye_center_miss_movement_and_cooldown(self):
        match = Bullseye(2)
        match.phase = "playing"
        match.press(0)
        match.press(0)
        self.assertEqual(match.score[0], 2)
        match.step([-1, 1], 0.7)
        self.assertLess(match.aim[0], 0.1)
        self.assertGreater(match.aim[1], 0.9)
        match.press(0)
        self.assertEqual(match.score[0], 2)
        match.score[1] = 8
        match.aim[1] = match.target
        match.press(1)
        self.assertEqual((match.phase, match.winner), ("finished", 1))


class GridGamesTests(unittest.TestCase):
    def test_trail_clash_resolves_simultaneous_crash(self):
        match = TrailClash(2)
        match.phase = "playing"
        match.until_move = 0
        match.positions = [(4, 5), (6, 5)]
        match.step([0, 0], 0.02)
        self.assertEqual(match.positions, [None, None])
        self.assertEqual(match.score, [0, 0])
        self.assertGreater(match.reset_in, 0)
        match.step([0, 0], 1.1)
        self.assertTrue(all(match.positions))

    def test_tile_takeover_changes_owner_and_can_finish(self):
        match = TileTakeover(2)
        match.phase = "playing"
        match.board[match.index((2, 1))] = "2"
        match.seconds = 0.1
        match.step([1, 0], 0.11)
        self.assertEqual(match.board[match.index((2, 1))], "1")
        self.assertEqual(match.score, [2, 1])
        self.assertEqual((match.phase, match.winner), ("finished", 0))

    def test_gem_hunt_handles_contest_and_single_pickup(self):
        match = GemHunt(2)
        match.phase = "playing"
        match.positions = [(9, 6), (11, 6)]
        match.step([1, -1], 0.12)
        self.assertEqual(match.score, [0, 0])
        self.assertNotIn(match.gem, match.positions)
        match.gem = (10, 5)
        match.score[0] = 6
        match.step([-2, 1], 0.12)
        self.assertEqual(match.score, [7, 0])
        self.assertEqual((match.phase, match.winner), ("finished", 0))

    def test_maze_requires_reachable_checkpoints_in_order(self):
        match = MazeRelay(2)
        match.phase = "playing"
        match.step([2, 0], 0.12)
        self.assertEqual(match.positions[0], (2, 1))
        for direction, steps, checkpoint in (
            (1, 14, None), (2, 2, 1), (-1, 14, None), (2, 2, 2),
            (1, 14, None), (2, 2, 3), (-1, 14, None), (2, 2, 4), (1, 15, 5),
        ):
            for _ in range(steps):
                match.step([direction, 0], 0.12)
            if checkpoint is not None:
                self.assertEqual(match.positions[0], CHECKPOINTS[checkpoint - 1])
                self.assertEqual(match.score[0], checkpoint)
        self.assertEqual((match.phase, match.winner), ("finished", 0))
