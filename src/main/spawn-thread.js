// === Starting a program without freezing Vex =================================
//
// child_process.spawn does not return until Windows has started the program,
// and Windows checks an unsigned one first. For Vex's own game watcher that took
// 1.1 s (measured 2026-12-22), during which the main process, and with it every
// window and its X, stood still. Here the start happens on a worker thread.
//
// spawnOnThread(file, args, options) gives back what the caller needs of a
// ChildProcess: `pid` (once it is known), stdout ('data'), 'exit', 'error' and
// kill(). There is no stdin and no stderr. Use it for a program that is started
// while people use Vex and that Windows may stop to check; Windows' own tools
// start in about 10 ms and do not need it.
const { Worker } = require('worker_threads');
const { EventEmitter } = require('events');
const { StringDecoder } = require('string_decoder');

// Kept as text so it runs the same from the packed app.asar and from source.
const CODE = `
const { parentPort, workerData: d } = require('worker_threads');
const fail = (err) => parentPort.postMessage({ type: 'error', message: err.message, code: err.code });
try {
  const child = require('child_process').spawn(d.file, d.args, d.options);
  child.on('error', fail);
  child.on('close', (code) => parentPort.postMessage({ type: 'exit', code }));
  if (child.pid) parentPort.postMessage({ type: 'pid', pid: child.pid });
  if (child.stdout) child.stdout.on('data', (data) => parentPort.postMessage({ type: 'data', data }));
} catch (err) { fail(err); }
`;

function spawnOnThread(file, args = [], options = {}, { WorkerImpl = Worker, killPid = (pid) => process.kill(pid) } = {}) {
  const child = new EventEmitter();
  child.stdout = new EventEmitter();
  child.pid = undefined;
  let decoder = null, over = false, killed = false;
  child.stdout.setEncoding = (encoding) => { decoder = new StringDecoder(encoding); };
  const end = (name, value) => { if (over) return; over = true; child.pid = undefined; child.emit(name, value); };
  const worker = new WorkerImpl(CODE, { eval: true, workerData: { file, args, options } });
  worker.unref();                                    // never holds Vex open
  worker.on('message', (m) => {
    if (m.type === 'pid') { child.pid = m.pid; if (killed) child.kill(); }
    else if (m.type === 'data') { const bytes = Buffer.from(m.data); child.stdout.emit('data', decoder ? decoder.write(bytes) : bytes); }
    else if (m.type === 'exit') end('exit', m.code);
    else if (m.type === 'error') end('error', Object.assign(new Error(m.message), { code: m.code }));
  });
  worker.on('error', (err) => end('error', err));
  worker.on('exit', () => end('exit', null));
  // Asked for before the program has started: it is ended as soon as it has.
  child.kill = () => {
    killed = true;
    if (over || !child.pid) return false;
    try { killPid(child.pid); return true; }
    catch (err) { if (err.code === 'ESRCH') return false; throw err; }
  };
  return child;
}

module.exports = { spawnOnThread };
