const { createServer } = require('@slack/bolt');
const { app } = require('../slack-bot/app');

const expressReceiver = app.receiver;

module.exports = async (req, res) => {
  // Delegate to Express receiver
  return expressReceiver.requestListener(req, res);
};
