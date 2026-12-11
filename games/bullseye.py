from math import sin

from .arcade_round import ArcadeRound


class Match(ArcadeRound):
    def __init__(self, players):
        super().__init__(players)
        self.clock = 0
        self.aim = [0.5] * players
        self.next_shot = [0.0] * players
        self.shots = [None] * players

    @property
    def target(self):
        return 0.5 + 0.35 * sin(self.clock * 2.8)

    def press(self, player):
        if self.clock < self.next_shot[player]:
            return
        self.next_shot[player] = self.clock + 0.62
        distance = abs(self.aim[player] - self.target)
        points = 2 if distance <= 0.024 else int(distance <= 0.06)
        self.shots[player] = (self.aim[player], points)
        self.score[player] += points
        if self.score[player] >= 10:
            self.finish()

    def step(self, directions, dt):
        if self.phase != "playing":
            return
        self.clock += dt
        self.aim = [
            min(0.95, max(0.05, position + 0.7 * direction * dt))
            for position, direction in zip(self.aim, directions)
        ]
        for player, expires in enumerate(self.next_shot):
            if self.clock >= expires - 0.35:
                self.shots[player] = None
        if self.clock >= 32:
            self.finish()

    def snapshot(self):
        return {"aim": self.aim, "target": self.target, "shots": self.shots, "seconds": max(0, 32 - self.clock)}
