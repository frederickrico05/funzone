from collections import Counter

from Chessnut import Game

from .board_match import BoardMatch


class Match(BoardMatch):
    def __init__(self, players, fen=Game.default_fen):
        super().__init__(players)
        self.chess = Game(fen)
        self.positions = Counter()
        self.refresh()

    def apply(self, move):
        origin, target, *promotion = move
        self.chess.apply_move(Game.i2xy(origin) + Game.i2xy(target) + "".join(promotion))
        self.refresh()

    def refresh(self):
        self.cells = [self.chess.board.get_piece(index).replace(" ", ".") for index in range(64)]
        self.turn = int(self.chess.state.player == "b")
        moves = self.chess.get_moves()
        self.legal = [(Game.xy2i(move[:2]), Game.xy2i(move[2:4]), *move[4:]) for move in moves]
        status = self.chess.status
        self.in_check = status in (Game.CHECK, Game.CHECKMATE)
        if not self.legal:
            self.end(1 - self.turn if self.in_check else None)
            return

        position = self.chess.get_fen().split()[:4]
        if position[3] != "-":
            target = Game.xy2i(position[3])
            if not any(end == target and self.cells[start].lower() == "p" for start, end, *_ in self.legal):
                position[3] = "-"
        self.positions[tuple(position)] += 1
        minor_pieces = [piece.lower() for piece in self.cells if piece.lower() not in ".k"]
        bishops = [index for index, piece in enumerate(self.cells) if piece.lower() == "b"]
        same_color_bishops = (
            len(bishops) == len(minor_pieces)
            and len({(index // 8 + index % 8) % 2 for index in bishops}) <= 1
        )
        if (
            minor_pieces in ([], ["b"], ["n"]) or same_color_bishops
            or self.chess.state.ply >= 100 or self.positions[tuple(position)] >= 3
        ):
            self.end()

    def snapshot(self):
        return {**super().snapshot(), "check": self.in_check}
