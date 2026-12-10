import type { FeaturedEvent, LabLifeEvent } from "./types";
import { assertUniqueIds } from "./guards";

export const featuredEvents: FeaturedEvent[] = [
  { id:"joint-workshop-2026-08", category:"workshop", date:"August 28, 2026", dateTime:"2026-08-28", title:"IDEA × DAIS Joint Workshop", subtitle:"Korea University", href:"/events/joint-workshop#workshop-2026-08", image:"/media/brand/korea-university-logo.png" },
  { id:"dasfaa-2026", category:"tutorial", date:"April 27, 2026", dateTime:"2026-04-27", title:"DASFAA 2026 Tutorial", subtitle:"Continual Recommender Systems: A Focus on LLMs and Evolving Trends", href:"/research/dasfaa26-tutorial-continual-recommender-systems", image:"/media/publications/2026/2026-dasfaa-tutorial.png" },
  { id:"joint-workshop-2026", category:"workshop", date:"February 23, 2026", dateTime:"2026-02-23", title:"IDEA × DAIS Joint Workshop", subtitle:"Korea University", href:"/events/joint-workshop", image:"/media/brand/korea-university-logo.png" },
  { id:"cikm-2025", category:"tutorial", date:"November 10, 2025", dateTime:"2025-11-10", title:"CIKM 2025 Tutorial", subtitle:"Continual Recommender Systems", href:"/research/cikm25-tutorial-continual-recommender-systems", image:"/media/publications/2025/2025-cikm-tutorial.png" },
  { id:"joint-workshop-2025", category:"workshop", date:"August 27, 2025", dateTime:"2025-08-27", title:"IDEA × DAIS Joint Workshop", subtitle:"Korea University", href:"/events/joint-workshop#workshop-2025", image:"/media/brand/korea-university-logo.png" },
];

export const labLifeEvents: LabLifeEvent[] = [
  { id: "naver-talk-2026-12-sanggyu-han", year: 2026, title: "Invited talk by a NAVER tech leader (Sanggyu Han) · 2026.12", image: "/media/lab-life/2026-12-naver-invited-talk-sanggyu-han.jpg" },
  { id: "cikm-2026-11-group", year: 2026, title: "CIKM 2026 · 2026.11", image: "/media/lab-life/2026-11-cikm-group.jpg" },
  { id: "cikm-2026-11-dinner", year: 2026, title: "CIKM 2026 · 2026.11", image: "/media/lab-life/2026-11-cikm-dinner.jpg" },
  { id: "cikm-2026-11-profiling-poster", year: 2026, title: "CIKM 2026 · 2026.11", image: "/media/lab-life/2026-11-cikm-profiling-poster.jpg" },
  { id: "cikm-2026-11-multibehavior-presentation", year: 2026, title: "CIKM 2026 · 2026.11", image: "/media/lab-life/2026-11-cikm-multibehavior-presentation.jpg" },
  { id: "cikm-2026-11-scord-presentation", year: 2026, title: "CIKM 2026 · 2026.11", image: "/media/lab-life/2026-11-cikm-scord-presentation.jpg" },
  { id: "cikm-keir-workshop-2026-11", year: 2026, title: "KEIR Workshop @ CIKM 2026 · 2026.11", image: "/media/lab-life/2026-11-cikm-keir-workshop.jpg", cropTop: true },
  { id: "emnlp-2026-11", year: 2026, title: "EMNLP 2026 · 2026.11", image: "/media/lab-life/2026-11-emnlp-demo.jpg" },
  { id: "emnlp-2026-11-welcome", year: 2026, title: "EMNLP 2026 · 2026.11", image: "/media/lab-life/2026-11-emnlp-welcome.jpg" },
  { id: "ai-tech-day-2026-10", year: 2026, title: "AI Tech Day · 2026.10", image: "/media/lab-life/2026-10-ai-tech-day.jpg" },
  { id: "ai-tech-day-2026-10-demo-award", year: 2026, title: "AI Tech Day · 2026.10", image: "/media/lab-life/2026-10-ai-tech-day-demo-award.jpg" },
  { id: "joint-workshop-2026-08", year: 2026, title: "Joint workshop · 2026.08", image: "/media/lab-life/2026-08-joint-workshop.jpg" },
  { id: "sigir-2026", year: 2026, title: "SIGIR 2026", image: "/media/lab-life/2026-sigir-conference.jpg" },
  { id: "dasfaa-2026", year: 2026, title: "DASFAA 2026", image: "/media/lab-life/2026-dasfaa-photo-booth.jpg" },
  { id: "itrc-2026-04", year: 2026, title: "ITRC Talent Development Exhibition · 2026.04", image: "/media/lab-life/2026-04-itrc-exhibition.jpg" },
  { id: "group-dinner-2026-03", year: 2026, title: "Group dinner · 2026.03", image: "/media/lab-life/2026-03-group-dinner.jpg" },
  { id: "joint-workshop-2026-02", year: 2026, title: "Joint workshop · 2026.02", image: "/media/lab-life/2026-02-joint-workshop.jpg" },
  { id: "naver-talk-2025-12", year: 2025, title: "Invited talk by a NAVER tech leader (Keunchan Park) · 2025.12", image: "/media/lab-life/2025-12-naver-invited-talk.jpg" },
  { id: "cikm-2025-tutorial", year: 2025, title: "CIKM 2025 · Tutorial", image: "/media/lab-life/2025-cikm-tutorial.jpg" },
  { id: "cikm-2025-dinner", year: 2025, title: "CIKM 2025", image: "/media/lab-life/2025-cikm-dinner.jpg" },
];

assertUniqueIds("featured events", featuredEvents);
assertUniqueIds("lab life events", labLifeEvents);
