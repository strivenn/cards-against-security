const { App } = require('@slack/bolt');
const { WebClient } = require('@slack/web-api');

// Initialize Slack app
const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: false,
  processBeforeResponse: true
});

// In-memory game storage (replace with Redis/DB for production scale)
const games = new Map();
const playerStats = new Map();

// Card decks
const blackCards = [
  {
    text: "We lost 100M customer records because _____",
    education: {
      title: "Mass Data Breaches",
      link: "https://reflare.com/research",
      snippet: "Large-scale breaches often stem from fundamental security failures"
    }
  },
  {
    text: "The SOC team missed the intrusion for 6 months due to _____",
    education: {
      title: "Detection Failures",
      link: "https://reflare.com/research/mitre-attck-ttps-and-the-pyramid-of-pain",
      snippet: "Behavior-based detection is critical for catching sophisticated threats"
    }
  },
  {
    text: "Our ransomware incident could have been prevented by _____",
    education: null
  },
  {
    text: "VTech lost 6.4M children's records due to _____",
    education: {
      title: "Children's Data at Risk",
      link: "https://reflare.com/research",
      snippet: "IoT devices and children's tablets are rarely updated or have malware protection"
    }
  },
  {
    text: "Our IoT devices became the entry point when _____",
    education: {
      title: "IoT Vulnerabilities",
      link: "https://reflare.com/research",
      snippet: "IoT devices aren't updated often and don't have anti-malware implemented"
    }
  },
  {
    text: "The threat actor pivoted laterally using _____",
    education: {
      title: "Lateral Movement",
      link: "https://reflare.com/research/mitre-attck-ttps-and-the-pyramid-of-pain",
      snippet: "Understanding TTPs is key to preventing lateral movement"
    }
  },
  {
    text: "We failed our PCI DSS audit because of _____",
    education: {
      title: "Compliance Failures",
      link: "https://reflare.com/pcidss",
      snippet: "PCI DSS compliance requires continuous security monitoring"
    }
  },
  {
    text: "The penetration tester got domain admin in 4 hours using _____",
    education: null
  },
  {
    text: "Our 'defense in depth' strategy failed when adversaries used _____",
    education: null
  },
  {
    text: "The CISO got fired after admitting _____",
    education: null
  }
];

const whiteCards = [
  "The root password was literally 'password'",
  "An S3 bucket set to public with 'AllUsers' access",
  "Not patching a critical vulnerability for 8 months",
  "The intern had unrestricted admin access to production",
  "A debugging interface left exposed to the internet",
  "Storing credentials in a public GitHub repository",
  "Using RDP exposed directly to the internet with no MFA",
  "The same password reused across 47 different systems",
  "A cronjob that disabled the firewall every night",
  "Security controls that only worked during business hours",
  "The SIEM alerts going to an unmonitored email alias",
  "Disabling antivirus because 'it slowed things down'",
  "Default credentials that were never changed",
  "The entire security budget spent on conference swag",
  "Running Windows XP on critical infrastructure in 2024",
  "Storing API keys in plaintext in the mobile app",
  "The penetration test findings marked as 'accepted risk' for 5 years",
  "The CIO saying 'we're too small to be targeted'",
  "The entire security strategy being 'we have a firewall'",
  "Believing the vendor when they said 'it's secure by default'",
  "The SOC analyst who ignored alerts because there were too many",
  "Using FTP for sensitive file transfers in 2025",
  "The WordPress site running 47 outdated plugins",
  "Security patches blocked because 'we need to test them first' (for 18 months)",
  "Allowing developers to deploy to production via Slack messages",
  "The security team of one person who was also the janitor",
  "The cloud instance with 0.0.0.0/0 in the security group",
  "The DevOps engineer who thought 'chmod 777' fixed permission issues",
  "The audit finding marked 'low priority' that was the breach vector",
  "Active Directory configured in 2003 and never updated"
];

