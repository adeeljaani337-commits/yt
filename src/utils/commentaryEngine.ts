/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface CommentaryContext {
  batsmanName?: string;
  bowlerName?: string;
  runs?: number;
  score?: number;
  wickets?: number;
  overs?: string;
  milestone?: number;
  sixDistance?: number;
  wicketType?: string;
}

export function getCommentary(event: string, ctx: CommentaryContext): { urdu: string, english: string } {
  const name = ctx.batsmanName || 'Batsman';
  const bowler = ctx.bowlerName || 'Bowler';
  const runs = ctx.runs ?? 0;
  
  const library: { [key: string]: { urdu: string[]; english: string[] } } = {
    toss_bat: {
      urdu: [
        `Toss jeet kar pehle batting karne ka faisla! Gaddafi stadium Lahore gunguna raha hai.`,
        `Captain ne toss jeeta aur seedha batting ka faisla kiya! Pitch batting ke liye behtareen dikh rahi hai.`,
        `Shaandar faisla! Captain ne toss jeet kar pehle runs board par sajane ki thani hai.`
      ],
      english: [
        `Toss won, and they've elected to bat first! The crowd here is absolutely buzzing.`,
        `Captain wins the toss and decides to set a high score on this perfect pitch!`,
        `A bold decision! Winning the toss and opting to put runs on the board early.`
      ]
    },
    toss_bowl: {
      urdu: [
        `Captain ne toss jeet kar bowling ka faisla kiya hai, early swing ka pura faida uthana chahenge!`,
        `Toss jeeta aur pehle bowl karne ka faisla. Pitch me thodi nami lagti hai, bowlers ke paas sunehra mauka hai!`,
        `Green top wicket par toss jeet kar bowling ka behtareen faisla.`
      ],
      english: [
        `Toss won, and they've elected to bowl first to leverage early swing!`,
        `Winning the toss and opting to bowl first. There's moisture in the surface!`,
        `An astute choice on this green top pitch—bowling first to unleash the pacers.`
      ]
    },
    dot: {
      urdu: [
        `Behtareen line aur length! Batsman bilkul khamosh.`,
        `Koyi run nahi, achhi bowling, batsman ko khade hone ka mauka nahi diya.`,
        `Seedha wicket-keeper ke haathon me! Aik aur dot ball.`,
        `Bowler ka shor o ghul, tight line par bowling jari hai!`
      ],
      english: [
        `Superb line and length! The batsman is completely beaten.`,
        `No run, excellent bowling giving no room to the batsman.`,
        `Straight into the keeper's gloves! Another crucial dot ball.`,
        `Building the pressure here with consecutive tight dot deliveries!`
      ]
    },
    single: {
      urdu: [
        `Kalke haath se khela, aik run aasaani se mukammal kiya.`,
        `Gaps me dhakel kar aik run chura liya, behtareen running between the wickets.`,
        `Aik run ka izafa, strike rotate karne me kamyab.`,
        `Single lekar batsman ne strike apne paas rakhi.`
      ],
      english: [
        `Soft hands, easily pushing it into the gap for a single.`,
        `Tapped into the gap, steal a quick run. Brilliant strike rotation.`,
        `A single added to the scorecard. Keeps the scoreboard ticking.`,
        `Squeezes it into the leg side to rotate the strike comfortably.`
      ]
    },
    two: {
      urdu: [
        `Gehri boundary ki taraf push kiya, do runs ki behtareen daud!`,
        `Tez doud! Do runs mukammal kiye, batsman ki fitness la-jawab hai.`,
        `Do runs ka izafa, boundary line par fielder ne rok liya.`
      ],
      english: [
        `Pushed deep into the outfield, excellent running to get two!`,
        `Fast sprint! Two runs completed. Top-class fitness displayed.`,
        `Two runs added, cut off nicely by the fielder on the boundary rope.`
      ]
    },
    four: {
      urdu: [
        `Ahaaa! Kya shaandar shot hai! Goli ki tarah ball boundary ke baahar!`,
        `Classic cover drive! Tamashaye jhoom uthe, chaar runs!`,
        `Nazaakat bhara chauka! Batsman ne timing ka kamaal dikhaya.`,
        `Fielder ke paas koyi mauka nahi, ball ruki nahi, sidhi chauke ke paar!`
      ],
      english: [
        `Aha! What a magnificent shot! Raced away like a bullet for four!`,
        `Classic cover drive! The crowd is on its feet, that's a gorgeous four!`,
        `Pure class! The batsman showcases exquisite timing for a boundary.`,
        `No chance for the boundary fielder, it's raced away for four runs!`
      ]
    },
    six: {
      urdu: [
        `Ooof! Yeh chakka hai ya fizaye-safar! Baadal ko chuta hua chakka!`,
        `Massive blow! Gend stadium ke paar, aik dhuandhaar chakka!`,
        `Maroof timing! Gend seedha crowd me, kya timing payi hai batsman ne!`,
        `Lajawab shot! Stadium me dhol baj uthe, che runs ka lutf uthayein!`
      ],
      english: [
        `Oh my word! Is that a six or a space launch? It's cleared the stadium!`,
        `Massive blow! Launched into the orbit, a colossal six!`,
        `Exceptional timing! Sent deep into the stands, what a massive hit!`,
        `Unbelievable power! Drums beating in the stadium for an absolute monster six!`
      ]
    },
    bowled: {
      urdu: [
        `Aaaaah! Seedha gilliyaan ukhad deen! Khamoshi stadium me!`,
        `Bowled out! Stump hawa me udta hua, kya khubsoorat yorker thi!`,
        `Lijiye! Bowler ne stumps bikher diye, batsman bilkul dhang reh gaye.`
      ],
      english: [
        `Oh! Stumps shattered! Absolute pin-drop silence in the stadium!`,
        `Clean bowled! The middle stump is sent cartwheeling. What a yorker!`,
        `Gone! Stumps in disarray, the batsman is completely dumbfounded.`
      ]
    },
    caught: {
      urdu: [
        `Hawa me gend... aur behtareen catch! Batsman ki baari ka ikhtetaam.`,
        `Fielder ke haath me seedha catch! Aik bura shot aur badi wicket ka nuqsan.`,
        `Unbelievable diving catch! Boundary par shaandar catch loutna pada.`
      ],
      english: [
        `High in the air... and taken! A magnificent catch under high pressure!`,
        `Straight into the fielder's hands! A loose shot costs a massive wicket.`,
        `An unbelievable diving catch on the boundary rope! High drama!`
      ]
    },
    lbw: {
      urdu: [
        `Zordar appeal! Umpire ne ungli khadi kar di! Batsman DRS lene par majboor.`,
        `Pad par ball lagi... aur OUT! LBW ka faisla bilkul saaf lag raha hai.`,
        `Zordar shor! Umpire ne out de diya, kya swing thi bowler ki.`
      ],
      english: [
        `Huge appeal! The umpire raises the finger! The batsman reviews immediately!`,
        `Struck on the pad... and OUT! That looks plumb in front of the wickets!`,
        `A massive shout! The umpire raises his finger, sensational swing bowling.`
      ]
    },
    runout: {
      urdu: [
        `Direct hit! Aur yeh out! Batsman crease se kafi baahar reh gaye.`,
        `Ooooh! Talmel me ghalti, run out ka shikaar. Kya bura naseeb hai.`,
        `Zabardast throw! Wicketkeeper ne tezi se bikhair diye stumps, OUT!`
      ],
      english: [
        `A direct hit! And he's OUT! The batsman was miles out of his crease.`,
        `Oh dear! A terrible mix-up leads to a run-out. What a tragic end.`,
        `A bullet throw from the deep! The keeper whips the bails off, OUT!`
      ]
    },
    stumped: {
      urdu: [
        `Spin ka jaal! Crease se baahar nikalne ki koshish, keeper ki tezi aur stumped out!`,
        `Kamaal ki wicket-keeping! Palkein jhapakte hi stumps bikhair diye, out!`
      ],
      english: [
        `Lured by the spin! Step out, completely beaten, and lightning-fast stumping!`,
        `Masterclass behind the stumps! In the blink of an eye, the bails are gone!`
      ]
    },
    wide: {
      urdu: [
        `Gend line se kafi baahar, umpire ka ishara Wide Ball!`,
        `Aik extra run wide ki shakl me, bowler thoda pareshan.`
      ],
      english: [
        `Waaaay down leg side, the umpire stretches his arms. Wide ball!`,
        `An extra run gifted. The bowler needs to adjust his line.`
      ]
    },
    noball: {
      urdu: [
        `Overstep! No ball ka ishara aur agle ball par Free Hit milegi!`,
        `Lijiye! No ball aur batsman ke paas ab dhuandhaar mauka free hit ka!`
      ],
      english: [
        `Overstepped! That's a No-Ball, and the next delivery is a Free Hit!`,
        `Front foot overstep! Free Hit coming up, golden opportunity for the batsman!`
      ]
    },
    fifties: {
      urdu: [
        `${name} ne apni 50 runs mukammal kar li! Poora stadium khada hokar daad de raha hai!`,
        `Shaandar 50! Bat hawa me uthayein, ${name} ne kamaal ki karkardagi dikhayi!`
      ],
      english: [
        `${name} brings up a spectacular half-century! The entire crowd is on its feet!`,
        `A masterful 50! Raising the bat proudly, ${name} has played a class innings!`
      ]
    },
    century: {
      urdu: [
        `Taa-ri-khi Centurrrry! ${name} ne 100 runs mukammal kar liye, kya behtareen player hai!`,
        `Century! Bat aur helmet hawa me! ${name} ne Gaddafi stadium me tareekh likh di!`
      ],
      english: [
        `A historic CENTURY! ${name} reaches 100 runs! Absolute legendary batting!`,
        `Century! Helmet off, arms raised! ${name} has written history here today!`
      ]
    },
    win: {
      urdu: [
        `JEET GAYE! Jeet gaye Pakistan ke jawan! Kya lajawab cricket dekhne ko mili hai!`,
        `Match khatam! Shaandar fatah, fireworks shuru ho chuke hain, kya haseen raat hai!`
      ],
      english: [
        `VICTORY! What an epic win! Exceptional performance from the champions!`,
        `Match over! A thumping victory, fireworks light up the sky, what a night!`
      ]
    }
  };

  const pool = library[event] || library['dot'];
  const index = Math.floor(Math.random() * pool.urdu.length);
  
  // Interpolate names
  let urduText = pool.urdu[index]
    .replace('{name}', name)
    .replace('{bowler}', bowler)
    .replace('{runs}', String(runs));
  let engText = pool.english[index]
    .replace('{name}', name)
    .replace('{bowler}', bowler)
    .replace('{runs}', String(runs));
    
  return {
    urdu: urduText,
    english: engText
  };
}

// Speak commentary using SpeechSynthesis (fallback friendly)
export function speakCommentary(text: string, useUrduVoice = false) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  
  // Cancel current speech
  window.speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  
  if (useUrduVoice) {
    // Try to find Urdu or Hindi or custom voice
    const voices = window.speechSynthesis.getVoices();
    const urduVoice = voices.find(v => v.lang.includes('ur') || v.lang.includes('hi') || v.lang.includes('PK'));
    if (urduVoice) {
      utterance.voice = urduVoice;
      utterance.lang = 'ur-PK';
    } else {
      utterance.lang = 'en-US'; // Fallback to English but let text read out
    }
  } else {
    utterance.lang = 'en-US';
  }
  
  utterance.pitch = 1.1; // Energetic TV commentator pitch
  utterance.rate = 1.05; // Slightly faster pacing
  utterance.volume = 0.9;
  
  window.speechSynthesis.speak(utterance);
}
