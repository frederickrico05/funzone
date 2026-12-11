import json
import random
from dataclasses import dataclass, field
from pathlib import Path

COURT = json.loads(
    (Path(__file__).resolve().parents[1] / "public/games/retro-pingpong/court.json").read_text()
)
WIDTH, HEIGHT = COURT["width"], COURT["height"]
PADDLE = COURT["paddle"]
BALL_RADIUS = COURT["ballSize"] / 2
WIN_SCORE = 7


@dataclass
class Match:
    phase: str = "waiting"
    paddles: list[float] = field(default_factory=lambda: [HEIGHT / 2, HEIGHT / 2])
    score: list[int] = field(default_factory=lambda: [0, 0])
    winner: int | None = None
    ball: tuple[float, float] = field(init=False)
    velocity: tuple[float, float] = field(init=False, repr=False)
    serve_time: float = field(init=False)

    def __post_init__(self):
        self.serve(random.choice((-1, 1)))

    def serve(self, direction):
        self.ball = WIDTH / 2, HEIGHT / 2
        self.velocity = direction * 360, random.choice((-135, 135))
        self.serve_time = 0.85

    def step(self, directions, dt):
        if self.phase != "playing":
            return

        half_paddle = PADDLE["height"] / 2
        for player, direction in enumerate(directions):
            y = self.paddles[player] + direction * 420 * dt
            self.paddles[player] = min(max(y, half_paddle), HEIGHT - half_paddle)

        if self.serve_time > 0:
            self.serve_time = max(0, self.serve_time - dt)
            return

        last_x, last_y = self.ball
        vx, vy = self.velocity
        x = last_x + vx * dt
        y = last_y + vy * dt
        wall = min(max(y, BALL_RADIUS), HEIGHT - BALL_RADIUS)
        if y != wall:
            y = wall * 2 - y
            vy = -vy

        player = 0 if vx < 0 else 1
        direction = 1 if player == 0 else -1
        face = PADDLE["x"][player] + (PADDLE["width"] if player == 0 else 0) + direction * BALL_RADIUS
        if (last_x - face) * direction >= 0 >= (x - face) * direction:
            impact_y = last_y + self.velocity[1] * ((face - last_x) / vx)
            impact_wall = min(max(impact_y, BALL_RADIUS), HEIGHT - BALL_RADIUS)
            impact_y = 2 * impact_wall - impact_y
            offset = (impact_y - self.paddles[player]) / (half_paddle + BALL_RADIUS)
            if abs(offset) <= 1:
                vx = direction * min(abs(vx) * 1.075, 690)
                vy = offset * 360
                x = face + direction * abs(face - x)

        if x < -BALL_RADIUS or x > WIDTH + BALL_RADIUS:
            scorer = 1 - player
            self.score[scorer] += 1
            if self.score[scorer] == WIN_SCORE:
                self.ball = x, y
                self.winner = scorer
                self.phase = "finished"
            else:
                self.serve(-direction)
            return

        self.ball = x, y
        self.velocity = vx, vy

    def snapshot(self):
        return {"paddles": self.paddles, "ball": self.ball, "serveTime": self.serve_time}
