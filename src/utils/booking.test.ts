import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmail,
  validatePhaseOne,
  validateBookingForm,
  getSaoPauloClock,
  getAvailableDays,
  getDefaultQuickSelection,
  getCustomScheduleBounds,
  validateCustomDateTime,
  buildWhatsAppBookingMessage,
  buildWhatsAppBookingUrl,
  shouldDismissSheet,
} from './booking';

test('getSaoPauloClock converts UTC timestamps accurately to America/Sao_Paulo (UTC-3)', () => {
  const sp = getSaoPauloClock(new Date('2026-12-11T11:30:00Z')); // Fri 08:30 SP
  assert.deepEqual(sp, {
    year: 2026,
    month: 12,
    day: 11,
    hour: 8,
    minute: 30,
  });
});

test('getAvailableDays ALWAYS includes Today (non-Sunday) and marks past slots disabled', () => {
  // Fri Dec 11, 2026 at 13:00 SP (16:00Z)
  const days = getAvailableDays(new Date('2026-12-11T16:00:00Z'));

  assert.equal(days.length, 5);
  assert.deepEqual(
    days.map((d) => d.iso),
    ['2026-12-11', '2026-12-12', '2026-12-14', '2026-12-15', '2026-12-16']
  );
  assert.equal(days[0].isToday, true);
  assert.equal(days[0].chipTopLabel, 'Hoje');
  assert.deepEqual(days[0].timeSlots, [
    { time: '09:00', disabled: true },
    { time: '10:30', disabled: true },
    { time: '14:00', disabled: false },
    { time: '16:00', disabled: false },
    { time: '18:00', disabled: false },
  ]);
  assert.deepEqual(days[0].availableSlots, ['14:00', '16:00', '18:00']);

  // Saturday Dec 12 -> morning only
  assert.equal(days[1].isSaturday, true);
  assert.deepEqual(days[1].availableSlots, ['09:00', '10:30']);

  // Zero Sundays
  assert.equal(days.some((d) => d.dayOfWeek === 0), false);
});

test('after clinic hours, Today stays visible with all slots disabled while next valid day is pre-selected', () => {
  // Fri Dec 11, 2026 at 19:30 SP (22:30Z) -> past 18:00
  const days = getAvailableDays(new Date('2026-12-11T22:30:00Z'));

  assert.equal(days.length, 5);
  assert.equal(days[0].iso, '2026-12-11');
  assert.equal(days[0].isToday, true);
  assert.equal(days[0].hasAvailableSlots, false);
  assert.equal(days[0].timeSlots.every((s) => s.disabled), true);

  // Default selection skips closed Today and picks Saturday Dec 12 at 09:00
  const initial = getDefaultQuickSelection(days);
  assert.deepEqual(initial, { dayIso: '2026-12-12', timeSlot: '09:00' });
});

test('getAvailableDays on Sunday skips Sunday and returns Mon–Fri', () => {
  const days = getAvailableDays(new Date('2026-12-13T13:00:00Z')); // Sun 10:00 SP
  assert.equal(days.length, 5);
  assert.deepEqual(
    days.map((d) => d.iso),
    ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']
  );
  assert.equal(days.some((d) => d.dayOfWeek === 0), false);
});

test('getCustomScheduleBounds shifts default/min date to next valid clinic day after hours', () => {
  // Fri Dec 11 at 19:30 SP -> past 18:00
  const afterHours = getCustomScheduleBounds(new Date('2026-12-11T22:30:00Z'));
  assert.equal(afterHours.todayHasCustomTimeLeft, false);
  assert.equal(afterHours.minDateIso, '2026-12-12');
  assert.equal(afterHours.defaultDateIso, '2026-12-12');
  assert.equal(afterHours.defaultTime, '09:00');

  // Fri Dec 11 at 13:10 SP -> still open until 18:00
  const midDay = getCustomScheduleBounds(new Date('2026-12-11T16:10:00Z'));
  assert.equal(midDay.todayHasCustomTimeLeft, true);
  assert.equal(midDay.minDateIso, '2026-12-11');
  assert.equal(midDay.defaultDateIso, '2026-12-11');
  assert.equal(midDay.defaultTime, '13:15');
});

