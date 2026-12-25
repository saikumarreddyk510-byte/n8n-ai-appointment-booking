// Find free slot: duplicate check, then a random free 30-minute slot from today + 3 days (Asia/Kolkata), skipping Sundays, holidays and lunch.
const HOLIDAYS = ['2026-12-25', '2027-01-01', '2027-01-26', '2027-08-15', '2027-10-02'];
const base = $('Validate & Config').first().json;
const tz = base.timezone;
const now = DateTime.now().setZone(tz);

const rows = $input.all()
  .map((i) => i.json)
  .filter((r) => r && r['Booking ID'] && String(r['Status'] || '').trim().toLowerCase() !== 'cancelled');

for (const r of rows) {
  const sameEmail = String(r['Email'] || '').trim().toLowerCase() === base.email;
  const sameService = String(r['Service'] || '').trim() === base.service_name;
  if (!sameEmail || !sameService) continue;
  const when = DateTime.fromISO(String(r['Appointment ISO'] || ''), { setZone: true });
  if (when.isValid && when > now) {
    return [{ json: Object.assign({}, base, {
      duplicate: true,
      existing_booking_id: r['Booking ID'],
      appointment_date: r['Appointment Date'],
      appointment_time: r['Appointment Time'],
      slot_key: '',
      appointment_iso: '',
      appointment_end_iso: ''
    }) }];
  }
}

const taken = {};
for (const r of rows) {
  if (r['Slot Key']) taken[String(r['Slot Key']).trim()] = true;
}

for (let d = 0; d < 14; d++) {
  const day = now.startOf('day').plus({ days: 3 + d });
  if (day.weekday === 7) continue;
  if (HOLIDAYS.includes(day.toFormat('yyyy-MM-dd'))) continue;
  const free = [];
  for (let m = 9 * 60; m <= 17 * 60 + 30; m += 30) {
    if (m >= 13 * 60 && m < 14 * 60) continue;
    const slot = day.plus({ minutes: m });
    const key = slot.toFormat('yyyy-MM-dd HH:mm') + ' ' + base.service_name;
    if (!taken[key]) free.push({ slot: slot, key: key });
  }
  if (free.length > 0) {
    const pick = free[Math.floor(Math.random() * free.length)];
    return [{ json: Object.assign({}, base, {
      duplicate: false,
      slot_key: pick.key,
      appointment_iso: pick.slot.toISO(),
      appointment_end_iso: pick.slot.plus({ minutes: 30 }).toISO(),
      appointment_date: pick.slot.toFormat('cccc, dd LLLL yyyy'),
      appointment_time: pick.slot.toFormat('h:mm a')
    }) }];
  }
}

throw new Error('No free slot available in the next 14 days for ' + base.service_name);
