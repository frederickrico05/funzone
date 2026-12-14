class BoardMatch:
    columns = rows = 8

    def __init__(self, players):
        self.phase = "waiting"
        self.winner = None
        self.score = [0] * players
        self.turn = 0
        self.revision = 0
        self.last = []
        self.legal = []

    def end(self, winner=None):
        self.phase = "finished"
        self.winner = winner
        self.legal = []

    def play(self, player, index, revision):
        if (
            self.phase != "playing" or player != self.turn
            or type(revision) is not int or revision != self.revision
            or type(index) is not int or not 0 <= index < len(self.legal)
        ):
            return False
        move = self.legal[index]
        self.last = [square for square in move[:2] if square is not None]
        self.apply(move)
        self.revision += 1
        return True

    def snapshot(self):
        return {
            "cells": "".join(self.cells), "columns": self.columns, "rows": self.rows,
            "turn": self.turn, "revision": self.revision, "legal": self.legal, "last": self.last,
        }