const excuses = [
  "We take security very seriously and have immediately launched a comprehensive investigation into this sophisticated, state-sponsored attack.",
  "This incident was caused by a highly advanced persistent threat that exploited a previously unknown zero-day vulnerability.",
  "Our legacy systems, which were scheduled for replacement, were targeted by cybercriminals using cutting-edge techniques.",
  "The breach was limited in scope and affected only a small subset of non-critical data from inactive accounts.",
  "This attack represents a new evolution in cyber threats that no traditional security controls could have prevented.",
  "We've enhanced our already industry-leading security posture and implemented additional safeguards to prevent future incidents.",
  "The attackers used social engineering tactics so sophisticated that even security-aware employees were deceived.",
  "Our third-party vendor failed to maintain adequate security practices, which we are now reviewing across all partnerships.",
  "We have retained the services of a world-renowned cybersecurity firm to conduct a thorough forensic analysis.",
  "The sophistication of this attack suggests nation-state involvement, which is beyond the scope of typical enterprise security."
];

// Utility functions
function generateGameId() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function dealCards(count) {
  return shuffleArray(whiteCards).slice(0, count);
}

function getRandomExcuse() {
  return excuses[Math.floor(Math.random() * excuses.length)];
}

// Slash command: /cards-against-security
app.command('/cards-against-security', async ({ command, ack, client }) => {
  await ack();

  const args = command.text.trim().split(' ');
  const action = args[0] || 'help';

  try {
    switch (action) {
      case 'start':
        await startGame(client, command.channel_id, command.user_id);
        break;
      case 'status':
        await showStatus(client, command.channel_id, command.user_id);
        break;
      case 'leaderboard':
        await showLeaderboard(client, command.channel_id);
        break;
      case 'help':
      default:
        await showHelp(client, command.channel_id);
    }
  } catch (error) {
    console.error('Command error:', error);
    await client.chat.postEphemeral({
      channel: command.channel_id,
      user: command.user_id,
      text: '❌ Something went wrong. Please try again.'
    });
  }
});

// Start a new game
async function startGame(client, channelId, userId) {
  const gameId = generateGameId();
  
  const userInfo = await client.users.info({ user: userId });
  const userName = userInfo.user.real_name || userInfo.user.name;

  games.set(gameId, {
    id: gameId,
    channelId,
    creatorId: userId,
    players: [{
      id: userId,
      name: userName,
      score: 0,
      cards: dealCards(7)
    }],
    status: 'waiting',
    round: 0,
    judgeIndex: 0,
    blackCard: null,
    submissions: [],
    messageTs: null
  });

  const result = await client.chat.postMessage({
    channel: channelId,
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `🎴 *Cards Against Security* - New Game Started!\n\nGame ID: \`${gameId}\`\nCreated by: <@${userId}>\n\nMinimum 3 players needed to start.`
        }
      },
      {
        type: 'actions',
        elements: [
          {
            type: 'button',
            text: { type: 'plain_text', text: '✋ Join Game' },
            action_id: 'join_game',
            value: gameId,
            style: 'primary'
          },
          {
            type: 'button',
            text: { type: 'plain_text', text: '🚀 Start Game' },
            action_id: 'begin_game',
            value: gameId,
            style: 'danger'
          }
        ]
      },
      {
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: '_Powered by Reflare | Learn security at reflare.com/rctf_'
          }
        ]
      }
    ]
  });

  const game = games.get(gameId);
  game.messageTs = result.ts;
}

