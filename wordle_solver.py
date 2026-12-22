from random import randint
import json

with open("wordle_approved_words.json", "r", encoding="utf-8") as f:
    words = json.load(f)

def get_feedback(guess, target):
    feedback = ['0','0','0','0','0']
    letter_counts = {}

    for letter in target:
        if letter in letter_counts:
            letter_counts[letter] += 1
        else:
            letter_counts[letter] = 1

    for i in range(5):
        if guess[i] == target[i]:
            feedback[i] = "2"
            letter_counts[guess[i]] -= 1

    for i in range(5):
        if feedback[i] == "0" and guess[i] in letter_counts and letter_counts[guess[i]] > 0:
            feedback[i] = "1"
            letter_counts[guess[i]] -= 1

    return "".join(feedback)

def elim_words(guess, wordset, feedback):
    remaining = []
    for word in wordset:
        if get_feedback(guess, word) == feedback:
            remaining.append(word)
    return remaining

def wordle(words, guesses=1):
    while True:
        word = words[randint(0, len(words)//30)]
        if len(words) < 50:
            print(words)
            print("remaining words ^ ")
        print(f"guess {word}")
        feedback = input()
        if feedback == "none":
            words.remove(word)
            continue
        if feedback == "22222":
            print(f"solved in {guesses} guesses")
            return True
        words = elim_words(word, words, feedback)
        guesses += 1

def manual(words):
    guesses = 1
    while True:
        word = input()
        if word == "end":
            return wordle(words, guesses)
        feedback = input()
        if feedback == "22222":
            print(f"solved in {guesses} guesses")
            return True
        words = elim_words(word, words, feedback)
        if len(words) < 10: print(words)
        guesses += 1

# mode = input()

# if mode == "1":
#     wordle(words)
# elif mode == "2":
#     manual(words)