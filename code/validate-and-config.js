// Validate & Config: cleans and validates the form input, and holds all hospital settings in one place.
const CONFIG = {
  hospital_name: 'City Care Hospital',
  support_phone: '+91 00000 00000',
  address: 'Replace with hospital address',
  timezone: 'Asia/Kolkata',
  services: ['General Physician', 'Dentist', 'Cardiology', 'Orthopedics', 'Pediatrics', 'Dermatology'],
  rules: [
    'Please arrive 15 minutes before your appointment time.',
    'Bring a valid photo ID and any previous medical reports or prescriptions.',
    'If you take any regular medicines, bring the list with you.',
    'If you cannot attend, please inform us at least 24 hours in advance.',
    'Please wear a mask inside the hospital if you have a cold or cough.'
  ]
};

const input = $input.first().json;
const BAD = /[\r\n<>{}\x60\[\]]/g;                                    // Line breaks, HTML and template characters
const clean = (v) => String(v === undefined || v === null ? '' : v).replace(BAD, ' ').replace(/\s+/g, ' ').trim();

const name = clean(input['Patient Name']).slice(0, 60).trim();
const email = clean(input['Email']).replace(/\s/g, '').toLowerCase();
const phone = clean(input['Phone']).replace(/[^0-9+]/g, '');
const service = clean(input['Service']);

const errors = [];
// Names: letters from any script (Telugu, Hindi, Latin...) plus combining marks, spaces, . ' -
const letterCount = (name.match(/\p{L}/gu) || []).length;
const wordCount = name.split(' ').filter(Boolean).length;
const INJECTION = /\b(ignore|disregard|override|instruction|instructions|prompt|system|assistant|rules?)\b/i;
if (letterCount < 2 || !/^[\p{L}\p{M} .'-]+$/u.test(name)) errors.push('Invalid patient name');
else if (wordCount > 5) errors.push('Patient name is too long');
else if (INJECTION.test(name)) errors.push('Patient name contains blocked words');
if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.push('Invalid email address');
const digits = phone.replace(/\D/g, '').length;
if (digits < 10 || digits > 13) errors.push('Phone must have 10 to 13 digits');
if (!CONFIG.services.includes(service)) errors.push('Unknown service');

const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
let rand = '';
for (let i = 0; i < 5; i++) rand += chars.charAt(Math.floor(Math.random() * chars.length));
const nowIst = DateTime.now().setZone(CONFIG.timezone);
const booking_id = 'APT-' + nowIst.toFormat('yyyyMMdd') + '-' + rand;

return [{
  json: {
    hospital_name: CONFIG.hospital_name,
    support_phone: CONFIG.support_phone,
    address: CONFIG.address,
    timezone: CONFIG.timezone,
    services: CONFIG.services,
    rules: CONFIG.rules,
    rules_text: CONFIG.rules.map((r) => '- ' + r).join('\n'),
    patient_name: name,
    email: email,
    phone: phone,
    service_name: service,
    booking_id: booking_id,
    submitted_at: nowIst.toISO(),
    is_valid: errors.length === 0,
    errors: errors
  }
}];
