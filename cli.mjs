import { formatJson, inputLimit } from './json-format.mjs'

const help = 'Usage: node cli.mjs [--indent=2 | --indent=4 | --minify | --check] < document.json'
async function main(args) {
  const mode = args[0] ?? '--indent=2'
  if (mode === '--help') return console.log(help)
  if (args.length > 1 || process.stdin.isTTY || !['--indent=2', '--indent=4', '--minify', '--check'].includes(mode)) {
    throw new Error(help)
  }
  const bytes = []
  let length = 0
  for await (const chunk of process.stdin) {
    length += chunk.length
    if (length > inputLimit) throw new RangeError('Input exceeds 1 MiB.')
    bytes.push(chunk)
  }
  const input = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(bytes))
  const output = formatJson(input, mode === '--indent=2' ? 2 : mode === '--indent=4' ? 4 : 0)
  if (mode !== '--check') process.stdout.write(output + '\n')
}

main(process.argv.slice(2)).catch(error => {
  console.error(error instanceof TypeError ? 'Use UTF-8 input.' : error.message)
  process.exitCode = 1
})
