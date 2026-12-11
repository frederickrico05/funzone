from collections import Counter

from .grid import GridRound


class Match(GridRound):
    def __init__(self, players):
        super().__init__(players, 24, 14)
        self.reset_round()

    def reset_round(self):
        self.board = ["."] * (self.width * self.height)
        self.positions = [(4, 4), (19, 9), (19, 4), (4, 9)][:self.players]
        self.headings = [1, -1, 2, -2][:self.players]
        self.until_move = 0.65
        self.reset_in = 0
        for player, point in enumerate(self.positions):
            self.board[self.index(point)] = str(player + 1)

    def step(self, directions, dt):
        if self.phase != "playing":
            return
        if self.reset_in > 0:
            self.reset_in -= dt
            if self.reset_in <= 0:
                self.reset_round()
            return

        for player, direction in enumerate(directions):
            if direction and direction != -self.headings[player]:
                self.headings[player] = direction

        self.until_move -= dt
        if self.until_move > 0:
            return
        self.until_move = 0.16

        next_points = [
            self.destination(point, heading) if point is not None else None
            for point, heading in zip(self.positions, self.headings)
        ]
        counts = Counter(next_points)
        for player, point in enumerate(next_points):
            if point is None or counts[point] > 1 or self.board[self.index(point)] != ".":
                self.positions[player] = None
            else:
                self.positions[player] = point
                self.board[self.index(point)] = str(player + 1)

        survivors = [player for player, point in enumerate(self.positions) if point is not None]
        if len(survivors) <= 1:
            if survivors:
                self.score[survivors[0]] += 1
            if max(self.score) == 3:
                self.finish()
            else:
                self.reset_in = 1
