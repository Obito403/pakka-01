import React from "react";
import { CineVideo } from "../cine/CineVideo";
import { registerTextW } from "../cine/gfx3";
import * as C from "../characters/cast";
import { UPI_SHOTS } from "./shots";
import subs from "./subs.json";
import mouth from "./mouth.json";
import visemes from "./visemes.json";
import textw from "./textw.json";

// UPI 24 hours: the standard settings for a new video (ink outlines, parallax 1.45, brand subtitles from the SRT).
// Text is sized from real measured Tamil widths (tools/text-widths.py -> textw.json), so nothing overflows its box.
registerTextW(textw as Record<string, number>);

const cast = {
  ravi: C.RAVI,
  murugan: C.MURUGESAN,
  kannan: C.KANNAN,
  meena: C.MEENA,
  c1: C.CUSTOMER1,
  c2: C.CUSTOMER2,
  auto: C.AUTO_DRIVER,
  kav: C.KAVITHA,
  helper: C.HELPER,
};

export const UpiStory: React.FC = () => (
  <CineVideo
    shots={UPI_SHOTS}
    subs={subs}
    voice={{ mouth, visemes }}
    voiceFile="upi-voice.wav"
    bed="upi-bed.wav"
    bedVolume={0.7}
    cast={cast}
    parallax={1.45}
    ink
    subtitles
    subStyle="brand"
  />
);
