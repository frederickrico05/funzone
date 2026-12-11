from dataclasses import dataclass, field
from random import choice, uniform

WIN_SCORE = 8


@dataclass
class Match:
    players: int
    phase: str = "waiting"
    winner: int | None = None
    score: list[int] = field(init=False)
    ships: list[float] = field(init=False)
    drops: list[list] = field(default_factory=list)
    until_drop: float = 0

    def __post_init__(self):
        self.score = [0] * self.players
        self.ships = [0.5] * self.players

    def step(self, directions, dt):
        if self.phase != "playing":
            return
        self.ships = [
            min(0.95, max(0.05, x + direction * dt * 0.7))
            for x, direction in zip(self.ships, directions)
        ]
        self.until_drop -= dt
        if self.until_drop <= 0:
            self.drops.append([uniform(0.10, 0.90), 0.0, choice(("star", "star", "rock")), []])
            self.until_drop = 0.72

        for drop in self.drops:
            x, y, kind, claimed = drop
            drop[1] = y + dt * 0.78
            if 0.72 <= drop[1] <= 0.88:
                hits = sorted(
                    (abs(ship - x), player) for player, ship in enumerate(self.ships)
                    if abs(ship - x) < 0.055 and player not in claimed
                )
                for _, player in hits:
                    claimed.append(player)
                    self.score[player] = max(0, self.score[player] + (1 if kind == "star" else -1))
                    if self.score[player] == WIN_SCORE:
                        self.phase, self.winner = "finished", player
                        return
        self.drops = [drop for drop in self.drops if drop[1] < 1]

    def snapshot(self):
        return {
            "ships": self.ships,
            "drops": [[x, y, kind, claimed] for x, y, kind, claimed in self.drops],
        }
