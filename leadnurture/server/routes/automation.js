const router = require('express').Router();
const { getQueue, getSettings, updateSettings, updateQueueItem, runAutoQueue } = require('../services/automation');

router.get('/queue', (req, res) => res.json({ queue: getQueue() }));
router.get('/settings', (req, res) => res.json(getSettings()));

router.put('/settings', (req, res) => {
  const updated = updateSettings(req.body);
  res.json(updated);
});

router.patch('/queue/:leadId', (req, res) => {
  const item = updateQueueItem(req.params.leadId, req.body);
  res.json({ item });
});

router.post('/run', async (req, res) => {
  try {
    const queue = await runAutoQueue(req.body.leads || [], req.session);
    res.json({ queue, count: queue.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
