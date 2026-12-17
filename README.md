# Can you spot real randomness?

ok so real talk. your brain is terrible at random. mine too, that's why this exists.

this is a tiny site with two games inside:

1. you fake 20 coin flips and my code tries to catch you
2. you compare real critical hit luck with the fake kind games use

that's it. no login, no tutorial, no cookies. just click and get exposed.

## game 1: get exposed

you click Heads or Tails 20 times. in your head you're being super random.

here's the thing: you're not. nobody is.

after 8 flips a box shows up and guesses if a human or a computer made your flips. it updates after every single click and it does NOT care about your feelings. at flip 20 you get the full verdict: what it thinks, why it thinks that, and the numbers it used.

then it shows you what a REAL random 20 looks like (from the computer) so you can see the difference with your own eyes. the green box is the longest streak. i bet yours doesn't have anything that ugly in it.

**spoiler:** real 20 flips have a streak of 4 or more about 3 out of 4 times. five in a row? almost half the time. your brain sees "HHHHH" and goes "that looks fake" so it never writes it. real coins don't care what looks fake.

## game 2: games are lying to you

two cards. both have 20% crit chance on average.

- **True RNG** - like a real dice. every single hit is a fresh 20%. missed 15 times in a row? doesn't matter, next one is still 20%.
- **Game RNG** - the trick from mobas like Dota. starts at about 5.6%, goes up every time you miss, resets after a crit. average is still 20%, but you almost never get a horrible streak.

press Attack, Attack ×30, or Auto ×200 on both and compare the red-hot number: **Longest dry streak**. True RNG will casually drop 25+ misses in a row on you. Game RNG usually taps out around 10 to 12.

same average. totally different feelings. that's the whole secret. game devs want you to feel lucky, not cursed, so they rig it on purpose. it's technically fake but it's fake so you don't throw your keyboard.

## how the guessing works (no magic, sorry)

it counts a few things about your 20 flips:

- longest streak of the same side
- how many HH / TT pairs there are
- longest back-and-forth run, like HTHTHT
- if the whole thing repeats in a perfect pattern
- heads vs tails balance

then it gives you a score. short streaks and clean patterns = "human". long messy streaks = "computer". nothing fancy, no AI brain, just counting.

i tuned it in node by generating tons of real random flips and tons of "human style" flips (ones that avoid streaks like people do) and checked how often it guessed right. it catches most fake humans and only wrongly calls a real computer run "human" about 1 in 4 times. so yeah, sometimes real coins look human. that's kind of the point.

you CAN fool it if you force yourself to write several long streaks. that's allowed. it's a toy, not a court case.

## how the crit trick actually works

it's called pseudo-random distribution. the chance for attack number k after your last crit is:

```
chance = min(1, C * k)     C = 0.0557
```

first hit after a crit: 5.6%. then 11.1%. then 16.7%. keeps climbing until it's 100% and boom, crit, back to 5.6%. i picked C so the average time between crits is 5 hits = 20%. same average as true RNG, way fewer rage moments.

in the code that's the `nextChance()` function, and everything else is just `Math.random() < chance`.

## try to break it

- fake 20 flips with no streak longer than 2. i dare you. it'll catch you.
- now force three HHHH streaks on purpose. see if it believes you.
- spam Auto ×200 on True RNG until "Longest dry streak" hits 25+. then do the same on Game RNG and laugh at how tame it is.
- click "New real flips" a few times and count how often the computer's own real sequence has a streak of 4 or more. then check your last 20.
- check the "Crit rate" after 500+ hits. both should sit near 20%. they're both "correct", one just feels nicer.

## known stuff

- the live guess changes its mind a lot early on. 8 flips is barely anything.
- the ×30 / ×200 buttons only show the last 40 attacks in the little grid. the stats count everything.
- no sound, no saving, no tracking. refresh and it's all gone.
- tested on desktop and phone screens in headless chrome. real phone? not yet. if something looks off, sorry.

## files

- `index.html` - all the text and buttons
- `style.css` - dark theme, no images or fonts
- `app.js` - the guessing, the coin stats, and both RNGs

## credits

made for the Hour of AI Explorables challenge. built by a teenager who kept missing with a 20% crit five times in a row and got mad enough to code this.

the "humans avoid streaks" thing is old science. search "human randomness" or "hot hand fallacy" if you want to lose an hour.
