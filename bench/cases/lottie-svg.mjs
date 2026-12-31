import lottie from 'lottie-web/build/player/lottie_light.js';
import { lottie as data } from './pear.mjs';
export const make = (el, moving) => { lottie.loadAnimation({ container: el, renderer: 'svg', loop: true, autoplay: moving, animationData: structuredClone(data) }); };
export const seen = (el) => !!el.querySelector('path');
