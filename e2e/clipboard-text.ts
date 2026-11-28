/** Native Windows clipboard round trips use CRLF. Preserve every other character. */
export function clipboardText(text:string):string {
 return text.replace(/\r\n/g,'\n');
}
