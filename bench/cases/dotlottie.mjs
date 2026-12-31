import { DotLottie } from '@lottiefiles/dotlottie-web';
import { lottie as data } from './pear.mjs';
DotLottie.setWasmUrl('/dotlottie.wasm');
export const make = (el, moving) => { const canvas = document.createElement('canvas'); canvas.width = canvas.height = 40 * devicePixelRatio; canvas.style.cssText = 'width:40px;height:40px'; el.append(canvas); const d = new DotLottie({ canvas, data, loop: true, autoplay: moving }); d.addEventListener('render', () => { el.done = true; }); if (!moving) d.addEventListener('load', () => d.setFrame(1)); };
export const seen = (el) => !!el.done;
