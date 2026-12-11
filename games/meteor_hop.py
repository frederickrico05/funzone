from .arcade_round import ArcadeRound

ROCK_COUNT = 12
ROCK_GAP = 1.37
FIRST_ROCK = 2.1
APPROACH = 1.32


class Match(ArcadeRound):
    def __init__(self, players):
        super().__init__(players)
        self.clock = 0
        self.rock = 0
        self.height = [0.0] * players
        self.speed = [0.0] * players
        self.hits = [False] * players

    def press(self, player):
        if self.height[player] == 0:
            self.speed[player] = 3.4

    def step(self, directions, dt):
        if self.phase != "playing":
            return
        self.clock += dt
        for player, height in enumerate(self.height):
            self.height[player] = max(0, height + self.speed[player] * dt)
            self.speed[player] = self.speed[player] - 10 * dt if self.height[player] > 0 else 0.0

        if self.clock >= FIRST_ROCK + self.rock * ROCK_GAP:
            self.hits = [height < 0.19 for height in self.height]
            for player, hit in enumerate(self.hits):
                self.score[player] += int(not hit)
            self.rock += 1
            if max(self.score) >= 8 or self.rock >= ROCK_COUNT:
                self.finish()

    def snapshot(self):
        next_rock = FIRST_ROCK + self.rock * ROCK_GAP
        return {
            "rock": (next_rock - self.clock) / APPROACH,
            "previousRock": (next_rock - ROCK_GAP - self.clock) / APPROACH if self.rock else None,
            "height": self.height,
            "hits": self.hits,
        }
