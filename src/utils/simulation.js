export const TOPICS = {
  'Technology': {
    tags: ['#tech', '#innovation', '#gadgets', '#futuretech'],
    handles: ['@techcrunch', '@verge', '@engadget', '@wired'],
    positiveActions: [
      'Liked post and saved to "Tech Inspiration"',
      'Watched 45s of demo video and liked',
      'Shared post with group and saved to collection',
      'Commented: "This is a game-changer!" and liked'
    ],
    negativeActions: [
      'Skipped post after 1s',
      'Selected "Not Interested" for this recommendation',
      'Muted account from showing in feed',
      'Fast-scrolled past video'
    ]
  },
  'Artificial Intelligence': {
    tags: ['#ai', '#machinelearning', '#deeplearning', '#chatgpt', '#llm'],
    handles: ['@openai', '@deepmind', '@lexfridman', '@ai_weekly'],
    positiveActions: [
      'Liked AI research breakdown and added to bookmark',
      'Watched full demonstration of agentic workflow',
      'Liked and saved LLM benchmark comparison',
      'Commented: "Incredible progress. The future is agentic!"'
    ],
    negativeActions: [
      'Skipped AI chatbot tutorial',
      'Hidden AI hype post',
      'Muted account due to excessive AI spamming',
      'Selected "Show fewer posts like this"'
    ]
  },
  'Startups': {
    tags: ['#startups', '#founderlife', '#venturecapital', '#saas'],
    handles: ['@ycombinator', '@sequoia', '@startup_hub', '@producthunt'],
    positiveActions: [
      'Liked pitch deck breakdown and bookmarked',
      'Watched interview with SaaS founder and liked',
      'Saved startup scaling guide',
      'Commented: "Super useful breakdown!"'
    ],
    negativeActions: [
      'Skipped dropshipping startup ad',
      'Muted self-proclaimed startup guru',
      'Fast-scrolled past pitch',
      'Selected "Not interested" on founder vlog'
    ]
  },
  'Business': {
    tags: ['#business', '#entrepreneur', '#strategy', '#marketing'],
    handles: ['@hbr', '@forbes', '@entrepreneurmag', '@fastcompany'],
    positiveActions: [
      'Liked business model analysis',
      'Saved strategy framework diagram',
      'Watched video on pricing strategy and liked',
      'Commented: "Excellent business case study"'
    ],
    negativeActions: [
      'Skipped MLM business pitch',
      'Muted generic business coaching page',
      'Hidden low-quality marketing advice',
      'Fast-scrolled past lifestyle business ad'
    ]
  },
  'Finance': {
    tags: ['#finance', '#investing', '#stocks', '#personalfinance'],
    handles: ['@bloomberg', '@wsj', '@cnbc', '@financialtimes'],
    positiveActions: [
      'Liked index fund comparison chart',
      'Saved inflation hedging strategies cheat-sheet',
      'Watched market recap video and liked',
      'Commented: "Very clear explanation of the FED rates"'
    ],
    negativeActions: [
      'Skipped crypto-hype scheme video',
      'Muted day-trading channel',
      'Hidden get-rich-quick financial advice',
      'Fast-scrolled past stock tip ad'
    ]
  },
  'Fitness': {
    tags: ['#fitness', '#workout', '#gym', '#hypertrophy'],
    handles: ['@athleanx', '@gymshark', '@fitness_science', '@muscle_mind'],
    positiveActions: [
      'Liked form breakdown video and saved',
      'Saved scientifically backed hypertrophy split',
      'Watched squat tutorial and liked',
      'Commented: "Very helpful cues for form!"'
    ],
    negativeActions: [
      'Skipped dangerous ego-lifting reel',
      'Muted fitness influencer drama',
      'Hidden miracle fat burner supplement ad',
      'Fast-scrolled past gym motivation compilation'
    ]
  },
  'Health': {
    tags: ['#health', '#nutrition', '#wellness', '#sleepscience'],
    handles: ['@hubermanlab', '@foundmyfitness', '@healthline', '@nutrition_facts'],
    positiveActions: [
      'Liked circadian rhythm sleep protocol',
      'Saved heart healthy food swap guide',
      'Watched video on gut health and liked',
      'Commented: "Dr. Huberman explains this so well!"'
    ],
    negativeActions: [
      'Skipped detox tea advertisement',
      'Muted pseudo-science health influencer',
      'Hidden fad diet promotion',
      'Fast-scrolled past weight loss gummies'
    ]
  },
  'Education': {
    tags: ['#education', '#learn', '#science', '#history', '#maths'],
    handles: ['@kurzgesagt', '@khanacademy', '#teded', '@veritasium'],
    positiveActions: [
      'Liked video explaining quantum computing',
      'Saved math problem-solving trick list',
      'Watched history animation and liked',
      'Commented: "Learned more in 3 minutes than in a semester!"'
    ],
    negativeActions: [
      'Skipped fake facts compilation',
      'Muted clickbait trivia channel',
      'Hidden low-effort study hack',
      'Fast-scrolled past education ad'
    ]
  },
  'Travel': {
    tags: ['#travel', '#explore', '#wanderlust', '#backpacking'],
    handles: ['@natgeo', '@lonelyplanet', '@travel_insider', '@earthpix'],
    positiveActions: [
      'Liked hidden gems itinerary and bookmarked',
      'Saved budget backpacking guide',
      'Watched cinematic drone shot of Alps and liked',
      'Commented: "Adding this to my bucket list!"'
    ],
    negativeActions: [
      'Skipped overcrowded tourist trap review',
      'Muted travel-vlogger clickbait',
      'Hidden resort advertisement',
      'Fast-scrolled past luxury travel ad'
    ]
  },
  'Gaming': {
    tags: ['#gaming', '#gamer', '#gamereview', '#indiegames'],
    handles: ['@ign', '@gamespot', '@steam_games', '@kotaku'],
    positiveActions: [
      'Liked indie game devlog and bookmarked',
      'Saved speedrun optimization tutorial',
      'Watched detailed graphics comparison and liked',
      'Commented: "This game looks stunning. Wishlisted!"'
    ],
    negativeActions: [
      'Skipped mobile game ad with fake gameplay',
      'Muted console wars debate video',
      'Hidden stream highlights with screamers',
      'Fast-scrolled past gaming gossip'
    ]
  }
};

