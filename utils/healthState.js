const healthState = {
  startedAt: new Date().toISOString(),
  mongo: false,
  redis: false,
  mqtt: false,
  subscribed: false,
  subscribed_ok: 0,
  subscribed_fail: 0,
  lastError: null,
};

export default healthState;
