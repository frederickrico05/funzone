from collections import Counter

from .grid import GridRound


class Match(GridRound):
    def __init__(self, players):
        super().__init__(players, 18, 10)
        self.seconds = 26
        for player, point in enumerate(self.positions):
            self.board[self.index(point)] = str(player + 1)
            self.score[player] = 1

    def step(self, directions, dt):
        if self.phase != "playing":
            return
        self.seconds = max(0, self.seconds - dt)
        if self.walk(directions, dt):
            occupancy = Counter(self.positions)
            for player, point in enumerate(self.positions):
                if occupancy[point] == 1:
                    self.board[self.index(point)] = str(player + 1)
            totals = Counter(self.board)
            self.score = [totals[str(player + 1)] for player in range(self.players)]
        if not self.seconds:
            self.finish()

    def snapshot(self):
        return {**super().snapshot(), "seconds": self.seconds}
