# Wrong answer for Part 1's speed test: read() tries every split and forgets
# what it learned, so a message that almost decodes takes exponential time.


class Decoder:
    def __init__(self):
        self.codes = set()

    def learn(self, word, notes):
        self.codes.add(notes)

    def read(self, message):
        if not message:
            return True
        return any(message.startswith(code) and self.read(message[len(code):]) for code in self.codes)
