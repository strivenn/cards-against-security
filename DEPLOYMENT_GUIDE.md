# Cards Against Security - Production Deployment Guide

## 🚀 Quick Deploy (Production Ready)

This guide will get your Slack bot live in ~30 minutes.

---

## Prerequisites

- Slack workspace admin access
- GitHub account
- Vercel account (free tier works)
- Node.js 18+ installed locally

---

## Step 1: Create Slack App

### 1.1 Go to Slack API Dashboard
Visit: https://api.slack.com/apps

### 1.2 Create New App
1. Click **"Create New App"**
2. Choose **"From scratch"**
3. App Name: `Cards Against Security`
4. Select your workspace
5. Click **"Create App"**

### 1.3 Configure OAuth Scopes
Navigate to **OAuth & Permissions** in the left sidebar.

Add these **Bot Token Scopes**:
- `chat:write` - Send messages
- `chat:write.public` - Post in channels without joining
- `commands` - Enable slash commands
- `im:write` - Send DMs to users
- `users:read` - Get user information
- `channels:read` - View channel info

Click **"Save Changes"**

### 1.4 Install App to Workspace
1. Scroll to **"OAuth Tokens for Your Workspace"**
2. Click **"Install to Workspace"**
3. Review permissions and click **"Allow"**
4. **COPY THE BOT TOKEN** (starts with `xoxb-`)
   - Save this securely - you'll need it later

### 1.5 Get Signing Secret
1. Go to **"Basic Information"** in left sidebar
2. Scroll to **"App Credentials"**
3. **COPY THE SIGNING SECRET**
   - Save this securely - you'll need it later

---

## Step 2: Deploy to Vercel

### 2.1 Install Vercel CLI
```bash
npm install -g vercel
```

### 2.2 Clone/Upload Code
Put all the bot files in a directory:
```
cards-against-security/
├── api/
│   └── slack.js
├── slack-bot/
│   └── app.js
├── package.json
├── vercel.json
├── server.js
└── .env.example
```

### 2.3 Set Environment Variables in Vercel

**Option A: Via Vercel Dashboard (Recommended)**
1. Go to https://vercel.com
2. Import your project
3. Go to **Settings** → **Environment Variables**
4. Add:
   - `SLACK_BOT_TOKEN` = `xoxb-your-token-from-step-1.4`
   - `SLACK_SIGNING_SECRET` = `your-secret-from-step-1.5`

**Option B: Via CLI**
```bash
cd cards-against-security
vercel env add SLACK_BOT_TOKEN
# Paste your xoxb- token

vercel env add SLACK_SIGNING_SECRET
# Paste your signing secret
```

### 2.4 Deploy
```bash
vercel --prod
```

**Save your deployment URL** (e.g., `https://cards-against-security.vercel.app`)

---

## Step 3: Configure Slack App URLs

Now that your bot is deployed, connect it to Slack.

### 3.1 Enable Interactivity
1. Go to https://api.slack.com/apps
2. Select your **Cards Against Security** app
3. Navigate to **Interactivity & Shortcuts**
4. Toggle **Interactivity** to **ON**
5. **Request URL:** `https://your-vercel-url.vercel.app/slack/interactions`
6. Click **"Save Changes"**

### 3.2 Create Slash Command
1. Navigate to **Slash Commands**
2. Click **"Create New Command"**
3. Fill in:
   - **Command:** `/cards-against-security`
   - **Request URL:** `https://your-vercel-url.vercel.app/slack/commands`
   - **Short Description:** `Start a Cards Against Security game`
   - **Usage Hint:** `[start|status|leaderboard|help]`
4. Click **"Save"**

### 3.3 Enable Event Subscriptions (Optional but Recommended)
1. Navigate to **Event Subscriptions**
2. Toggle to **ON**
3. **Request URL:** `https://your-vercel-url.vercel.app/slack/events`
4. Wait for **"Verified"** checkmark
5. Click **"Save Changes"**

---

## Step 4: Test Your Bot

### 4.1 In Slack
1. Go to any channel in your workspace
2. Type: `/cards-against-security help`
3. You should see the help message

