from .arcade_round import ArcadeRound

BASE = (0.29, 0.71)


class Match(ArcadeRound):
    def __init__(self, players):
        super().__init__(players)
        self.clock = 0
        self.stacks = [[BASE] for _ in range(players)]
        self.next_press = [0.0] * players

    def block(self, player):
        stack = self.stacks[player]
        left, right = stack[-1]
        width = right - left
        travel = (self.clock * (1.05 + 0.13 * (len(stack) - 1)) + (len(stack) - 1) * 0.71) % 2
        start = (1 - abs(1 - travel)) * (1 - width)
        return start, start + width

    def press(self, player):
        if self.clock < self.next_press[player]:
            return
        self.next_press[player] = self.clock + 0.35
        old_left, old_right = self.stacks[player][-1]
        left, right = self.block(player)
        overlap = max(old_left, left), min(old_right, right)
        if overlap[1] - overlap[0] < 0.065:
            self.stacks[player] = [BASE]
        else:
            self.stacks[player].append(overlap)
            self.score[player] = max(self.score[player], len(self.stacks[player]) - 1)
            if self.score[player] == 7:
                self.finish()

    def step(self, directions, dt):
        if self.phase == "playing":
            self.clock += dt
            if self.clock >= 48:
                self.finish()

    def snapshot(self):
        return {
            "stacks": self.stacks,
            "blocks": [self.block(player) for player in range(self.players)],
            "seconds": max(0, 48 - self.clock),
        }
