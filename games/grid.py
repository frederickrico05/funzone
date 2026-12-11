from .arcade_round import ArcadeRound

DIRECTIONS = {-1: (-1, 0), 1: (1, 0), -2: (0, -1), 2: (0, 1), 0: (0, 0)}


class GridRound(ArcadeRound):
    def __init__(self, players, width, height, walls=()):
        super().__init__(players)
        self.width, self.height = width, height
        self.board = ["."] * (width * height)
        for point in walls:
            self.board[self.index(point)] = "#"
        self.positions = [(1, 1), (width - 2, height - 2), (width - 2, 1), (1, height - 2)][:players]
        self.until_move = 0

    def index(self, point):
        return point[1] * self.width + point[0]

    def destination(self, point, direction):
        dx, dy = DIRECTIONS[direction]
        x, y = point[0] + dx, point[1] + dy
        if 0 <= x < self.width and 0 <= y < self.height and self.board[self.index((x, y))] != "#":
            return x, y
        return None

    def walk(self, directions, dt):
        self.until_move -= dt
        if self.until_move > 0:
            return False
        self.until_move = 0.11
        self.positions = [
            self.destination(point, direction) or point
            for point, direction in zip(self.positions, directions)
        ]
        return True

    def snapshot(self):
        return {
            "columns": self.width, "rows": self.height, "board": "".join(self.board),
            "positions": self.positions,
        }
