export class Mutex {
  #last = Promise.resolve();

  lock() {
    let release;
    const turn = new Promise((done) => { release = done; });
    const ready = this.#last.then(() => release);
    this.#last = turn;
    return ready;
  }  async run(work) {
    const release = await this.lock();
    try {
      return await work();
    } finally {
      release();
    }
  }
}
