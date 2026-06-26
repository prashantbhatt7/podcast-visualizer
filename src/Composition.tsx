import { Audio, Img, staticFile, AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";

type Props = {
  audioFileName: string;
  backgroundImage?: string;
};

export const MyComposition: React.FC<Props> = ({
  audioFileName,
  backgroundImage = "background.png",
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const audioSrc = staticFile(audioFileName);
  const audioData = useAudioData(audioSrc);

  const logoPulse = 0.5 + 0.5 * Math.sin(frame / 20);

  if (!audioData) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#020308" }}>
        <Img src={staticFile(backgroundImage)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
    );
  }

  const waveform = visualizeAudio({ fps, frame, audioData, numberOfSamples: 128 });
  const peakAmplitude = Math.max(...waveform);

  return (
    <AbsoluteFill style={{ backgroundColor: "#020308", overflow: "hidden", fontFamily: "Arial, sans-serif" }}>
      <Audio src={audioSrc} />

      {/* Layer 1: static background */}
      <Img src={staticFile(backgroundImage)} style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", top: 0, left: 0 }} />

      {/* Layer 2: halo behind mic, pulses with peak amplitude */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "40%",
          width: 450 + peakAmplitude * 350,
          height: 450 + peakAmplitude * 350,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(0,224,255,${0.1 + peakAmplitude * 0.25}), transparent 70%)`,
        }}
      />

      {/* Layer 3: mask the static waveform band, then draw animated waveform on top */}
      <div
        style={{
          position: "absolute",
          top: "27%",
          left: 0,
          width: "100%",
          height: "58%",
          background: "#020308",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "27%",
          left: 0,
          width: "100%",
          height: "58%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
        }}
      >
        <div
          style={{
            position: "absolute",
            width: "94%",
            height: 2,
            background: "rgba(0,224,255,0.5)",
            boxShadow: "0 0 14px rgba(0,224,255,0.85)",
          }}
        />
        {waveform.map((v, i) => (
          <div
            key={i}
            style={{
              width: Math.max(2, (width * 0.94) / waveform.length - 4),
              height: Math.max(4, v * 420),
              background: "linear-gradient(180deg, #00f0ff, #2563eb)",
              borderRadius: 2,
              boxShadow: "0 0 6px rgba(0,224,255,0.6)",
            }}
          />
        ))}
      </div>

      {/* Layer 4: brain logo glow pulses (top logo + mic badge logo), continuous independent of audio */}
      <div
        style={{
          position: "absolute",
          left: "25.4%",
          top: "3.4%",
          width: 90,
          height: 90,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(0,224,255,${0.15 + logoPulse * 0.3}), transparent 70%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "56.1%",
          width: 130,
          height: 130,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(0,224,255,${0.15 + logoPulse * 0.3}), transparent 70%)`,
        }}
      />
    </AbsoluteFill>
  );
};
