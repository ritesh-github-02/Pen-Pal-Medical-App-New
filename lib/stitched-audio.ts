/**
 * Web Audio API helper for stitching multiple MP3 clips into one seamless track.
 * Trims leading/trailing silent padding from each decoded MP3 buffer so there
 * are no choppy gaps between dynamic medicine clips and static slide parts.
 */

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function getMedicineAudioFile(medicationName?: string, isEs = false): string {
  const normalized = (medicationName || "penicillin")
    .trim()
    .toLowerCase()
    .replace(/["']/g, "");
  const lang = isEs ? "es" : "en";

  if (normalized.includes("clavulanate") || normalized.includes("clavulanato")) {
    return `med_amoxicillin_clavulanate_${lang}.mp3`;
  }
  if (normalized.includes("augmentin")) {
    return `med_augmentin_${lang}.mp3`;
  }
  if (normalized.includes("amoxicillin") || normalized.includes("amoxicilina")) {
    return `med_amoxicillin_${lang}.mp3`;
  }
  if (normalized.includes("pink") || normalized.includes("rosa")) {
    return `med_pink_medicine_${lang}.mp3`;
  }
  return `med_penicillin_${lang}.mp3`;
}

export function getSlide3Clips(medicationName?: string, isEs = false): string[] {
  const lang = isEs ? "es" : "en";
  const medFile = getMedicineAudioFile(medicationName, isEs);
  const medPath = `${BASE_PATH}/audio/${lang}/medicines/${medFile}`;
  return [
    `${BASE_PATH}/audio/${lang}/slides/slide3_part1_${lang}.mp3`,
    medPath,
    `${BASE_PATH}/audio/${lang}/slides/slide3_part2_${lang}.mp3`,
    medPath,
    `${BASE_PATH}/audio/${lang}/slides/slide3_part3_${lang}.mp3`,
  ];
}

export function getSlide3EnglishClips(medicationName?: string): string[] {
  return getSlide3Clips(medicationName, false);
}

export function getSlide4Clips(medicationName?: string, isEs = false): string[] {
  const lang = isEs ? "es" : "en";
  const medFile = getMedicineAudioFile(medicationName, isEs);
  return [
    `${BASE_PATH}/audio/${lang}/medicines/${medFile}`,
    `${BASE_PATH}/audio/${lang}/slides/slide4_part1_${lang}.mp3`,
  ];
}

export function getSlide5Clips(medicationName?: string, isEs = false): string[] {
  const lang = isEs ? "es" : "en";
  const medFile = getMedicineAudioFile(medicationName, isEs);
  const medPath = `${BASE_PATH}/audio/${lang}/medicines/${medFile}`;

  if (isEs) {
    return [
      `${BASE_PATH}/audio/es/slides/slide5_part1_es.mp3`,
      medPath,
      `${BASE_PATH}/audio/es/slides/slide5_part2_es.mp3`,
    ];
  }

  const usesAn =
    medFile === "med_amoxicillin_en.mp3" ||
    medFile === "med_amoxicillin_clavulanate_en.mp3" ||
    medFile === "med_augmentin_en.mp3";
  const part1 = usesAn ? "slide5_part1_an_en.mp3" : "slide5_part1_a_en.mp3";

  return [
    `${BASE_PATH}/audio/en/slides/${part1}`,
    medPath,
    `${BASE_PATH}/audio/en/slides/slide5_part2_en.mp3`,
    medPath,
    `${BASE_PATH}/audio/en/slides/slide5_part3_en.mp3`,
  ];
}

export function getSlide6Clips(medicationName?: string, isEs = false): string[] {
  const lang = isEs ? "es" : "en";
  const medFile = getMedicineAudioFile(medicationName, isEs);
  const medPath = `${BASE_PATH}/audio/${lang}/medicines/${medFile}`;

  if (isEs) {
    return [
      `${BASE_PATH}/audio/es/slides/slide6_part1_es.mp3`,
      medPath,
      `${BASE_PATH}/audio/es/slides/slide6_part2_es.mp3`,
      medPath,
      `${BASE_PATH}/audio/es/slides/slide6_part3_es.mp3`,
      medPath,
      `${BASE_PATH}/audio/es/slides/slide6_part2_es.mp3`,
      medPath,
      `${BASE_PATH}/audio/es/slides/slide6_part4_es.mp3`,
      medPath,
      `${BASE_PATH}/audio/es/slides/slide6_part5_es.mp3`,
      medPath,
      `${BASE_PATH}/audio/es/slides/slide6_part6_es.mp3`,
    ];
  }

  const usesAn =
    medFile === "med_amoxicillin_en.mp3" ||
    medFile === "med_amoxicillin_clavulanate_en.mp3" ||
    medFile === "med_augmentin_en.mp3";
  const part4 = usesAn ? "slide6_part4_an_en.mp3" : "slide6_part4_a_en.mp3";

  return [
    `${BASE_PATH}/audio/en/slides/slide6_part1_en.mp3`,
    medPath,
    `${BASE_PATH}/audio/en/slides/slide6_part2_en.mp3`,
    medPath,
    `${BASE_PATH}/audio/en/slides/slide6_part3_en.mp3`,
    medPath,
    `${BASE_PATH}/audio/en/slides/slide6_part2_en.mp3`,
    medPath,
    `${BASE_PATH}/audio/en/slides/${part4}`,
    medPath,
    `${BASE_PATH}/audio/en/slides/slide6_part5_en.mp3`,
    medPath,
  ];
}

export function getSlide8Clips(medicationName?: string, isEs = false): string[] {
  const lang = isEs ? "es" : "en";
  const medFile = getMedicineAudioFile(medicationName, isEs);
  const medPath = `${BASE_PATH}/audio/${lang}/medicines/${medFile}`;
  return [
    `${BASE_PATH}/audio/${lang}/slides/slide8_part1_${lang}.mp3`,
    medPath,
    `${BASE_PATH}/audio/${lang}/slides/slide8_part2_${lang}.mp3`,
    medPath,
    `${BASE_PATH}/audio/${lang}/slides/slide8_part3_${lang}.mp3`,
    medPath,
    `${BASE_PATH}/audio/${lang}/slides/slide8_part4_${lang}.mp3`,
  ];
}

export function getSlide9Clips(medicationName?: string, isEs = false): string[] {
  const lang = isEs ? "es" : "en";
  const medFile = getMedicineAudioFile(medicationName, isEs);
  const medPath = `${BASE_PATH}/audio/${lang}/medicines/${medFile}`;

  if (isEs) {
    return [
      `${BASE_PATH}/audio/es/slides/slide9_part1_es.mp3`,
      medPath,
      `${BASE_PATH}/audio/es/slides/slide9_part2_es.mp3`,
      medPath,
      `${BASE_PATH}/audio/es/slides/slide9_part3_es.mp3`,
      medPath,
    ];
  }

  return [
    `${BASE_PATH}/audio/en/slides/slide9_part1_en.mp3`,
    medPath,
    `${BASE_PATH}/audio/en/slides/slide9_part2_en.mp3`,
    medPath,
    `${BASE_PATH}/audio/en/slides/slide9_part3_en.mp3`,
    medPath,
    `${BASE_PATH}/audio/en/slides/slide9_part4_en.mp3`,
  ];
}

export function getSlide11Clips(medicationName?: string, isEs = false): string[] {
  const lang = isEs ? "es" : "en";
  const medFile = getMedicineAudioFile(medicationName, isEs);
  const medPath = `${BASE_PATH}/audio/${lang}/medicines/${medFile}`;
  return [
    `${BASE_PATH}/audio/${lang}/slides/slide11_part1_${lang}.mp3`,
    medPath,
    `${BASE_PATH}/audio/${lang}/slides/slide11_part2_${lang}.mp3`,
  ];
}

export function getSlide12Clips(medicationName?: string, isEs = false): string[] {
  const lang = isEs ? "es" : "en";
  const medFile = getMedicineAudioFile(medicationName, isEs);
  const medPath = `${BASE_PATH}/audio/${lang}/medicines/${medFile}`;
  return [
    `${BASE_PATH}/audio/${lang}/slides/slide12_part1_${lang}.mp3`,
    medPath,
    `${BASE_PATH}/audio/${lang}/slides/slide12_part2_${lang}.mp3`,
  ];
}

export function getSlide13Clips(medicationName?: string, isEs = false): string[] {
  const lang = isEs ? "es" : "en";
  const medFile = getMedicineAudioFile(medicationName, isEs);
  const medPath = `${BASE_PATH}/audio/${lang}/medicines/${medFile}`;
  return [
    `${BASE_PATH}/audio/${lang}/slides/slide13_part1_${lang}.mp3`,
    medPath,
    `${BASE_PATH}/audio/${lang}/slides/slide13_part2_${lang}.mp3`,
  ];
}

export function getSlide17Clips(medicationName?: string, isEs = false): string[] {
  const lang = isEs ? "es" : "en";
  const medFile = getMedicineAudioFile(medicationName, isEs);
  const medPath = `${BASE_PATH}/audio/${lang}/medicines/${medFile}`;
  return [
    `${BASE_PATH}/audio/${lang}/slides/slide17_part1_${lang}.mp3`,
    medPath,
    `${BASE_PATH}/audio/${lang}/slides/slide17_part2_${lang}.mp3`,
  ];
}

export function getSlide18Clips(medicationName?: string, isEs = false): string[] {
  const lang = isEs ? "es" : "en";
  const medFile = getMedicineAudioFile(medicationName, isEs);
  const medPath = `${BASE_PATH}/audio/${lang}/medicines/${medFile}`;
  return [
    `${BASE_PATH}/audio/${lang}/slides/slide18_part1_${lang}.mp3`,
    medPath,
    `${BASE_PATH}/audio/${lang}/slides/slide18_part2_${lang}.mp3`,
  ];
}

export function getSlide19Clips(medicationName?: string, isEs = false): string[] {
  const lang = isEs ? "es" : "en";
  const medFile = getMedicineAudioFile(medicationName, isEs);
  const medPath = `${BASE_PATH}/audio/${lang}/medicines/${medFile}`;
  return [
    `${BASE_PATH}/audio/${lang}/slides/slide19_part1_${lang}.mp3`,
    medPath,
    `${BASE_PATH}/audio/${lang}/slides/slide19_part2_${lang}.mp3`,
  ];
}

function findTrimBounds(buffer: AudioBuffer, threshold = 0.004): { start: number; end: number } {
  const { numberOfChannels, length } = buffer;
  let start = 0;
  let end = length;

  // Find first non-silent sample
  outerStart: for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numberOfChannels; ch++) {
      if (Math.abs(buffer.getChannelData(ch)[i]) > threshold) {
        start = Math.max(0, i - 120); // keep ~2.5ms lead-in
        break outerStart;
      }
    }
  }

  // Find last non-silent sample
  outerEnd: for (let i = length - 1; i >= start; i--) {
    for (let ch = 0; ch < numberOfChannels; ch++) {
      if (Math.abs(buffer.getChannelData(ch)[i]) > threshold) {
        end = Math.min(length, i + 240); // keep ~5ms tail
        break outerEnd;
      }
    }
  }

  return { start, end: Math.max(start, end) };
}

export async function buildStitchedBuffer(
  ctx: AudioContext,
  urls: string[]
): Promise<AudioBuffer> {
  const decoded = await Promise.all(
    urls.map(async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed to fetch audio: ${url}`);
      const arr = await res.arrayBuffer();
      return ctx.decodeAudioData(arr);
    })
  );

  const trimmed = decoded.map((buf) => ({
    buf,
    ...findTrimBounds(buf),
  }));

  const sampleRate = decoded[0].sampleRate;
  const channels = Math.max(...decoded.map((b) => b.numberOfChannels));
  const totalLength = trimmed.reduce((sum, t) => sum + (t.end - t.start), 0);

  const output = ctx.createBuffer(channels, Math.max(1, totalLength), sampleRate);
  let offset = 0;

  for (const { buf, start, end } of trimmed) {
    const sliceLen = end - start;
    for (let ch = 0; ch < channels; ch++) {
      const srcCh = buf.getChannelData(Math.min(ch, buf.numberOfChannels - 1));
      const dstCh = output.getChannelData(ch);
      dstCh.set(srcCh.subarray(start, end), offset);
    }
    offset += sliceLen;
  }

  return output;
}