// Handle join game button
app.action('join_game', async ({ ack, body, client }) => {
  await ack();

  const gameId = body.actions[0].value;
  const userId = body.user.id;
  const game = games.get(gameId);

  if (!game) {
    await client.chat.postEphemeral({
      channel: body.channel.id,
      user: userId,
      text: '❌ Game not found or already ended.'
    });
    return;
  }

  if (game.status !== 'waiting') {
    await client.chat.postEphemeral({
      channel: body.channel.id,
      user: userId,
      text: '❌ Game has already started!'
    });
    return;
  }

  if (game.players.some(p => p.id === userId)) {
    await client.chat.postEphemeral({
      channel: body.channel.id,
      user: userId,
      text: '✅ You\'re already in this game!'
    });
    return;
  }

  const userInfo = await client.users.info({ user: userId });
  const userName = userInfo.user.real_name || userInfo.user.name;

  game.players.push({
    id: userId,
    name: userName,
    score: 0,
    cards: dealCards(7)
  });

  await client.chat.update({
    channel: game.channelId,
    ts: game.messageTs,
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `🎴 *Cards Against Security* - New Game Started!\n\nGame ID: \`${gameId}\`\nCreated by: <@${game.creatorId}>\n\n*Players (${game.players.length}):*\n${game.players.map(p => `• <@${p.id}>`).join('\n')}\n\nMinimum 3 players needed to start.`
        }
      },
      {
        type: 'actions',
        elements: [
          {
            type: 'button',
            text: { type: 'plain_text', text: '✋ Join Game' },
            action_id: 'join_game',
            value: gameId,
            style: 'primary'
          },
          {
            type: 'button',
            text: { type: 'plain_text', text: '🚀 Start Game' },
            action_id: 'begin_game',
            value: gameId,
            style: 'danger',
            confirm: game.players.length < 3 ? {
              title: { type: 'plain_text', text: 'Not enough players' },
              text: { type: 'plain_text', text: 'Need at least 3 players to start the game.' },
              confirm: { type: 'plain_text', text: 'OK' }
            } : undefined
          }
        ]
      },
      {
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: '_Powered by Reflare | Learn security at reflare.com/rctf_'
          }
        ]
      }
    ]
  });

  await client.chat.postEphemeral({
    channel: body.channel.id,
    user: userId,
    text: `✅ You joined the game! You'll receive your cards via DM when the game starts.`
  });
});

// Handle start game button
app.action('begin_game', async ({ ack, body, client }) => {
  await ack();

  const gameId = body.actions[0].value;
  const game = games.get(gameId);

  if (!game) {
    await client.chat.postEphemeral({
      channel: body.channel.id,
      user: body.user.id,
      text: '❌ Game not found.'
    });
    return;
  }

  if (game.players.length < 3) {
    await client.chat.postEphemeral({
      channel: body.channel.id,
      user: body.user.id,
      text: '❌ Need at least 3 players to start!'
    });
    return;
  }

  if (body.user.id !== game.creatorId) {
    await client.chat.postEphemeral({
      channel: body.channel.id,
      user: body.user.id,
      text: '❌ Only the game creator can start the game.'
    });
    return;
  }

  game.status = 'playing';
  game.round = 1;
  await startNewRound(client, game);
});

// Start a new round
async function startNewRound(client, game) {
  game.blackCard = blackCards[Math.floor(Math.random() * blackCards.length)];
  game.submissions = [];

  const judge = game.players[game.judgeIndex];

  // Post black card to channel
  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `🎴 *Round ${game.round}*\n\nJudge: <@${judge.id}>`
      }
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*${game.blackCard.text}*`
      }
    }
  ];

  if (game.blackCard.education) {
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `📚 _${game.blackCard.education.snippet}_`
      },
      accessory: {
        type: 'button',
        text: { type: 'plain_text', text: 'Learn More' },
        url: game.blackCard.education.link
      }
    });
  }

  blocks.push({
    type: 'section',
    text: {
      type: 'mrkdwn',
      text: `*Scores:*\n${game.players.map(p => `<@${p.id}>: ${p.score}`).join(' | ')}`
    }
  });

  await client.chat.postMessage({
    channel: game.channelId,
    blocks
  });

  // Send cards to non-judge players
  for (const player of game.players) {
    if (player.id !== judge.id) {
      await sendCardsToPlayer(client, game.id, player);
    }
  }
}

// Send cards to player via DM
async function sendCardsToPlayer(client, gameId, player) {
  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `🎴 *Your Cards* (Game: ${gameId})\n\nSelect a card to play:`
      }
    }
  ];

  player.cards.forEach((card, idx) => {
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `${idx + 1}. ${card}`
      },
      accessory: {
        type: 'button',
        text: { type: 'plain_text', text: 'Play This' },
        action_id: 'play_card',
        value: JSON.stringify({ gameId, cardIndex: idx }),
        style: 'primary'
      }
    });
  });

  await client.chat.postMessage({
    channel: player.id,
    blocks
  });
}

// Handle card play
app.action('play_card', async ({ ack, body, client }) => {
  await ack();

  const { gameId, cardIndex } = JSON.parse(body.actions[0].value);
  const game = games.get(gameId);
  const userId = body.user.id;

  if (!game) {
    await client.chat.postEphemeral({
      channel: body.channel.id,
      user: userId,
      text: '❌ Game not found.'
    });
    return;
  }

  const player = game.players.find(p => p.id === userId);
  if (!player) return;

  // Check if already submitted
  if (game.submissions.some(s => s.playerId === userId)) {
    await client.chat.postEphemeral({
      channel: body.channel.id,
      user: userId,
      text: '❌ You already played a card this round!'
    });
    return;
  }

  const playedCard = player.cards[cardIndex];
  game.submissions.push({
    playerId: userId,
    card: playedCard
  });

  // Remove card and draw new one
  player.cards.splice(cardIndex, 1);
  player.cards.push(whiteCards[Math.floor(Math.random() * whiteCards.length)]);

  await client.chat.postEphemeral({
    channel: body.channel.id,
    user: userId,
    text: `✅ Card played: "${playedCard}"`
  });

  // Check if all non-judge players submitted
  const judge = game.players[game.judgeIndex];
  if (game.submissions.length === game.players.length - 1) {
    await revealCards(client, game);
  }
});

// Reveal all submitted cards
async function revealCards(client, game) {
  const shuffledSubmissions = shuffleArray(game.submissions);
  const judge = game.players[game.judgeIndex];

  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `🎴 *All cards submitted!*\n\nJudge <@${judge.id}>, pick the winner:`
      }
    }
  ];

  shuffledSubmissions.forEach((sub, idx) => {
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*${idx + 1}.* ${sub.card}`
      },
      accessory: {
        type: 'button',
        text: { type: 'plain_text', text: 'Pick This' },
        action_id: 'pick_winner',
        value: JSON.stringify({ gameId: game.id, submissionIndex: idx }),
        style: 'primary'
      }
    });
  });

  game.shuffledSubmissions = shuffledSubmissions;

  await client.chat.postMessage({
    channel: game.channelId,
    blocks
  });
}

