import { JANUARY_COLORS } from "../../shared/color";
import { createAudio, createDivWithElements, goHome, randomIntegerInRange, removeByClassName, setBackground } from "../../shared/helpers";
import { move, setUpSpeech, longestTimeOut } from "./out.helpers";
import './out.css';
import { getTime, goToNextKindOfWeather } from "../../shared/time/time";
import { playIfAllowed } from "../../shared/sound";
import { expectLetters } from "../../shared/helpers";
import { setUpWindow } from "../january/january";

const GETMEOUTTAHERE = 'desolation';

export function escapeOut(howLongOut: number) {
  // `counter` is written to localStorage by out() and move(); reading it from
  // sessionStorage always missed, so howLong was always 0 and timeOut never grew.
  const storedCounter = parseInt(localStorage.getItem('counter') ?? '', 10);
  const counter = Number.isNaN(storedCounter) ? howLongOut : storedCounter;
  const howLong = howLongOut - counter;
  const timeOut = parseInt(localStorage.getItem('timeOut') ?? '0', 10);
  localStorage.setItem('timeOut', `${timeOut + howLong}`);
  const howManyTimesHaveYouGoneOut = parseInt(localStorage.getItem('wanderCount') ?? '0', 10);
  localStorage.setItem('wanderCount', `${howManyTimesHaveYouGoneOut + 1}`);
  setTimeout(() => {
    removeByClassName('out');
    if (getTime().getMonth() === 0) {
      goToNextKindOfWeather();
      setUpWindow();
    } else {
      goHome();
    }
  }, 10);
}

export function out() {
  const howLongOut = longestTimeOut();
  const isJanuary = getTime().getMonth() === 0;
  document.addEventListener('keydown', e => expectLetters(e, 0, GETMEOUTTAHERE, () => {
    if (isJanuary) {
      escapeOut(howLongOut);
    }
}), { once: true });
  const all = document.getElementsByTagName('html')[0];
  setBackground(JANUARY_COLORS.gray);
  if (isJanuary) {
    console.log('The gray is infinite, and not much happens here, at least not in January... Some say it\'s the most fundamental reality. If you can find your way out, you\'ll be able to get in, but otherwise it\'s just kinda like this forever :(. Try catching a snowflake.');
  } else { // February
    console.log('Patience. This too shall pass.')
  }
  const audio = createAudio(new URL('../../assets/audio/desolation.mp3', import.meta.url), ['music'], 'window-out-audio');
  audio.currentTime = 160.0;
  audio.loop = true;

  const datalist = document.createElement('datalist');
  datalist.id='utterances';
  for (let i = 0; i < 4; i++) {
    const option = document.createElement('option');
    option.id = `utterance${i}`;
    datalist.append(option);
  }
  const input = document.createElement('input');
  input.type = 'text';
  input.id = 'speak';
  input.setAttribute('list', 'utterances');
  const container = createDivWithElements([audio, input, datalist], ['out', 'window'], 'out-container');
  all.append(container);
  setUpSpeech(0, ['', '', '', '']);
  localStorage.setItem('counter', `${howLongOut}`);
  playIfAllowed(audio);
  move(howLongOut, howLongOut, container);
}