const enc = (data) => btoa(String.fromCharCode(...data))

export function sealAccountRequest(payload, key) {
  const pair = nacl.box.keyPair(),
    nonce = nacl.randomBytes(nacl.box.nonceLength)
  const raw = new TextEncoder().encode(JSON.stringify(payload))
  const box = nacl.box(raw, nonce, key, pair.secretKey)
  return { op: 'secret', box: enc(box), nonce: enc(nonce), pub: enc(pair.publicKey) }
}