// Handle winner selection
app.action('pick_winner', async ({ ack, body, client }) => {
  await ack();

  const { gameId, submissionIndex } = JSON.parse(body.actions[0].value);
  const game = games.get(gameId);
  const userId = body.user.id;

  if (!game) return;

  const judge = game.players[game.judgeIndex];
  if (userId !== judge.id) {
    await client.chat.postEphemeral({
      channel: body.channel.id,
      user: userId,
      text: '❌ Only the judge can pick the winner!'
    });
    return;
  }

  const winningSubmission = game.shuffledSubmissions[submissionIndex];
  const winner = game.players.find(p => p.id === winningSubmission.playerId);
  winner.score += 1;

  // Update player stats
  const stats = playerStats.get(winner.id) || { wins: 0, gamesPlayed: 0 };
  stats.wins += 1;
  playerStats.set(winner.id, stats);

  // Announce winner
  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `🏆 *Round ${game.round} Winner!*\n\n<@${winner.id}> wins with:\n"${winningSubmission.card}"`
      }
    }
  ];

  if (game.blackCard.education) {
    blocks.push({
      type: 'divider'
    });
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `📚 *Learn More:* ${game.blackCard.education.snippet}`
      },
      accessory: {
        type: 'button',
        text: { type: 'plain_text', text: 'Read Full Article' },
        url: game.blackCard.education.link
      }
    });
  }

  await client.chat.postMessage({
    channel: game.channelId,
    blocks
  });

  // Send excuses to losers
  for (const player of game.players) {
    if (player.id !== winner.id && player.id !== judge.id) {
      const excuse = getRandomExcuse();
      await client.chat.postMessage({
        channel: player.id,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `😬 *You didn't win this round*\n\nNeed an excuse?`
            }
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `_"${excuse}"_`
            }
          },
          {
            type: 'actions',
            elements: [
              {
                type: 'button',
                text: { type: 'plain_text', text: 'Generate Better Excuse' },
                url: 'https://whythefuckwasibreached.com',
                style: 'primary'
              }
            ]
          }
        ]
      });
    }
  }

  // Check if game is over
  if (winner.score >= 5) {
    await endGame(client, game);
  } else {
    // Next round
    game.round += 1;
    game.judgeIndex = (game.judgeIndex + 1) % game.players.length;
    setTimeout(() => startNewRound(client, game), 3000);
  }
});

