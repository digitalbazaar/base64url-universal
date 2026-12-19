/*!
 * Copyright (c) 2018-2022 Digital Bazaar, Inc. All rights reserved.
 */

export function encode(input, encoding = 'utf8') {
  const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input, encoding);
  return bytes.toString('base64url');
}

export function decode(input) {
  return Buffer.from(input.toString(), 'base64url');
}
