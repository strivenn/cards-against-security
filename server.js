require('dotenv').config();
const { app } = require('./slack-bot/app');

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await app.start(PORT);
    console.log(`⚡️ Cards Against Security Slack bot is running on port ${PORT}`);
    console.log(`🎴 Slash command: /cards-against-security`);
    console.log(`📚 Powered by Reflare - reflare.com`);
  } catch (error) {
    console.error('Unable to start app:', error);
    process.exit(1);
  }
})();
