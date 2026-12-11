from .grid import GridRound

CHECKPOINTS = [(16, 3), (2, 5), (16, 7), (2, 9), (17, 9)]


class Match(GridRound):
    def __init__(self, players):
        walls = [
            (x, y) for y, gap in ((2, 16), (4, 2), (6, 16), (8, 2))
            for x in range(19) if x != gap
        ]
        super().__init__(players, 19, 11, walls)
        self.positions = [(2, 1)] * players
        self.seconds = 40

    def step(self, directions, dt):
        if self.phase != "playing":
            return
        self.seconds = max(0, self.seconds - dt)
        if self.walk(directions, dt):
            for player, point in enumerate(self.positions):
                if point == CHECKPOINTS[self.score[player]]:
                    self.score[player] += 1
        if max(self.score) == len(CHECKPOINTS) or not self.seconds:
            self.finish()

    def snapshot(self):
        targets = [CHECKPOINTS[score] if score < len(CHECKPOINTS) else None for score in self.score]
        return {**super().snapshot(), "targets": targets, "personalTargets": True, "seconds": self.seconds}
