import type { Metadata } from "next";
import WorkshopEvent from "@/components/WorkshopEvent";

export const metadata: Metadata = {
  title: "YES AND... | Workshops | Spector Studios",
  description:
    "YES AND..., Spector Studios’ 48-hour fast-film workshop: a production day with a pre-written script, then an editing session on day two.",
};

export default function YesAndWorkshopPage() {
  return (
    <WorkshopEvent
      kicker="48-hour fast film"
      title="YES AND..."
      paragraphs={[
        "YES AND... was our 48-hour fast-film workshop. The script was already written, so day one was production: camera, directing, and getting the scenes in the can. Writing had been the focus of Locked In; this one was about running a set.",
        "Day two was an editing session. The group sat with the footage, built the cut on a shared timeline, and learned how the production day becomes a finished short.",
      ]}
      skills={["Production", "Cinematography", "Directing", "Editing"]}
      hero={{
        src: "/workshops/yes-and/group.jpg",
        alt: "The YES AND... workshop crew posed together after production, with the camera on a stand behind them.",
        width: 1800,
        height: 1012,
        layout: "banner",
      }}
      photos={[
        {
          src: "/workshops/yes-and/directing.jpg",
          alt: "Participants directing a scene on the classroom floor while the rest of the group watches",
          caption: "Day one: directing on the floor",
          width: 1800,
          height: 1012,
        },
        {
          src: "/workshops/yes-and/camera.jpg",
          alt: "The camera crew framing a shot in front of the whiteboards",
          caption: "Day one: camera and crew",
          width: 1800,
          height: 1012,
        },
        {
          src: "/workshops/yes-and/editing.jpg",
          alt: "Participants watching an editing timeline on a large classroom screen",
          caption: "Day two: the editing session",
          width: 1800,
          height: 1012,
        },
      ]}
    />
  );
}
