const bcrypt = require('bcrypt');

function genOtp6() {
  return String(Math.floor(100000 + Math.random() * 900000));
}
async function hashOtp(otp) {
  return bcrypt.hash(otp, 10);
}
async function verifyOtp(otp, hash) {
  return bcrypt.compare(otp, hash);
}
module.exports = { genOtp6, hashOtp, verifyOtp };
