# 🚀 Quick Start - Deploy in 15 Minutes

## What You Need
1. Slack workspace admin access
2. Vercel account (free tier works - sign up at vercel.com)
3. 15 minutes

---

## Step-by-Step

### 1️⃣ Create Slack App (5 min)
```
1. Go to https://api.slack.com/apps
2. Click "Create New App" → "From scratch"
3. Name: "Cards Against Security"
4. Select your workspace → Create

5. In "OAuth & Permissions", add Bot Token Scopes:
   - chat:write
   - chat:write.public  
   - commands
   - im:write
   - users:read
   - channels:read

6. Click "Install to Workspace" → Allow
7. COPY your Bot Token (starts with xoxb-)
8. Go to "Basic Information" → COPY Signing Secret
```

### 2️⃣ Deploy to Vercel (3 min)
```bash
# If you don't have Vercel CLI:
npm install -g vercel

# Navigate to your project folder
cd cards-against-security

# Deploy
vercel

# Follow prompts, then:
vercel --prod

# COPY your production URL (e.g., https://xyz.vercel.app)
```

### 3️⃣ Add Environment Variables (2 min)
```
1. Go to vercel.com → Your project → Settings → Environment Variables
2. Add SLACK_BOT_TOKEN = your-xoxb-token
3. Add SLACK_SIGNING_SECRET = your-signing-secret
4. Click "Redeploy" to apply changes
```

### 4️⃣ Connect Slack to Vercel (3 min)
```
Back in https://api.slack.com/apps → Your app:

1. "Interactivity & Shortcuts" → Toggle ON
   Request URL: https://YOUR-VERCEL-URL.vercel.app/slack/interactions
   
2. "Slash Commands" → Create New Command
   Command: /cards-against-security
   Request URL: https://YOUR-VERCEL-URL.vercel.app/slack/commands
   Description: Start a Cards Against Security game
   
3. Save all changes
```

### 5️⃣ Test! (2 min)
```
In any Slack channel:
/cards-against-security help

Should show help message!

Start a game:
/cards-against-security start
```

---

## ✅ You're Live!

**What works now:**
- Multiplayer games in Slack
- Educational content from Reflare blog
- WTFWIB excuse generator
- Global leaderboards
- RCTF cross-sell

**Next steps:**
- Read DEPLOYMENT_GUIDE.md for production optimizations
- Add custom domain
- Set up analytics
- Submit to Slack App Directory

---

## 🆘 Troubleshooting

**Bot doesn't respond?**
- Check Vercel deployment succeeded: `vercel logs`
- Verify environment variables are set in Vercel dashboard
- Make sure Slack app URLs match your Vercel URL

**"Error: Invalid token"?**
- Double-check SLACK_BOT_TOKEN starts with `xoxb-`
- Make sure you copied the full token

**Need help?**
Check DEPLOYMENT_GUIDE.md or contact dev team

---

**That's it!** Your Slack bot is live. 🎉

See README.md for full feature list and marketing strategy.