/**
 * Generates a realistic, filtered log entry based on the user's active selections.
 * Uses an asymptotic convergence decay to represent algorithmic feed saturation.
 * @param {string[]} boostedTags - Array of boosted categories
 * @param {string[]} mutedTags - Array of muted categories
 * @param {number} currentRelevance - Current relevance percentage of the feed
 * @returns {object} Log object containing the telemetry results
 */
export function generateTelemetryLog(boostedTags, mutedTags, currentRelevance = 50.0) {
  // Gather active tags that the user has selected (supporting custom topics)
  const activeBoosted = boostedTags || [];
  const activeMuted = mutedTags || [];
  
  const totalActive = [...activeBoosted, ...activeMuted];
  
  if (totalActive.length === 0) {
    return {
      type: 'system',
      message: 'Standby. Personalizer waiting for boosted or muted preferences...',
      topic: 'None',
      tag: '',
      handle: '',
      relevanceDelta: 0,
      timeSaved: 0
    };
  }
  
  // Pick a random topic from the active selections
  const randomTopic = totalActive[Math.floor(Math.random() * totalActive.length)];
  const isBoosted = activeBoosted.includes(randomTopic);
  
  // Resolve data statically or generate dynamically for custom topics
  let data = TOPICS[randomTopic];
  const cleanName = randomTopic.toLowerCase().replace(/\s+/g, '');
  if (!data) {
    data = {
      tags: [`#${cleanName}`, `#custom_${cleanName}`, '#personalizer'],
      handles: [`@${cleanName}_expert`, `@user_${cleanName}`],
      positiveActions: [
        `Liked custom preference post matching '${randomTopic}' and saved`,
        `Watched full breakdown video explaining ${randomTopic} developments`,
        `Saved high-relevance ${randomTopic} research info`,
        `Commented: "Very helpful tips on ${randomTopic}!"`
      ],
      negativeActions: [
        `Filtered custom muted content: '${randomTopic}'`,
        `Muted low-quality promoter discussing ${randomTopic}`,
        `Fast-scrolled past clickbait about ${randomTopic}`,
        `Selected "Not interested in ${randomTopic}"`
      ]
    };
  }
  
  const handle = data.handles[Math.floor(Math.random() * data.handles.length)];
  const tag = data.tags[Math.floor(Math.random() * data.tags.length)];
  
  // Asymptotic growth configuration
  const ceiling = 99.2;
  const distance = Math.max(0, ceiling - currentRelevance);
  
  if (isBoosted) {
    const action = data.positiveActions[Math.floor(Math.random() * data.positiveActions.length)];
    // Delta decays as current relevance gets closer to the 99.2% ceiling
    const relevanceDelta = distance * 0.015;
    
    return {
      type: 'boost',
      topic: randomTopic,
      handle,
      tag,
      message: `[Boosted Topic: ${randomTopic}] Evaluated post by ${handle} (${tag}) -> ${action}`,
      relevanceDelta,
      timeSaved: 30
    };
  } else {
    const action = data.negativeActions[Math.floor(Math.random() * data.negativeActions.length)];
    // Muted content optimization decays with standard factor
    const relevanceDelta = distance * 0.005;
    
    return {
      type: 'mute',
      topic: randomTopic,
      handle,
      tag,
      message: `[Muted Topic: ${randomTopic}] Evaluated post by ${handle} (${tag}) -> ${action}`,
      relevanceDelta,
      timeSaved: 15
    };
  }
}
