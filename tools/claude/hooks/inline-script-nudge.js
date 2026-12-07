#!/usr/bin/env node
// Claude Code hook: register it for PreToolUse with matcher Bash. When a Bash command carries a long
// inline python or node body, it adds a note for the agent to write the script with Write and run the
// file instead. It does the same when a command writes a file from a long heredoc (`cat > f <<'EOF'`,
// `tee f <<EOF`) and tells the agent to use Write. It never blocks or decides; on any error it stays
// silent. Settings may register it once per `if` rule with the command as an argument, which keeps the
// handlers distinct; the hook ignores it.
'use strict';

// A body is long above either limit: more than a few lines, or a one-liner chained with `;`.
const MAX_LINES = 5;
const MAX_CHARS = 400;

// The interpreter as a command word, not the end of a file name such as `x.py`.
const INTERPRETER = String.raw`(?<![\w.-])(python3?|py|node)`;

// A heredoc fed to python or node as its script: `python3 - <<'PY'`, `node <<EOF`.
const HEREDOC = new RegExp(INTERPRETER + String.raw`(?:\s+-[\w=-]+)*(?:\s+-(?:\s+[^\s<|;&]+)*)?\s*<<\s*(['"]?)([A-Za-z_]\w*)\2`, 'g');

// A quoted script argument: `python -c "..."`, `node -e '...'`.
const ARGUMENT = new RegExp(INTERPRETER + String.raw`(?:\s+-[\w=-]+)*?\s+-[ce]\s+(?=['"])`, 'g');

// One piece of a shell word: a single- or double-quoted string (a double-quoted one may escape its
// quote) or an escaped character, as in the `'\''` that puts an apostrophe into a single-quoted body.
const PIECE = /'([^']*)'|"((?:\\[\s\S]|[^"\\])*)"|\\([\s\S])/y;

// The text of the shell word that starts at `index`, without its quotes.
function shellWord(command, index) {
  let text = '';
  PIECE.lastIndex = index;
  for (let m; (m = PIECE.exec(command)); ) text += m[1] ?? m[2] ?? m[3];
  return text;
}

// A heredoc fed to cat or tee: `cat > f <<'EOF'`, `tee -a f <<EOF`, `cat <<'EOF' > f`. The words before the
// heredoc stay on one line; whether it writes a file is decided in fileWrites.
const FILE_HEREDOC = new RegExp(String.raw`(?<![\w.-])(cat|tee)((?:[ \t]+[^\s<|;&]+)*?)[ \t]*<<-?\s*(['"]?)([^\s'"<>|;&()]+)\3([^\n]*)`, 'g');

const language = name => (name === 'node' ? 'node' : 'python');

const measure = body => {
  const text = body.replace(/^\n+|\n+$/g, '');
  return { lines: text.split('\n').length, chars: text.length };
};

// The lines of the heredoc whose opening line ends at `end`, up to its delimiter.
function heredocBody(command, end, delimiter) {
  const rest = command.slice(end).split('\n').slice(1);
  const stop = rest.findIndex(line => line.trim() === delimiter);
  return rest.slice(0, stop < 0 ? rest.length : stop).join('\n');
}

// The inline bodies in a command, as { lang, lines, chars }.
function inlineBodies(command) {
  const found = [];
  const add = (name, body) => found.push({ lang: language(name), ...measure(body) });
  for (const m of command.matchAll(HEREDOC)) {
    const rest = command.slice(m.index + m[0].length).split('\n').slice(1);
    const end = rest.indexOf(m[3]);
    add(m[1], rest.slice(0, end < 0 ? rest.length : end).join('\n'));
  }
  for (const m of command.matchAll(ARGUMENT)) add(m[1], shellWord(command, m.index + m[0].length));
  return found;
}

// The heredocs that write a file, as { lines, chars }: cat with an output redirect, or tee with a file.
function fileWrites(command) {
  const found = [];
  for (const m of command.matchAll(FILE_HEREDOC)) {
    const [, program, before, , delimiter, after] = m;
    // Writing to /dev/null is not writing a file.
    const real = target => target && target !== '/dev/null';
    const redirects = `${before} ${after}`.matchAll(/(?:^|\s)\d*>>?(?!&)\s*([^\s&]+)/g);
    const writes = program === 'tee'
      ? before.split(/\s+/).some(word => real(word) && !word.startsWith('-'))
      : [...redirects].some(r => real(r[1]));
    if (writes) found.push(measure(heredocBody(command, m.index + m[0].length - after.length, delimiter)));
  }
  return found;
}

const isLong = b => b.lines > MAX_LINES || b.chars > MAX_CHARS;

function nudge(command) {
  const long = inlineBodies(command).find(isLong);
  if (long) {
    return `This Bash command carries an inline ${long.lang} body of ${long.lines} lines and ${long.chars} characters. ` +
      'Next time, write it to the scratchpad with Write and run the file.';
  }
  const write = fileWrites(command).find(isLong);
  if (write) {
    return `This Bash command writes a file from a heredoc of ${write.lines} lines and ${write.chars} characters. ` +
      'Next time, write the file with the Write tool.';
  }
  return null;
}

let data = '';
process.stdin.on('data', c => (data += c));
process.stdin.on('end', () => {
  try {
    const input = JSON.parse(data);
    const note = input.tool_name === 'Bash' && nudge(String(input.tool_input.command));
    if (note) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: note } }));
  } catch {}
  process.exit(0);
});
