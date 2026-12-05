export function calculate({ employees, hours, rate, automation }) {
  const values = [employees, hours, rate, automation];
  if (values.some(value => !Number.isFinite(value) || value < 0) || !Number.isInteger(employees) || hours > 168 || automation > 100) throw new RangeError('Invalid assumptions');
  const monthlyHours = employees * hours * (52 / 12) * automation / 100;
  return { hours: monthlyHours, value: monthlyHours * rate };
}