test('validateCustomDateTime blocks past dates, Sundays, closed today, past/current hour today, and outside clinic hours', () => {
  const friMidday = new Date('2026-12-11T16:10:00Z'); // Fri Dec 11, 13:10 SP
  const friNight = new Date('2026-12-11T22:30:00Z'); // Fri Dec 11, 19:30 SP

  // 1. Past date
  assert.ok(validateCustomDateTime('2026-12-10', '10:00', friMidday).dateError);

  // 2. Sunday
  assert.ok(validateCustomDateTime('2026-12-13', '10:00', friMidday).dateError);

  // 3. Today when already after closing hours
  assert.ok(validateCustomDateTime('2026-12-11', '19:45', friNight).dateError);

  // 4. Today with time <= current SP time (13:10)
  assert.ok(validateCustomDateTime('2026-12-11', '13:10', friMidday).timeError);
  assert.ok(validateCustomDateTime('2026-12-11', '11:00', friMidday).timeError);

  // 5. Today with valid future time inside business hours
  const validToday = validateCustomDateTime('2026-12-11', '14:30', friMidday);
  assert.equal(validToday.dateError, undefined);
  assert.equal(validToday.timeError, undefined);
  assert.equal(validToday.formattedDayLabel, 'Hoje (Sex, 11 Dez)');

  // 6. Outside weekday business hours
  assert.ok(validateCustomDateTime('2026-12-14', '08:30', friMidday).timeError);
  assert.ok(validateCustomDateTime('2026-12-14', '18:30', friMidday).timeError);

  // 7. Saturday afternoon blocked, Saturday morning accepted
  assert.ok(validateCustomDateTime('2026-12-12', '14:00', friMidday).timeError);
  const validSat = validateCustomDateTime('2026-12-12', '11:30', friMidday);
  assert.equal(validSat.dateError, undefined);
  assert.equal(validSat.timeError, undefined);
  assert.equal(validSat.formattedDayLabel, 'Sáb, 12 Dez');
});

test('validatePhaseOne validates name and email before advancing to Phase 2', () => {
  assert.equal(isValidEmail('paciente@gmail.com'), true);
  assert.equal(isValidEmail('invalido'), false);

  const bad = validatePhaseOne({ name: ' ', email: 'sem-arroba' });
  assert.ok(bad.name);
  assert.ok(bad.email);

  const ok = validatePhaseOne({ name: 'Lucas Mendes', email: 'lucas@email.com' });
  assert.deepEqual(ok, {});
});

test('validateBookingForm rejects disabled past slot and Saturday afternoon slot', () => {
  const days = getAvailableDays(new Date('2026-12-11T16:00:00Z')); // Fri 13:00 SP

  // 10:30 on Today (Fri) is past/disabled -> rejected
  const pastToday = validateBookingForm(
    {
      treatmentId: 'lentes',
      dayIso: '2026-12-11',
      timeSlot: '10:30',
      name: 'Mariana Costa',
      email: 'mariana@email.com',
    },
    days
  );
  assert.ok(pastToday.timeSlot);

  // 14:00 on Saturday -> rejected
  const satAfternoon = validateBookingForm(
    {
      treatmentId: 'lentes',
      dayIso: '2026-12-12',
      timeSlot: '14:00',
      name: 'Mariana Costa',
      email: 'mariana@email.com',
    },
    days
  );
  assert.ok(satAfternoon.timeSlot);

  // 10:30 on Saturday -> accepted
  const validSat = validateBookingForm(
    {
      treatmentId: 'lentes',
      dayIso: '2026-12-12',
      timeSlot: '10:30',
      name: 'Mariana Costa',
      email: 'mariana@email.com',
    },
    days
  );
  assert.deepEqual(validSat, {});
});

test('buildWhatsAppBookingMessage & buildWhatsAppBookingUrl target official clinic number', () => {
  const msg = buildWhatsAppBookingMessage({
    treatmentLabel: 'Estética & Lentes',
    dayLabel: 'Sex, 18 Dez',
    timeSlot: '15:30',
    name: '  Lucas Almeida ',
    email: ' lucas@email.com ',
  });

  assert.ok(
    msg.startsWith(
      'Olá, tudo bem? Gostaria de agendar uma consulta na Clínica Dr. Guilherme. Vocês poderiam me passar as informações?'
    )
  );
  assert.ok(msg.includes('Dia preferido: Sex, 18 Dez'));
  assert.ok(msg.includes('Horário preferido: 15:30'));

  const url = buildWhatsAppBookingUrl({
    treatmentLabel: 'Avaliação Geral',
    dayLabel: 'Sáb, 12 Dez',
    timeSlot: '09:00',
    name: 'Ana Paula',
    email: 'ana@email.com',
  });
  assert.ok(url.startsWith('https://wa.me/5511992159417?text='));
  assert.ok(decodeURIComponent(url.split('?text=')[1]).includes('09:00'));
});

test('shouldDismissSheet supports distance threshold and fast velocity flick', () => {
  assert.equal(shouldDismissSheet(120, 600), true);
  assert.equal(shouldDismissSheet(50, 150), true);
  assert.equal(shouldDismissSheet(40, 800), false);
  assert.equal(shouldDismissSheet(-30, 100), false);
});
