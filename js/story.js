/* Emberwick — story beats. Short, skippable, delivered at lantern posts and beacons. */

export const SPEAKERS = {
  wick:     { name: "WICK",          portrait: "assets/portrait-wick.png",     color: "#ffb64a" },
  marn:     { name: "MARN",          portrait: "assets/portrait-marn.png",     color: "#c9baa0" },
  windking: { name: "THE WIND KING", portrait: "assets/portrait-windking.png", color: "#8fb8d8" },
  letter:   { name: "MARN'S LETTER", portrait: "assets/portrait-marn.png",     color: "#d8c9a0" },
};

export const BEATS = {
  "b-prologue": [
    { who: "marn", text: "There you are, little light. A thousand lanterns in this valley, and you're what's left of all of them." },
    { who: "marn", text: "The Wind King breathed out, and the world went dark. Every flame — gone in one gust. Except you, hiding in my bell jar." },
    { who: "marn", text: "Five beacons wake the dawn. One in the vale, the mill, the cliffs, the mines... and the last atop his own spire." },
    { who: "marn", text: "Go be brave, little light. I'll write when I can." },
  ],
  "b-dash": [
    { who: "wick", text: "The beacon's ember... it's warm. It wants to MOVE." },
    { who: "wick", text: "Ember Dash! Press B — through cracked walls, into unlit torches, straight through the dark things." },
  ],
  "b-letter-mill": [
    { who: "letter", text: "\"Wick — the mill drowned the year the river turned. Water hates you now, but steam remembers being warm. Trust the vents.\" — M" },
  ],
  "b-steamjump": [
    { who: "wick", text: "The old wheel is quiet again. And the beacon... it breathes like a boiler." },
    { who: "wick", text: "Steam Jump! Press A again in the air. The sky is twice as close now." },
  ],
  "b-letter-cliffs": [
    { who: "letter", text: "\"The Keepers' barges used to ride these winds. Here is a thing I never told you: the Wind King was a Keeper once. The first one.\" — M" },
  ],
  "b-glide": [
    { who: "wick", text: "This beacon holds the wind itself. It doesn't fight the storm — it rides it." },
    { who: "wick", text: "Updraft Glide! Hold A while falling. Drift far. Land soft." },
  ],
  "b-letter-mines": [
    { who: "letter", text: "\"Wick — before the darkness there was a fire that ate the world's edges. The Wind King blew it out to save us... and could not stop blowing. Remember that, when you meet him.\" — M" },
  ],
  "b-flare": [
    { who: "wick", text: "The vault beacon burns like a small sun. It's TOO much light to hold..." },
    { who: "wick", text: "Solar Flare! Press X to let it all out at once. Lanterns will fill it back up." },
  ],
  "b-letter-eye": [
    { who: "letter", text: "\"If you are reading this, you are above the clouds and I am very proud. He is not a monster, Wick. He is a Keeper who cannot stop. Burn small. Burn steady. Come home.\" — M" },
  ],
  "b-windking-pre": [
    { who: "windking", text: "Another flame. I have blown out ten thousand of you. The fire at the world's edge does not get a second chance." },
    { who: "wick", text: "I'm not that fire. I'm the one that lights the way home." },
    { who: "windking", text: "...Then endure me, little light." },
  ],
  "b-epilogue": [
    { who: "marn", text: "And one by one, the lanterns came back. Not the blaze of the old world — something gentler. A candle in every window." },
    { who: "marn", text: "The Wind King rests on his spire now. Even wind gets tired, given someone patient enough to outlast it." },
    { who: "marn", text: "As for Wick — go on, look out your window. That little flicker on the hill? Still burning. Small, and steady." },
  ],
};
