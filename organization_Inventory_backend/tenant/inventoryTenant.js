const User = require('../models/user');
const { startTenantSync } = require('./tenant');

async function createOrUpdate(admin, passwordChanged) {
  const email = admin.email.toLowerCase();
  // written on the collection so the already hashed password is not hashed again
  await User.collection.updateOne(
    { email },
    { $setOnInsert: { name: admin.name, password: admin.passwordHash, role: 'org-admin', isVerified: true,
      verifiedByAdmin: 1, type: 'email', profilePic: '', fcm: [], createdAt: new Date() } },
    { upsert: true },
  );
  // organisations created earlier got the wrong role, which hid menu items
  await User.collection.updateOne({ email, role: 'admin' }, { $set: { role: 'org-admin' } });
  if (passwordChanged) await User.collection.updateOne({ email }, { $set: { password: admin.passwordHash } });
}

module.exports = async () => {
  await User.init();
  await startTenantSync(createOrUpdate);
};
