// Validate the grammar once, then change only whitespace outside string literals.
// Re-serializing parsed objects would lose large integers, duplicate keys and key order.
export const inputLimit = 1024 * 1024
const outputLimit = 4 * inputLimit
const utf8 = new TextEncoder()

export function formatJson(text, spaces = 2) {
  if (typeof text !== 'string' || ![0, 2, 4].includes(spaces)) throw new TypeError('Choose 0, 2 or 4 spaces.')
  if (text.length > inputLimit || utf8.encode(text).length > inputLimit) throw new RangeError('Input exceeds 1 MiB.')
  try {
    JSON.parse(text)
  } catch (error) {
    const location = error.message.match(/line (\d{1,7}) column (\d{1,7})/i)
    if (location) throw new SyntaxError(`Invalid JSON at line ${location[1]}, column ${location[2]}.`)
    throw new SyntaxError('Invalid JSON. Check quotes, commas and brackets.')
  }
  const indent = ' '.repeat(spaces)
  let result = ''
  let depth = 0
  let previous = ''
  const newline = () => spaces ? '\n' + indent.repeat(depth) : ''
  // The input has passed JSON.parse. Consume whole strings including escaped quotes.
  for (const [token] of text.matchAll(/"(?:[^"\\]|\\.)*"|[{}\[\],:]|[^\s{}\[\],:"]+/g)) {
    if (token === ']' || token === '}') {
      depth--
      if (previous !== '[' && previous !== '{') result += newline()
    } else if (['[', '{', ','].includes(previous)) {
      result += newline()
    }
    if ((token === '[' || token === '{') && ++depth > 128) throw new RangeError('Nesting exceeds 128 levels.')
    result += token === ':' && spaces ? ': ' : token
    if (result.length > outputLimit) throw new RangeError('Output exceeds 4 MiB. Try minifying.')
    previous = token
  }
  if (utf8.encode(result).length > outputLimit) throw new RangeError('Output exceeds 4 MiB. Try minifying.')
  return result
}
