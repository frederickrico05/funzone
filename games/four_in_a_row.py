from .board_match import BoardMatch


class Match(BoardMatch):
    columns = 7
    rows = 6

    def __init__(self, players):
        super().__init__(players)
        self.cells = ["."] * (self.columns * self.rows)
        self.legal = self.moves()

    def moves(self):
        return [
            (None, next(square for square in range(column + 35, column - 1, -7) if self.cells[square] == "."))
            for column in range(7) if self.cells[column] == "."
        ]

    def apply(self, move):
        target = move[1]
        piece = "d" if self.turn else "D"
        self.cells[target] = piece
        row, column = divmod(target, 7)
        for dr, dc in ((0, 1), (1, 0), (1, 1), (1, -1)):
            length = 1
            for direction in (-1, 1):
                r, c = row + dr * direction, column + dc * direction
                while 0 <= r < 6 and 0 <= c < 7 and self.cells[r * 7 + c] == piece:
                    length += 1
                    r, c = r + dr * direction, c + dc * direction
            if length >= 4:
                self.end(self.turn)
                return
        self.turn = 1 - self.turn
        self.legal = self.moves()
        if not self.legal:
            self.end()
