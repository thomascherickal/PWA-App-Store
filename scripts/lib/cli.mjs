import { pathToFileURL } from 'node:url';

/** Runs `main` when the calling file is the script Node was started with. */
export function runIfMain(moduleUrl, main, proc = process) {
  if (!proc.argv[1] || moduleUrl !== pathToFileURL(proc.argv[1]).href) return false;
  main(proc.argv.slice(2)).then(
    (code) => proc.exit(code),
    (error) => {
      console.error(error.message);
      proc.exit(1);
    },
  );
  return true;
}
