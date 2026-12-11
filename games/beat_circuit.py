from math import floor

from .arcade_round import ArcadeRound

BEATS = 16
PERIOD = 0.94


class Match(ArcadeRound):
    def __init__(self, players):
        super().__init__(players)
        self.clock = 0
        self.attempts = [0] * players
        self.results = [0] * players

    def press(self, player):
        pulse = self.clock / PERIOD
        beat = floor(pulse + 0.5)
        if not 1 <= beat <= BEATS or self.attempts[player] == beat:
            return
        self.attempts[player] = beat
        error = abs(pulse - beat)
        points = 2 if error <= 0.10 else int(error <= 0.22)
        self.results[player] = points or -1
        self.score[player] += points

    def step(self, directions, dt):
        if self.phase == "playing":
            self.clock += dt
            if self.clock >= (BEATS + 0.5) * PERIOD:
                self.finish()

    def snapshot(self):
        pulse = self.clock / PERIOD
        beat = floor(pulse + 0.5)
        return {
            "offset": pulse - beat,
            "beat": min(BEATS, max(1, beat)),
            "beats": BEATS,
            "results": [result if attempted == beat else 0 for attempted, result in zip(self.attempts, self.results)],
        }
