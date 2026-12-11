from random import choice

from .grid import GridRound


class Match(GridRound):
    def __init__(self, players):
        walls = [(x, y) for x in (5, 16) for y in (3, 4, 5, 6, 7, 8)]
        walls += [(x, y) for x in (9, 10, 11, 12) for y in (3, 8)]
        super().__init__(players, 22, 12, walls)
        self.open_cells = [
            (index % self.width, index // self.width)
            for index, tile in enumerate(self.board) if tile == "."
        ]
        self.seconds = 36
        self.gem = (10, 6)

    def step(self, directions, dt):
        if self.phase != "playing":
            return
        self.seconds = max(0, self.seconds - dt)
        if self.walk(directions, dt):
            arrivals = [player for player, point in enumerate(self.positions) if point == self.gem]
            if len(arrivals) == 1:
                self.score[arrivals[0]] += 1
            if arrivals:
                self.gem = choice([point for point in self.open_cells if point not in self.positions])
        if max(self.score) == 7 or not self.seconds:
            self.finish()

    def snapshot(self):
        return {**super().snapshot(), "targets": [self.gem], "seconds": self.seconds}
