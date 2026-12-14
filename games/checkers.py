from collections import Counter

from .board_match import BoardMatch


class Match(BoardMatch):
    def __init__(self, players):
        super().__init__(players)
        self.cells = ["."] * 64
        for square in range(64):
            row, column = divmod(square, 8)
            if (row + column) % 2:
                self.cells[square] = "m" if row < 3 else "M" if row > 4 else "."
        self.forced = None
        self.quiet_moves = 0
        self.positions = Counter({("".join(self.cells), self.turn): 1})
        self.legal = self.moves()

    def moves(self):
        jumps, slides = [], []
        for origin, piece in enumerate(self.cells):
            if piece == "." or piece.islower() != self.turn or self.forced not in (None, origin):
                continue
            row, column = divmod(origin, 8)
            vertical = (-1, 1) if piece.lower() == "k" else (1 if self.turn else -1,)
            for dr in vertical:
                for dc in (-1, 1):
                    r, c = row + dr, column + dc
                    if not (0 <= r < 8 and 0 <= c < 8):
                        continue
                    adjacent = self.cells[r * 8 + c]
                    if adjacent == ".":
                        slides.append((origin, r * 8 + c))
                        continue
                    r, c = r + dr, c + dc
                    if adjacent.islower() != self.turn and 0 <= r < 8 and 0 <= c < 8 and self.cells[r * 8 + c] == ".":
                        jumps.append((origin, r * 8 + c))
        return jumps if jumps or self.forced is not None else slides

    def apply(self, move):
        origin, target = move
        piece = self.cells[origin]
        promoted = piece == "M" and target < 8 or piece == "m" and target >= 56
        capture = abs(origin // 8 - target // 8) == 2
        self.cells[origin] = "."
        self.cells[target] = ("k" if self.turn else "K") if promoted else piece
        if capture:
            self.cells[(origin + target) // 2] = "."
            if not promoted:
                self.forced = target
                self.legal = self.moves()
                if self.legal:
                    return
        self.forced = None
        self.quiet_moves = 0 if capture or piece.lower() == "m" else self.quiet_moves + 1
        self.turn = 1 - self.turn
        self.legal = self.moves()
        if not self.legal:
            self.end(1 - self.turn)
            return
        position = ("".join(self.cells), self.turn)
        self.positions[position] += 1
        if self.quiet_moves >= 80 or self.positions[position] >= 3:
            self.end()

    def snapshot(self):
        return {**super().snapshot(), "forced": self.forced}
