import "./index.css";
import { Composition, staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { MyComposition } from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PodcastVisualizer"
        component={MyComposition}
        fps={30}
        width={1920}
        height={1080}
        durationInFrames={900}
        defaultProps={{
          audioFileName: "audio.mp3",
        }}
        calculateMetadata={async ({ props }) => {
          const durationInSeconds = await getAudioDurationInSeconds(
            staticFile(props.audioFileName)
          );
          return {
            durationInFrames: Math.floor(durationInSeconds * 30),
          };
        }}
      />
      <Composition
        id="PodcastVisualizerMobile"
        component={MyComposition}
        fps={30}
        width={1080}
        height={1920}
        durationInFrames={900}
        defaultProps={{
          audioFileName: "audio.mp3",
        }}
        calculateMetadata={async ({ props }) => {
          const durationInSeconds = await getAudioDurationInSeconds(
            staticFile(props.audioFileName)
          );
          return {
            durationInFrames: Math.floor(durationInSeconds * 30),
          };
        }}
      />
    </>
  );
};
