import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectWords, toPage } from '../lib/pdf-selection.ts';

for (const mode of ['text','box']) {
  test(mode + ' extracts a payment term in either direction', () => {
    const a = {x:208,y:249}, b = {x:250,y:269};
    for (const [from,to] of [[a,b],[b,a]]) {
      const r = selectWords(mode,from,to);
      assert.equal(r.text, '30 days');
      assert.equal(r.value, '30 days');
    }
  });
  test(mode + ' handles a tap and rejects blank space or both amounts', () => {
    const p = {x:349,y:341}, z = {x:5,y:5};
    assert.equal(selectWords(mode,p,p).value,'60 days');
    assert.equal(selectWords(mode,z,z).value,null);
    assert.equal(selectWords(mode,{x:200,y:249},{x:376,y:352}).value,null);
  });
}
test('a cropped page still resolves document coordinates after scaling', () => {
  for (const scale of [.6,1,1.4]) {
    const p = toPage(20+215*scale,44*scale,{left:20,top:-215*scale,width:460*scale,height:550*scale});
    assert.equal(selectWords('text',p,p).value,'30 days');
  }
});
