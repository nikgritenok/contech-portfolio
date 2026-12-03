export function calculate({ employees, hours, rate, automation, setup, support }) {
  const values = [employees, hours, rate, automation, setup, support];
  if (values.some(value => !Number.isFinite(value) || value < 0) || !Number.isInteger(employees) || automation > 100) throw new RangeError('Invalid assumptions');
  const monthlyHours = employees * hours * (52 / 12) * automation / 100;
  const value = monthlyHours * rate;
  const net = value - support;
  return { hours: monthlyHours, value, net, payback: net > 0 ? setup / net : null };
}
