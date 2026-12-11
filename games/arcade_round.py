class ArcadeRound:
    def __init__(self, players):
        self.players = players
        self.phase = "waiting"
        self.winner = None
        self.score = [0] * players

    def finish(self):
        highest = max(self.score)
        leaders = [player for player, score in enumerate(self.score) if score == highest]
        self.winner = leaders[0] if len(leaders) == 1 else None
        self.phase = "finished"
