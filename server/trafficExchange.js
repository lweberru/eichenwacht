// Disabled unless a reviewed public HTTPS link and a Berlin launch day are supplied.
// Do not accept query parameters, credentials, URL fragments or redirects from a request.
export const exchangeKey = 'browsergamestop_exchange'
export function trialForDay({ BGT_EXCHANGE_URL: url, BGT_EXCHANGE_START: start, BGT_EXCHANGE_TAGGED: tagged }, today) {
  if (!url || !/^https:\/\/browsergamestop\.com\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\/?$/.test(url)) return null
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !Number.isFinite(Date.parse(start)) ||
      new Date(start).toISOString().slice(0, 10) !== start) return null
  const day = 1 + (Date.parse(today) - Date.parse(start)) / 86400000
  return day >= 1 && day <= 30 ? { url, day, tagged: tagged === '1' } : null
}

export function exchangeFooter(body, trial) {
  if (!trial) return body
  return Buffer.from(body.toString().replace(/<template id="exchange-slot">([\s\S]*?)<\/template>/,
    (_, item) => item.replace('<a data-exchange ', '<a href="' + trial.url + '" data-exchange ')))
}
