/**
 * One queue for every carpet on the page. Drawing a carpet blocks the main thread, so the queue
 * draws one, then yields to the browser before the next, as the demo did, and the page keeps
 * scrolling while carpets appear.
 */
type Job = () => void;

const jobs: Job[] = [];
let running = false;

function next() {
  const job = jobs.shift();
  if (!job) {
    running = false;
    return;
  }
  job();
  setTimeout(next, 0);
}

/** Adds a drawing job and returns a function that takes it out again, if it hasn't run yet. */
export function enqueueDraw(job: Job): () => void {
  jobs.push(job);
  if (!running) {
    running = true;
    setTimeout(next, 0);
  }
  return () => {
    const i = jobs.indexOf(job);
    if (i >= 0) jobs.splice(i, 1);
  };
}
