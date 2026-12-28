// @ts-nocheck
export const wordsTable = {
  say_walking: {
    words: 'I’m walkin’ here!',
    female: false,
    seconds: 0.98,
    level: 1.1,
  },
  say_heard: {
    words: 'Yeah, yeah, I heard ya!',
    female: false,
    seconds: 1.42,
    level: 0.95,
  },
  say_movin: {
    words: 'I’m movin’, I’m movin’!',
    female: true,
    seconds: 1.51,
    level: 0.95,
  },
  say_watch: {
    words: 'Hey, watch it, buddy!',
    female: false,
    seconds: 1.21,
    level: 1,
  },
  say_nice: {
    words: 'Nice bike! Where’d you dock that thing?',
    female: false,
    seconds: 1.96,
    level: 0.95,
  },
  say_waiting: {
    words: 'What, you waitin’ for an invitation?',
    female: false,
    seconds: 2.14,
    level: 0.9,
  },
  say_lost: {
    words: 'If you’re lost, uptown’s that way, hon.',
    female: true,
    seconds: 2.34,
    level: 0.85,
  },
  say_honk: {
    words: 'Keep honkin’, that’ll move the truck!',
    female: false,
    seconds: 1.97,
    level: 1,
  },
  say_light: {
    words: 'It just turned green! Relax!',
    female: true,
    seconds: 2.57,
    level: 1,
  },
  say_taxi: {
    words: 'Hey, taxi! Taxi!',
    female: false,
    seconds: 1.62,
    level: 1.1,
  },
  say_cheese: {
    words: 'Bacon, egg and cheese. Salt, pepper, ketchup. Don’t get cute.',
    female: false,
    seconds: 3.85,
    level: 0.75,
  },
  say_studio: {
    words: 'Four grand for a studio? With a window on a wall?',
    female: true,
    seconds: 2.85,
    level: 0.8,
  },
  say_train: {
    words: 'Forget the cab, we’ll walk. It’s ten blocks.',
    female: false,
    seconds: 2.78,
    level: 0.75,
  },
  say_corner: {
    words: 'No, the other corner. The corner with the guy!',
    female: true,
    seconds: 2.51,
    level: 0.85,
  },
  say_hangon: {
    words: 'No no, I’m listening. I’m just crossing, hang on.',
    female: true,
    seconds: 3.27,
    level: 0.75,
  },
  say_pigeon: {
    words: 'That pigeon just took my bagel. The whole bagel!',
    female: false,
    seconds: 2.86,
    level: 0.9,
  },
};
export const wordsOf = (line) => Object.hasOwn(wordsTable, line);
