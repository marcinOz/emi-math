import { play } from "../audio";
import { cues, type Cue } from "./cues";
export { cues, type Cue };
export function speak(key: Cue) {
  play({ caption: cues[key], recording: `bao-${key}.mp3` });
}
