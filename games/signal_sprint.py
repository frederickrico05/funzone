from dataclasses import dataclass, field
from random import uniform


@dataclass
class Match:
    players: int
    phase: str = "waiting"
    winner: int | None = None
    score: list[int] = field(init=False)
    signal: str = "hold"
    until_signal: float = field(default_factory=lambda: uniform(1.4, 3.5))
    locked: set[int] = field(default_factory=set)
    round_winner: int | None = None

    def __post_init__(self):
        self.score = [0] * self.players

    def step(self, directions, dt):
        if self.phase != "playing":
            return
        self.until_signal -= dt
        if self.until_signal > 0:
            return
        if self.signal == "hold":
            self.signal, self.until_signal = "go", 3
        elif self.signal == "go":
            self.end_round(None)
        else:
            self.signal, self.until_signal = "hold", uniform(1.4, 3.5)
            self.locked.clear()
            self.round_winner = None

    def end_round(self, player):
        self.signal, self.until_signal, self.round_winner = "roundEnd", 1.25, player

    def press(self, player):
        if self.signal == "hold":
            self.locked.add(player)
            if len(self.locked) == self.players:
                self.end_round(None)
        elif self.signal == "go" and player not in self.locked:
            self.score[player] += 1
            self.end_round(player)
            if self.score[player] == 5:
                self.phase, self.winner = "finished", player

    def snapshot(self):
        return {"signal": self.signal, "locked": sorted(self.locked), "roundWinner": self.round_winner}