// End game
async function endGame(client, game) {
  const sortedPlayers = [...game.players].sort((a, b) => b.score - a.score);
  const winner = sortedPlayers[0];

  // Update stats
  for (const player of game.players) {
    const stats = playerStats.get(player.id) || { wins: 0, gamesPlayed: 0 };
    stats.gamesPlayed += 1;
    playerStats.set(player.id, stats);
  }

  await client.chat.postMessage({
    channel: game.channelId,
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `🎉 *Game Over!*\n\n🏆 Champion: <@${winner.id}> with ${winner.score} points!`
        }
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Final Scores:*\n${sortedPlayers.map((p, i) => `${i + 1}. <@${p.id}>: ${p.score}`).join('\n')}`
        }
      },
      {
        type: 'divider'
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `🚀 *Level Up Your Security Skills*\n\nThink you know security? Test your skills in real-world scenarios with Reflare RCTF.`
        },
        accessory: {
          type: 'button',
          text: { type: 'plain_text', text: 'Try RCTF Free' },
          url: 'https://reflare.com/rctf-reflare-capture-the-flag?source=slack-game',
          style: 'primary'
        }
      },
      {
        type: 'actions',
        elements: [
          {
            type: 'button',
            text: { type: 'plain_text', text: 'Play Again' },
            action_id: 'play_again',
            value: game.channelId
          }
        ]
      }
    ]
  });

  games.delete(game.id);
}

// Handle play again
app.action('play_again', async ({ ack, body, client }) => {
  await ack();
  await startGame(client, body.actions[0].value, body.user.id);
});

// Show game status
async function showStatus(client, channelId, userId) {
  const channelGames = Array.from(games.values()).filter(g => g.channelId === channelId);
  
  if (channelGames.length === 0) {
    await client.chat.postEphemeral({
      channel: channelId,
      user: userId,
      text: 'No active games in this channel. Use `/cards-against-security start` to create one!'
    });
    return;
  }

  const game = channelGames[0];
  await client.chat.postEphemeral({
    channel: channelId,
    user: userId,
    text: `🎴 *Active Game: ${game.id}*\nStatus: ${game.status}\nRound: ${game.round}\nPlayers: ${game.players.length}\nJudge: <@${game.players[game.judgeIndex].id}>`
  });
}

// Show leaderboard
async function showLeaderboard(client, channelId) {
  const sorted = Array.from(playerStats.entries())
    .map(([id, stats]) => ({ id, ...stats }))
    .sort((a, b) => b.wins - a.wins)
    .slice(0, 10);

  if (sorted.length === 0) {
    await client.chat.postMessage({
      channel: channelId,
      text: 'No games played yet! Be the first to start one with `/cards-against-security start`'
    });
    return;
  }

  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `🏆 *Cards Against Security - Leaderboard*\n\n${sorted.map((p, i) => 
          `${i + 1}. <@${p.id}>: ${p.wins} wins (${p.gamesPlayed} games)`
        ).join('\n')}`
      }
    },
    {
      type: 'divider'
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `Think you're good? Try our real CTF challenges →`
      },
      accessory: {
        type: 'button',
        text: { type: 'plain_text', text: 'Reflare RCTF' },
        url: 'https://reflare.com/rctf-reflare-capture-the-flag',
        style: 'primary'
      }
    }
  ];

  await client.chat.postMessage({
    channel: channelId,
    blocks
  });
}

// Show help
async function showHelp(client, channelId) {
  await client.chat.postMessage({
    channel: channelId,
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `🎴 *Cards Against Security* - Help\n\nA brutally honest game about cybersecurity failures.`
        }
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Commands:*\n\`/cards-against-security start\` - Start a new game\n\`/cards-against-security status\` - Show active game status\n\`/cards-against-security leaderboard\` - View top players\n\`/cards-against-security help\` - Show this help`
        }
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*How to Play:*\n1. Start a game and wait for 3+ players to join\n2. Each round, one player is the judge\n3. Non-judges receive cards via DM and select one\n4. Judge picks the funniest/most accurate answer\n5. First to 5 points wins!`
        }
      },
      {
        type: 'divider'
      },
      {
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: '_Powered by Reflare | Learn more at reflare.com | Generate excuses at whythefuckwasibreached.com_'
          }
        ]
      }
    ]
  });
}

module.exports = { app };