### 4.2 Start a Game
1. In a channel with 3+ people, type: `/cards-against-security start`
2. Others click **"Join Game"**
3. Creator clicks **"Start Game"**
4. Players receive cards via DM
5. Play and test all features!

---

## Step 5: Production Optimizations

### 5.1 Custom Domain (Optional)
1. In Vercel dashboard, go to **Domains**
2. Add: `cards-against-security.reflare.com`
3. Update DNS CNAME to point to Vercel
4. Update all URLs in Slack app settings

### 5.2 Persistent Storage
Current setup uses in-memory storage. For production scale:

**Option A: Upstash Redis (Recommended)**
```bash
npm install @upstash/redis
```

Add to Vercel environment:
```
UPSTASH_REDIS_URL=your-upstash-url
UPSTASH_REDIS_TOKEN=your-token
```

**Option B: Vercel KV**
Already integrated with Vercel, just enable in dashboard.

Update `slack-bot/app.js` to use Redis instead of `Map()`.

### 5.3 Error Monitoring
Add Sentry for production error tracking:
```bash
npm install @sentry/node
```

### 5.4 Rate Limiting
Add rate limiting to prevent abuse:
```bash
npm install express-rate-limit
```

---

## Step 6: Scale & Virality Setup

### 6.1 Submit to Slack App Directory
1. Go to **Manage Distribution** in Slack app settings
2. Fill out all required fields:
   - App icon (use Reflare branding)
   - Description: "A brutally honest game about cybersecurity failures. Educational, competitive, and hilarious."
   - Support email
   - Privacy policy
3. Click **"Activate Public Distribution"**
4. Submit for review

### 6.2 Landing Page
Create a landing page at `reflare.com/cards-against-security`:
- "Add to Slack" button
- Game screenshots
- How to play
- Link to RCTF

### 6.3 Analytics Setup
Track key metrics:
- Games started
- Players joined
- Education links clicked
- RCTF conversions

Add to `slack-bot/app.js`:
```javascript
const analytics = require('analytics-library');

analytics.track('game_started', {
  workspace_id: body.team_id,
  channel_id: channelId,
  player_count: game.players.length
});
```

---

## Step 7: Marketing Launch

### 7.1 Internal Testing (Week 1)
- [ ] Test with Reflare team
- [ ] Fix any bugs
- [ ] Gather feedback

### 7.2 Soft Launch (Week 2)
- [ ] Share with 5 friendly security teams
- [ ] Monitor analytics
- [ ] Iterate on card content

### 7.3 Public Launch (Week 3)
- [ ] Submit to Slack App Directory
- [ ] Press release
- [ ] Twitter campaign
- [ ] Post to r/netsec, r/cybersecurity
- [ ] HackerNews post
- [ ] Email existing Reflare customers

### 7.4 Launch Messaging

**Twitter Template:**
```
🚨 New from @Reflare: Cards Against Security for Slack

The game where you:
- Learn from real breaches
- Compete with your security team
- Generate excuses at whythefuckwasibreached.com

Free for all teams: [Add to Slack button]

Security training that doesn't suck. 🎴
```

**HackerNews Post:**
```
Title: Cards Against Security – Multiplayer Slack game for security teams

We built a CAH-style game focused on real security failures. Each card links to educational content about the breach pattern (MITRE ATT&CK, compliance failures, etc).

Features:
- Multiplayer in Slack channels
- Educational layer from our security research
- Excuse generator integration
- Team leaderboards
- Free for all teams

Built as a fun marketing tool for our security training platform, but genuinely useful for teams to laugh at common failures while learning.

Add to Slack: [link]
Web demo: [link]

Would love HN's feedback!
```

---

## Troubleshooting

### Bot not responding
**Check:**
1. Vercel deployment succeeded: `vercel logs`
2. Environment variables set correctly in Vercel dashboard
3. Slack app URLs match your Vercel URL
4. Bot is installed in workspace

**Fix:**
```bash
# Redeploy
vercel --prod

# Check logs
vercel logs --follow
```

### "Cards not appearing in DM"
**Check:**
1. Bot has `im:write` scope
2. User hasn't blocked the bot
3. DM privacy settings allow bots

