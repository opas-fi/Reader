import {it,expect} from 'vitest';
import {clipboardText} from '../../e2e/clipboard-text';
it.each(['First\nSecond','First\r\nSecond','First\r\nSecond\r\n'])('compares only platform newline differences for %j',text=>{
 expect(clipboardText(text)).toBe(text.endsWith('\n')?'First\nSecond\n':'First\nSecond');
});
it('preserves spaces, punctuation, Arabic, Finnish accents, lone CR and edition ordering',()=>{
 const original='  Hän, Jumala\r\nبِسْمِ الله\runtouched ';
 expect(clipboardText(original)).toBe('  Hän, Jumala\nبِسْمِ الله\runtouched ');
 expect(clipboardText('Second\r\nFirst')).not.toBe('First\nSecond');
 expect(clipboardText('First \r\nSecond')).not.toBe('First\nSecond');
});
