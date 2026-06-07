const express = require('express');
const rewardsController = require('../controllers/rewards.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate);

router.get('/me', rewardsController.getMyRewards);
router.get('/history', rewardsController.getRewardHistory);

module.exports = router;
