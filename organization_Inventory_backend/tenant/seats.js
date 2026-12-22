const User = require('../models/user');
const { seatLimit } = require('./tenant');

exports.oneSeat = seatLimit(() => User.collection.countDocuments({}));
