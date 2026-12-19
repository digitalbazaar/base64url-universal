/*!
 * Copyright (c) 2018-2022 Digital Bazaar, Inc. All rights reserved.
 */

import chai from 'chai';
import chaiBytes from 'chai-bytes';
chai.use(chaiBytes);
const should = chai.should();

import {encode, decode} from '../lib/index.js';
const testString = 'The quick brown fox jumps over the lazy dog.';
const testEncoding =
  'VGhlIHF1aWNrIGJyb3duIGZveCBqdW1wcyBvdmVyIHRoZSBsYXp5IGRvZy4';

describe('base64url-universal APIs', () => {
  describe('encode', () => {
    it('should properly encode a Uint8Array', async () => {
      const result = encode(_strToUint8Array(testString));
      result.should.equal(testEncoding);
    });
    it('should properly encode a string', async () => {
      const result = encode(testString);
      result.should.equal(testEncoding);
    });
    it('throws TypeError on invalid input', async () => {
      let result;
      let error;
      try {
        // attempt to provide a number as a parameter
        result = encode(1235232);
      } catch(e) {
        error = e;
      }
      should.not.exist(result);
      should.exist(error);
      (error instanceof TypeError).should.be.true;
    });
  }); // end encode

  describe('decode', () => {
    it('should properly decode data', async () => {
      const result = decode(testEncoding);
      result.should.equalBytes(_strToUint8Array(testString));
    });
  }); // end decode
});

function _strToUint8Array(data) {
  if(typeof data === 'string') {
    // convert data to Uint8Array
    return new TextEncoder().encode(data);
  }
  if(!(data instanceof Uint8Array)) {
    throw new TypeError('"data" be a string or Uint8Array.');
  }
  return data;
}

describe('base64url compatibility', () => {
  it('round-trips UTF-8 text with URL-safe characters', async () => {
    const text = '💩東京café';
    const encoded = '8J-SqeadseS6rGNhZsOp';
    encode(text).should.equal(encoded);
    decode(encoded).should.equalBytes(_strToUint8Array(text));
  });

  it('encodes only the selected view and omits padding', async () => {
    const bytes = new Uint8Array([0, 251, 255, 0]);
    encode(bytes.subarray(1, 3)).should.equal('-_8');
    encode(bytes.subarray(1, 2)).should.equal('-w');
    encode('').should.equal('');
    decode('').should.equalBytes(new Uint8Array());
  });

  if(typeof Buffer !== 'undefined') {
    it('preserves Node input encodings and Buffer results', async () => {
      encode('fbff', 'hex').should.equal('-_8');
      for(const input of ['-_8', '+/8=', ' +/8\n', Buffer.from('-_8')]) {
        const bytes = decode(input);
        Buffer.isBuffer(bytes).should.equal(true);
        bytes.should.equalBytes(Buffer.from([251, 255]));
      }
    });

    it('uses Node decoding for malformed non-ASCII input', async () => {
      for(const input of ['éQQ', 'éQUJD', 'éQQQ']) {
        decode(input).should.equalBytes(Buffer.from(input, 'base64url'));
      }
    });
  }
});
