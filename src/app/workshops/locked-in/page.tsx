import type { Metadata } from "next";
import WorkshopEvent from "@/components/WorkshopEvent";

const CGP_SPOTLIGHT_URL = "https://www.cgpspotlight.com";

export const metadata: Metadata = {
  title: "Locked In | Workshops | SpectorStudios",
  description:
    "Locked In, Spector Studios’ 24-hour fast-film workshop, focused on writing and shooting in one production day. The film is streaming on CGP Spotlight.",
};

export default function LockedInWorkshopPage() {
  return (
    <WorkshopEvent
      kicker="24-hour fast film"
      title="Locked In"
      paragraphs={[
        "Locked In was our 24-hour fast-film workshop. Because the story was written in the room, the day leaned on script development, then moved through production design, cinematography, editing, directing, and 1st assistant directing in one production day.",
        "The finished film is a Spector Studios production by Riley Spector and Dvonté Atsonglo. It is streaming now on CGP Spotlight. Sign up there to watch it.",
      ]}
      skills={[
        "Script development",
        "Production design",
        "Cinematography",
        "Editing",
        "Directing",
        "1st assistant directing",
      ]}
      hero={{
        src: "/workshops/locked-in/poster.jpg",
        alt: "Locked In poster. A film by Riley Spector and Dvonté Atsonglo. Write your way out. A Spector Studios production.",
        width: 1350,
        height: 1800,
        href: CGP_SPOTLIGHT_URL,
      }}
      cta={{
        href: CGP_SPOTLIGHT_URL,
        label: "Sign up and watch on CGP Spotlight",
      }}
      photos={[
        {
          src: "/workshops/locked-in/circle.jpg",
          alt: "The Locked In workshop group seated in a circle with laptops and notes",
          caption: "The room, before the day got moving",
          width: 1800,
          height: 1200,
        },
        {
          src: "/workshops/locked-in/writing.jpg",
          alt: "Two participants working through script pages on laptops",
          caption: "Script development at the table",
          width: 1800,
          height: 1200,
        },
        {
          src: "/workshops/locked-in/shot-list.jpg",
          alt: "A printed Locked In script page beside a shot list on a tablet",
          caption: "Pages and the shot list for the one-day shoot",
          width: 1800,
          height: 1200,
        },
        {
          src: "/workshops/locked-in/camera.jpg",
          alt: "Participants gathered around a cinema camera on a tripod",
          caption: "Setting the camera",
          width: 1800,
          height: 1200,
        },
        {
          src: "/workshops/locked-in/framing.jpg",
          alt: "A camera operator framing a shot while a participant stands in front of the lens",
          caption: "Framing a shot",
          width: 1800,
          height: 1200,
        },
      ]}
    />
  );
}
