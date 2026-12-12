async function kunci(bits) {
  // Web Crypto (cepat) bila tersedia, kalau tidak pakai forge (lebih lambat)
  if (globalThis.crypto && crypto.subtle) {
    const k = await crypto.subtle.generateKey(
      {name: 'RSASSA-PKCS1-v1_5', modulusLength: bits, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256'},
      true, ['sign', 'verify']);
    const der = new Uint8Array(await crypto.subtle.exportKey('pkcs8', k.privateKey));
    let s = ''; for (const b of der) s += String.fromCharCode(b);
    const priv = forge.pki.privateKeyFromAsn1(forge.asn1.fromDer(s));
    return {privateKey: priv, publicKey: forge.pki.setRsaPublicKey(priv.n, priv.e)};
  }
  return forge.pki.rsa.generateKeyPair({bits, e: 0x10001});
}
async function buat(v) {
  const keys = await kunci(Number(v.bits));
  const cert = forge.pki.createCertificate();
  cert.publicKey = keys.publicKey;
  cert.serialNumber = '01' + forge.util.bytesToHex(forge.random.getBytesSync(8));
  cert.validity.notBefore = new Date();
  cert.validity.notAfter = new Date();
  cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + Number(v.years));
  const subj = ['CN', 'OU', 'O', 'L', 'ST', 'C'].filter(n => v[n] && v[n].trim()).map(n => ({
    type: forge.pki.oids[{CN: 'commonName', OU: 'organizationalUnitName', O: 'organizationName',
      L: 'localityName', ST: 'stateOrProvinceName', C: 'countryName'}[n]],
    value: n === 'C' ? v[n].trim().toUpperCase() : v[n].trim(),
    valueTagClass: n === 'C' ? forge.asn1.Type.PRINTABLESTRING : forge.asn1.Type.UTF8
  }));
  cert.setSubject(subj);
  cert.setIssuer(subj);
  cert.setExtensions([{name: 'subjectKeyIdentifier'}]);
  cert.sign(keys.privateKey, forge.md.sha256.create());
  const p12 = forge.pkcs12.toPkcs12Asn1(keys.privateKey, [cert], v.pass, {algorithm: '3des', friendlyName: v.alias});
  const bin = forge.asn1.toDer(p12).getBytes();
  const der = forge.asn1.toDer(forge.pki.certificateToAsn1(cert)).getBytes();
  const fp = md => { md.update(der); return md.digest().toHex().toUpperCase().match(/../g).join(':'); };
  return {
    p12: Uint8Array.from(bin, c => c.charCodeAt(0)),
    certPem: forge.pki.certificateToPem(cert),
    sha1: fp(forge.md.sha1.create()),
    sha256: fp(forge.md.sha256.create())
  };
}
