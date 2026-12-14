from .board_match import BoardMatch


class Match(BoardMatch):
    def __init__(self, players):
        super().__init__(players)
        self.cells = ["."] * 64
        self.cells[27] = self.cells[36] = "d"
        self.cells[28] = self.cells[35] = "D"
        self.score = [2, 2]
        self.legal = self.moves()

    def flips(self, target):
        row, column = divmod(target, 8)
        own, other = ("d", "D") if self.turn else ("D", "d")
        result = []
        for dr in (-1, 0, 1):
            for dc in (-1, 0, 1):
                if dr == dc == 0:
                    continue
                r, c = row + dr, column + dc
                line = []
                while 0 <= r < 8 and 0 <= c < 8 and self.cells[r * 8 + c] == other:
                    line.append(r * 8 + c)
                    r, c = r + dr, c + dc
                if line and 0 <= r < 8 and 0 <= c < 8 and self.cells[r * 8 + c] == own:
                    result.extend(line)
        return result

    def moves(self):
        return [(None, idx) for idx, piece in enumerate(self.cells) if piece == "." and self.flips(idx)]

    def apply(self, move):
        target = move[1]
        piece = "d" if self.turn else "D"
        for square in [target, *self.flips(target)]:
            self.cells[square] = piece
        self.score = [self.cells.count("D"), self.cells.count("d")]
        self.turn = 1 - self.turn
        self.legal = self.moves()
        if not self.legal:
            self.turn = 1 - self.turn
            self.legal = self.moves()
            if not self.legal:
                self.end(None if self.score[0] == self.score[1] else int(self.score[1] > self.score[0]))
