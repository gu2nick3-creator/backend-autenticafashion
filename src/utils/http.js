export function ok(res, data, message) {
  return res.json({ ok: true, message, data });
}

export function fail(res, status, message) {
  return res.status(status).json({ ok: false, message });
}
