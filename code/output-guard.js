// Output guard: verifies the AI email contains the exact date, time and booking ID with no placeholders or markup; otherwise sends a fixed template.
const d = $('Find free slot').first().json;
const ai = $input.first().json || {};
let body = '';
if (ai.output && typeof ai.output === 'object' && ai.output['Mail Body']) body = String(ai.output['Mail Body']);
else if (typeof ai.output === 'string') body = ai.output;
body = body.trim();

const problems = [];
if (!body) problems.push('empty body');
if (body) {
  if (!body.includes(d.appointment_date)) problems.push('appointment date missing');
  if (!body.includes(d.appointment_time)) problems.push('appointment time missing');
  if (!body.includes(d.booking_id)) problems.push('booking id missing');
  if (/\[[^\]]*\]/.test(body)) problems.push('placeholder found');
  if (body.includes('**')) problems.push('markdown bold found');
  if (/^\s*#/m.test(body)) problems.push('markdown heading found');
  if (body.includes('{{')) problems.push('template braces found');
  if (/<[^>]+>/.test(body)) problems.push('html found');
  if (body.length > 2500) problems.push('too long');
}

const rulesLines = d.rules.map((r) => '- ' + r).join('\n');
const fallback = 'Dear ' + d.patient_name + ',\n\n' +
  'Thank you for contacting ' + d.hospital_name + '. Your appointment has been scheduled.\n\n' +
  'Appointment Details\n' +
  'Booking ID: ' + d.booking_id + '\n' +
  'Service: ' + d.service_name + '\n' +
  'Date: ' + d.appointment_date + '\n' +
  'Time: ' + d.appointment_time + '\n' +
  'Location: ' + d.address + '\n\n' +
  'Important Instructions for Appointment Day\n' + rulesLines + '\n\n' +
  'To reschedule or cancel, please call ' + d.support_phone + ' and quote your Booking ID.\n\n' +
  'Thanks & Regards\n' + d.hospital_name;

const useFallback = problems.length > 0;
return [{ json: Object.assign({}, d, {
  mail_subject: 'Appointment Confirmed - ' + d.service_name + ' on ' + d.appointment_date + ' at ' + d.appointment_time + ' (' + d.booking_id + ')',
  mail_body: useFallback ? fallback : body,
  used_fallback: useFallback,
  ai_problems: problems
}) }];
