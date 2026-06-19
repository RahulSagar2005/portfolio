/**
 * Typewriter — cycles through an array of strings, typing each one and
 * deleting it before the next. Infinite loop.
 *
 * Respects prefers-reduced-motion: if set, it just paints the first string
 * and stops — no animation.
 */
export class Typewriter {
  /**
   * @param {HTMLElement} el - target element (textContent is set on it)
   * @param {string[]} words - strings to cycle through
   * @param {object} [opts]
   * @param {number} [opts.typeSpeed=80]  - ms per character while typing
   * @param {number} [opts.deleteSpeed=40] - ms per character while deleting
   * @param {number} [opts.pauseTime=1600] - ms to hold the full word
   */
  constructor(el, words, opts = {}) {
    this.el = el;
    this.words = words;
    this.typeSpeed = opts.typeSpeed ?? 80;
    this.deleteSpeed = opts.deleteSpeed ?? 40;
    this.pauseTime = opts.pauseTime ?? 1600;
    this.wordIndex = 0;
    this.charIndex = 0;
    this.isDeleting = false;
    this._timer = null;
    this._reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  start() {
    if (!this.el) return;
    if (this._reduced || !this.words.length) {
      this.el.textContent = this.words[0] ?? '';
      return;
    }
    this._tick();
  }

  stop() {
    if (this._timer) {
      clearTimeout(this._timer);
      this._timer = null;
    }
  }

  _tick() {
    const word = this.words[this.wordIndex];

    if (this.isDeleting) {
      this.charIndex = Math.max(0, this.charIndex - 1);
    } else {
      this.charIndex = Math.min(word.length, this.charIndex + 1);
    }
    this.el.textContent = word.slice(0, this.charIndex);

    let delay = this.isDeleting ? this.deleteSpeed : this.typeSpeed;

    if (!this.isDeleting && this.charIndex === word.length) {
      // Word complete — pause, then start deleting.
      delay = this.pauseTime;
      this.isDeleting = true;
    } else if (this.isDeleting && this.charIndex === 0) {
      // Word gone — move to next.
      this.isDeleting = false;
      this.wordIndex = (this.wordIndex + 1) % this.words.length;
      delay = this.typeSpeed;
    }

    this._timer = setTimeout(() => this._tick(), delay);
  }
}
