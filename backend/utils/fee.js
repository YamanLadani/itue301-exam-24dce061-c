/**
 * Computes the consultation fee on the server so clients cannot tamper with pricing.
 * Video consultations receive a 20% discount (rounded to the nearest integer).
 */
function calculateFee(consultationFee, visitType = 'in-person') {
  if (visitType === 'video') {
    return Math.round(consultationFee * 0.8);
  }
  return consultationFee;
}

module.exports = { calculateFee };