### "URL verification failed"
**Fix:**
Ensure your `/api/slack.js` handles URL verification:
```javascript
if (req.body?.type === 'url_verification') {
  return res.json({ challenge: req.body.challenge });
}
```

### "Rate limit exceeded"
Upgrade to Vercel Pro or implement request queuing.

---

## Monitoring

### Key Metrics Dashboard
Track in your analytics:
- **Acquisition**: New workspace installs/week
- **Activation**: % completing first game
- **Engagement**: Games per user per week
- **Retention**: % returning after 7 days
- **Referral**: New installs from shares
- **Revenue**: RCTF conversions

### Slack Workspace Insights
Monitor which companies are most engaged:
- Games played
- Players active
- Education links clicked
- High-scoring individuals

**High-value signals for sales:**
- 10+ games played
- 50+ employees in workspace
- Multiple education clicks
- Consistent weekly play

---

## Maintenance

### Weekly Tasks
- [ ] Monitor error logs in Vercel
- [ ] Check Slack app health
- [ ] Review analytics
- [ ] Respond to user feedback

### Monthly Tasks
- [ ] Add 5-10 new cards based on recent breaches
- [ ] Update educational links to latest blog posts
- [ ] Review and archive outdated cards
- [ ] Post leaderboard champions on social media

### Quarterly Tasks
- [ ] Review card deck for accuracy
- [ ] Update integration with RCTF
- [ ] A/B test new features
- [ ] Analyze conversion funnel

---

## Advanced Features (Future Roadmap)

### Phase 2 (Month 2-3)
- [ ] Custom card creator for teams
- [ ] Tournament mode
- [ ] Integration with Reflare RCTF leaderboard
- [ ] Expanded card deck (200+ cards)

### Phase 3 (Month 4-6)
- [ ] Premium card packs
- [ ] Custom branded versions for enterprises
- [ ] API for third-party integrations
- [ ] Discord bot version

### Phase 4 (Month 7+)
- [ ] Microsoft Teams app
- [ ] White-label for security vendors
- [ ] Conference tournament platform
- [ ] Mobile companion app

---

## Support

### For Users
- Issues: https://reflare.com/contact
- Slack: Use `/cards-against-security help`
- Twitter: @Reflare

### For Reflare Team
- **Code repo:** Internal GitHub
- **Analytics:** Vercel Analytics + Custom dashboard
- **Sales CRM:** Track qualified leads from high-engagement workspaces
- **Marketing:** Social media scheduler for weekly highlights

---

## Success Criteria

### 3-Month Targets
- ✅ 1,000 active players
- ✅ 500 Slack workspace installs
- ✅ 50 qualified leads to sales
- ✅ 10 RCTF conversions
- ✅ 5,000+ blog visits from game

### 6-Month Targets
- 5,000 active players
- 2,000 workspace installs
- 200 qualified leads
- 50 RCTF conversions
- Featured in security media outlets

---

## Legal & Compliance

### Privacy Policy
Add to https://reflare.com/privacy:
- Data collection (workspace ID, user IDs, game stats)
- No storage of message content
- Opt-out instructions
- GDPR compliance

### Terms of Service
Add to https://reflare.com/terms:
- Free for all teams
- No warranty on uptime
- Right to modify/discontinue
- Acceptable use policy

---

## Launch Checklist

**Pre-Launch:**
- [ ] Slack app configured
- [ ] Vercel deployed
- [ ] Environment variables set
- [ ] All endpoints tested
- [ ] Error monitoring active
- [ ] Analytics configured

**Launch Day:**
- [ ] Submit to Slack directory
- [ ] Post on social media
- [ ] Email existing customers
- [ ] Monitor for issues
- [ ] Respond to feedback

**Post-Launch (Week 1):**
- [ ] Daily analytics review
- [ ] Fix critical bugs
- [ ] Share user testimonials
- [ ] Reach out to influencers

---

**You're ready to launch!** 🚀

Questions? Check the troubleshooting section or contact the Reflare dev team.

---

**Powered by Reflare** | [Website](https://reflare.com) | [RCTF](https://reflare.com/rctf) | [Research](https://reflare.com/research) | [WTFWIB](https://whythefuckwasibreached.com)
