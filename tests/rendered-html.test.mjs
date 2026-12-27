import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { githubPagesBasePath, publicRoutes } from "../site.config.mjs";

const developmentPreviewMeta =
  /<meta(?=[^>]*\bname=["']codex-preview["'])(?=[^>]*\bcontent=["']development["'])[^>]*>/i;
const basePath = githubPagesBasePath();
const deployedPath = (value) => `${basePath}${value}`;
const escapedPath = (value) => deployedPath(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test("normalizes GitHub Pages deployment base paths", () => {
  assert.equal(githubPagesBasePath({ PAGES_BASE_PATH: "" }), "");
  assert.equal(githubPagesBasePath({ PAGES_BASE_PATH: "/" }), "");
  assert.equal(githubPagesBasePath({ PAGES_BASE_PATH: "/idea-lab-website/" }), "/idea-lab-website");
  assert.equal(githubPagesBasePath({ GITHUB_ACTIONS: "true", GITHUB_REPOSITORY: "idea/website" }), "/website");
});

async function render(path = "/") {
  const file = path === "/" ? "../out/index.html" : `../out${path}/index.html`;
  const html = await readFile(new URL(file, import.meta.url), "utf8");
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}

test("server-renders the IDEA Lab home page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>IDEA Lab — Korea University<\/title>/i);
  assert.match(html, /<header class="site-header"><div class="site-header-inner shell">/);
  assert.match(html, /Intelligent Data Science/);
  assert.match(html, /Recent News/);
  assert.match(html, /Research Areas/);
  for (const area of ["recommender-systems", "information-retrieval", "data-web-mining"]) {
    assert.match(html, new RegExp(`${escapedPath("/research")}#${area}`));
  }
  assert.equal((html.match(/class="home-research-topics"/g) ?? []).length, 3);
  assert.match(html, /Agentic Search/);
  assert.match(html, /User Simulation/);
  assert.doesNotMatch(html, /Learning preferences and long-term interests|Search and retrieval for scientific literature|Extracting useful knowledge from large-scale/);
  assert.doesNotMatch(html, /We are looking for passionate researchers|Meet the Team/);
  assert.match(html, new RegExp(escapedPath("/media/brand/idea-logo-horizontal-tight.png")));
  assert.match(html, new RegExp(escapedPath("/media/lab-life/home-hero-dasfaa-context.png")));
  assert.match(html, new RegExp(escapedPath("/media/brand/korea-university-logo.png")));
  assert.match(html, new RegExp(escapedPath("/favicon.ico")));
  assert.match(html, new RegExp(escapedPath("/apple-touch-icon.png")));
  assert.doesNotMatch(html, /media\/brand\/idea-logo-square\.png|favicon\.svg/);
  assert.match(html, /https:\/\/www\.korea\.ac\.kr\//);
  assert.doesNotMatch(html, developmentPreviewMeta);
  assert.doesNotMatch(html, /react-loading-skeleton|Building your site/);
});

test("keeps visible interface text at a readable minimum size", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const undersized = [...css.matchAll(/([^{}]+)\{[^{}]*font-size:\s*(\d+)px/g)]
    .map((match) => ({ selector: match[1].trim(), size: Number(match[2]) }))
    .filter(({ size }) => size < 15);

  assert.deepEqual(undersized, [
    { selector: ".paper-recognition-mark", size: 11 },
  ]);
});

test("server-renders every public route", async () => {
  for (const path of publicRoutes) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i, path);
    const html = await response.text();
    assert.match(html, /IDEA Lab/, path);
    assert.doesNotMatch(html, developmentPreviewMeta, path);
  }
});

test("keeps required people and publication records visible", async () => {
  const peopleResponse = await render("/people");
  const peopleHtml = await peopleResponse.text();
  const requiredPeople = [
    "SeongKu Kang",
    "Seunghyun Baek",
    "Seunghan Lee",
    "Dojun Hwang",
    "Yoonseo Kim",
    "Youngjune Lee",
    "Jeyun Lee",
    "Jeongwoo Choi",
    "Seongeun Lee",
  ];

  for (const name of requiredPeople) {
    assert.match(peopleHtml, new RegExp(name), name);
  }

  assert.match(peopleHtml, /href="mailto:seongkukang@korea\.ac\.kr"[^>]*>Email/);
  assert.doesNotMatch(peopleHtml, /Recommender Systems/);
  assert.doesNotMatch(peopleHtml, /class="role">Undergraduate Research Intern/);
  assert.match(peopleHtml, /aria-label="Dojun Hwang website"[^>]*>↗/);
  assert.match(peopleHtml, /aria-label="Yoonseo Kim website"[^>]*>↗/);
  assert.match(peopleHtml, /aria-label="Youngjune Lee website"[^>]*>↗/);
  assert.match(peopleHtml, /href="mailto:dudwns511@korea\.ac\.kr"/);
  assert.doesNotMatch(peopleHtml, /yjlee511@gmail\.com/);
  assert.match(peopleHtml, /Industry Researchers/);
  assert.match(peopleHtml, /Ph\.D\. \(NAVER\)/);
  assert.doesNotMatch(peopleHtml, />Website ↗</);
  assert.match(peopleHtml, /Google Scholar <span class="link-arrow" aria-hidden="true">↗︎<\/span>/);
for (const name of ["권순률", "서정범", "민채정", "이람", "김병준", "조강훈", "김동혁", "심세원"]) {
  assert.match(peopleHtml, new RegExp(name), name);
}
const peopleMarkup = peopleHtml.split('</main>')[0];
const currentConvergenceHtml = peopleMarkup.split('SW·AI융합대학원 지도 학생')[1].split('Alumni')[0];
const convergenceAlumniHtml = peopleMarkup.split('>SW·AI융합대학원</h3>')[1];
assert.match(peopleMarkup, />SW·AI융합대학원<[^]*Visiting Scholars[^]*Gyuseok Lee/);
assert.doesNotMatch(peopleMarkup.split('>Visiting Scholars</h3>')[1], /alumni-group-heading/);
assert.equal((convergenceAlumniHtml.replaceAll('<!-- -->', '').match(/<time>2027<\/time>\. M\.S\.<\/span>/g) ?? []).length, 3);
assert.equal((convergenceAlumniHtml.match(/<ul><li>[^<]+<\/li><li>[^<]+<\/li><\/ul>/g) ?? []).length, 3);
for (const name of ["민채정", "김병준", "조강훈", "김동혁", "심세원"]) {
  assert.match(currentConvergenceHtml, new RegExp(name), `${name} is current`);
  assert.doesNotMatch(convergenceAlumniHtml, new RegExp(name), `${name} is not an alumnus`);
}
for (const name of ["권순률", "서정범", "이람"]) {
  assert.doesNotMatch(currentConvergenceHtml, new RegExp(name), `${name} is not current`);
  assert.match(convergenceAlumniHtml, new RegExp(name), `${name} is an alumnus`);
}
assert.ok(currentConvergenceHtml.includes("<h3>심세원</h3><span>풀무원</span>"));
assert.match(currentConvergenceHtml, /Text-to-SQL 성능 향상을 위한 계층형 동적 DB 탐색 기법/);
assert.match(peopleHtml, /SNOW/);
assert.match(
  peopleHtml,
  /Multi-negative Softmax와 Popularity Adjustment를 결합한 Long-tail 순차 추천/,
);
assert.match(peopleHtml, /Alumni/);
assert.match(peopleHtml, /Gyuseok Lee/);
assert.match(peopleHtml, /Visiting Scholar/);
assert.match(peopleHtml, /Ph\.D\. @ UIUC/);

  const piResponse = await render("/people/pi");
  const piHtml = await piResponse.text();
  assert.match(piHtml, /Major R&amp;D Projects/);
  assert.match(piHtml, /Professional Services/);
  assert.match(piHtml, /Area Chair \/ Senior Program Committee/);
  assert.match(piHtml, /Program Committee \/ Reviewer/);
  assert.doesNotMatch(piHtml, /SIGIR Full Research Paper Track/);
  assert.match(piHtml, /ACM SIGIR Conference/);
  assert.doesNotMatch(piHtml, /KDD Datasets &amp; Benchmarks Track/);
  assert.match(piHtml, /Journal Reviewer/);
  assert.match(piHtml, /Tutorial Organizer, DASFAA/);
  assert.match(piHtml, /Neural Computing and Applications/);
  assert.match(piHtml, /겸임 교수, 인공지능학과, 고려대학교/);
  assert.match(piHtml, /인공지능 \(2025S, 2026S\)/);
  assert.match(piHtml, /AI Star Fellowship \(AI최고급신진연구자지원\)/);
  assert.match(piHtml, /초청 강연, KJDB(?:<!-- -->)? <a href="https:\/\/kjdb2026\.github\.io\/program\.html">\(link\)<\/a>/);
  assert.match(piHtml, /Scientific AI를 위한 과학 도메인 특화 계층적 Knowledge Graph 기반 RAG 기술 · Samsung Electronics · 책임/);
  assert.doesNotMatch(piHtml, /기계학습 기반 의사결정 지원/);
  assert.match(piHtml, /<span>2026–2029<\/span><p>비공개 저자원 환경/);
  assert.match(piHtml, /class="profile-entry-full"[^>]*><a[^>]*>인공지능/);
  assert.match(piHtml, new RegExp(escapedPath("/teaching/aai112-natural-language-processing")));

  const scheduleResponse = await render("/people/schedule");
  const scheduleHtml = await scheduleResponse.text();
  assert.match(scheduleHtml, /Zoom meeting <span class="link-arrow" aria-hidden="true">↗︎<\/span>/);
  assert.ok(scheduleHtml.indexOf("Zoom meeting ") < scheduleHtml.indexOf("<iframe"));
  assert.doesNotMatch(scheduleHtml, /Conference deadlines|Business trip|Weekday evenings/);

  const publicationsResponse = await render("/publications");
  const publicationsHtml = await publicationsResponse.text();
  assert.equal((publicationsHtml.match(/class="paper-row"/g) ?? []).length, 62);
  assert.match(publicationsHtml, /hoBIT: A Profile-Aware Retrieval-Augmented Chatbot for University Academic Advising/);
  assert.match(publicationsHtml, /PEARL: Front-Loading Relational Chains for Multi-Hop Table Retrieval/);
  assert.match(publicationsHtml, /Conference on Empirical Methods in Natural Language Processing \(EMNLP\), Demonstration/);
  assert.match(publicationsHtml, /Conference on Empirical Methods in Natural Language Processing \(EMNLP\), Main/);
  assert.ok(publicationsHtml.indexOf("2026-emnlp-hobit") < publicationsHtml.indexOf("2026-emnlp-pearl"));
  assert.ok(publicationsHtml.indexOf("2026-cikm-tracer") < publicationsHtml.indexOf("2026-cikm-keir-compact-sparse-spaces"));
  assert.ok(publicationsHtml.indexOf("2026-cikm-keir-compact-sparse-spaces") < publicationsHtml.indexOf("2026-colm-reward-factorization"));
  assert.match(publicationsHtml, /Concepts Complement Dense Semantics: Learning Compact Sparse Spaces for Text-Image Retrieval/);
  assert.match(publicationsHtml, /Yoonseo Kim<sup class="author-mark-equal">\*<\/sup>, Jungwoo Choi<sup class="author-mark-equal">\*<\/sup>, Cheonyoung Park, Youngwook Kim, Yongho Song, SeongKu Kang/);
  assert.match(publicationsHtml, /ACM International Conference on Information and Knowledge Management \(CIKM\), KEIR Workshop, Oral/);
  assert.match(publicationsHtml, new RegExp(escapedPath("/media/publications/2026/2026-cikm-keir-compact-sparse-spaces.png")));
  assert.match(publicationsHtml, new RegExp(escapedPath("/media/publications/2026/2026-emnlp-hobit.png")));
  assert.match(publicationsHtml, new RegExp(escapedPath("/media/publications/2026/2026-emnlp-pearl.png")));
  assert.match(publicationsHtml, new RegExp(escapedPath("/media/publications/2026/2026-cikm-environment-conditioned.jpg")));
  assert.match(publicationsHtml, /2020 and before/);
  assert.doesNotMatch(publicationsHtml, /Densifying a Trust Network for Effective Collaborative Filtering|2017-kdbc-trust-network/);
  assert.match(publicationsHtml, /<sup class="author-mark-corresponding">†<\/sup>/);
  assert.doesNotMatch(publicationsHtml, /Paper \/ page/);
  assert.match(publicationsHtml, /https:\/\/arxiv\.org\/pdf\/2106\.08700/);
  assert.match(publicationsHtml, /https:\/\/arxiv\.org\/pdf\/2608\.19998/);
  assert.match(publicationsHtml, /https:\/\/arxiv\.org\/pdf\/2608\.20801/);
  assert.match(publicationsHtml, /https:\/\/arxiv\.org\/pdf\/2608\.22920/);
assert.match(publicationsHtml, /https:\/\/arxiv\.org\/pdf\/2608\.16075/);
assert.match(publicationsHtml, /https:\/\/arxiv\.org\/pdf\/2609\.32671/);
  assert.match(publicationsHtml, /https:\/\/idealab-ku\.github\.io\/idealab-website\/media\/publications\/2026\/papers\/2026-cikm-spectral-decoupling\.pdf/);
  assert.match(publicationsHtml, /https:\/\/arxiv\.org\/pdf\/2608\.26604/);
  assert.match(publicationsHtml, /Filter by research topic/);
  assert.match(publicationsHtml, /id="publication-filter"/);
  assert.match(publicationsHtml, /AI for Science/);
  assert.match(publicationsHtml, /Search &amp; Retrieval/);
  assert.match(publicationsHtml, /Data &amp; Knowledge Mining/);
  assert.match(publicationsHtml, /RAG &amp; Grounding/);
  assert.match(publicationsHtml, /Knowledge Distillation/);
  assert.match(publicationsHtml, /Efficiency &amp; Scalability/);
  assert.match(publicationsHtml, /Bias &amp; Robustness/);
  assert.match(publicationsHtml, /Multiple selections match all selected topics/);
  assert.match(publicationsHtml, /aria-pressed="true"[^>]*>All/);
  assert.match(publicationsHtml, new RegExp(escapedPath("/research/cikm25-tutorial-continual-recommender-systems")));
  assert.doesNotMatch(publicationsHtml, new RegExp(`href="${escapedPath("/research/tutorial-continual-recommender-systems")}`));

  const domesticResponse = await render("/publication/domestic-conference");
  const domesticHtml = await domesticResponse.text();
  assert.equal((domesticHtml.match(/<article/g) ?? []).length, 5);
  assert.match(domesticHtml, /Text-to-SQL 성능 향상을 위한 DB 탐색 기반 힌트 생성 기법/);
  assert.match(domesticHtml, /<span>KSC 2026 \(한국소프트웨어종합학술대회\)<\/span>/);
  assert.match(domesticHtml, /심세원, 강성구/);
  assert.match(domesticHtml, /효과적인 협업 필터링을 위한 신뢰 네트워크 밀도 강화 방안/);
  assert.match(domesticHtml, /강성구, 왕재민, 이연창, 김상욱/);
  assert.match(domesticHtml, /KDBC 2017[^]*?Best Paper Award/);
  assert.match(domesticHtml, /https:\/\/scholarworks\.bwise\.kr\/hanyang\/handle\/2021\.sw\.hanyang\/151151/);
});

test("restores the complete news archive and related links", async () => {
  const response = await render("/news");
  const html = await response.text();
  assert.match(html, /Program Committee member for SIGIR and ICLR/);
  assert.doesNotMatch(html, /KDD Datasets &amp; Benchmarks Track/);
  assert.equal((html.match(/<article/g) ?? []).length, 49);
  assert.match(html, /KJDB 2026/);
  assert.match(html, /href="https:\/\/kjdb2026\.github\.io\/program\.html"[^>]*>link<\/a>/);
  assert.match(html, /LLMs Can Rank, But What Should They See\? Completing, Compressing, and Personalizing Context/);
  assert.match(html, /class="news-type">Media/);
  assert.match(html, /Our profile-aware RAG research for university academic advising was featured in the media(?:<!-- -->)?: <a class="news-inline-link" href="https:\/\/news\.naver\.com\/article\/277\/0005845629\?sid=102">link<\/a>/);
  assert.match(html, new RegExp(escapedPath("/media/news/2026-profill-media-coverage.jpg")));
  assert.match(html, new RegExp(escapedPath("/publications#2026-emnlp-hobit")));
  assert.match(html, new RegExp(escapedPath("/publications#2026-emnlp-pearl")));
  assert.match(html, /EMNLP 2026 Demo/);
  assert.match(html, /EMNLP 2026/);
  assert.match(html, /Accepted Paper[^]*?CIKM 2026 Workshop/);
  assert.doesNotMatch(html, /CIKM 2026 KEIR Workshop Oral/);
  assert.ok(html.indexOf("2026-cikm-tracer") < html.indexOf("2026-cikm-keir-compact-sparse-spaces"));
  assert.ok(html.indexOf("2026-cikm-keir-compact-sparse-spaces") < html.indexOf("2026-colm-reward-factorization"));
  assert.match(html, /ACL 2026 Findings/);
  assert.match(html, /EMNLP 2025 Findings/);
  assert.doesNotMatch(html, /EMNLP Demo 2026|EMNLP Main 2026|ACL Findings 2026|EMNLP Findings 2025/);
  assert.ok(html.indexOf("2026-emnlp-hobit") < html.indexOf("2026-emnlp-pearl"));
  assert.match(html, /AI SeoulTech Scholarship/);
  assert.match(html, new RegExp(escapedPath("/publications#2026-cikm-environment-conditioned")));
  assert.match(html, new RegExp(escapedPath("/media/publications/2026/2026-cikm-environment-conditioned.jpg")));
  assert.match(html, new RegExp(escapedPath("/media/publications/2026/2026-dasfaa-tutorial.png")));
  assert.match(html, new RegExp(escapedPath("/media/publications/2025/2025-cikm-tutorial.png")));
  assert.doesNotMatch(html, /\/media\/publications\/pub-\d+/);
  assert.doesNotMatch(html, /\/media\/lab-life\/event-/);
  assert.doesNotMatch(html, /\/media\/people\/(?:seongku|seunghan)\.jpg/);
  assert.doesNotMatch(html, /hero-ship/);
});

test("presents research areas, major projects, and verified collaborators", async () => {
  const response = await render("/research");
  const html = await response.text();

  assert.equal((html.match(/class="research-area-summary"/g) ?? []).length, 3);
  for (const topic of ["recommendation", "search-retrieval", "knowledge-mining"]) {
    assert.match(html, new RegExp(`${escapedPath("/publications")}\\?topics=${topic}#publication-filter`));
  }
  assert.equal((html.match(/class="research-project-item"/g) ?? []).length, 6);
  assert.match(html, /class="research-project-group-title">Ongoing/);
  assert.match(html, /class="research-project-group-title">Completed/);
  assert.match(html, /Ongoing[\s\S]*IITP[\s\S]*Samsung Electronics[\s\S]*NRF[\s\S]*Completed[\s\S]*KT[\s\S]*NAVER[\s\S]*Microsoft Research Asia/);
  assert.equal((html.match(/class="research-project-role">책임</g) ?? []).length, 4);
  assert.equal((html.match(/class="research-project-role">참여</g) ?? []).length, 2);
  assert.equal((html.match(/class="collaborator-logo"/g) ?? []).length, 10);
  assert.match(html, /We are always open to a wide range of collaborations/);
  assert.doesNotMatch(html, /Industry &amp; public R&amp;D|Discuss collaboration/);
  assert.match(html, /Microsoft Research Asia/);
  for (const period of ["2026–2029", "2025–2026", "2023–2024"]) {
    assert.match(html, new RegExp(period));
  }
  assert.match(html, /Scientific AI를 위한 과학 도메인 특화 계층적 Knowledge Graph 기반 RAG 기술/);
  assert.match(html, /2026–2027/);
  assert.match(html, /AI Star Fellowship \(AI최고급신진연구자지원\)/);
  assert.match(html, /IITP/);
  assert.match(html, /2026–2031/);
  assert.match(html, /Samsung Electronics/);
  assert.match(html, /Mohamed bin Zayed University of Artificial Intelligence/);
  assert.match(html, /Academic and Industry Collaborators/);
  assert.doesNotMatch(html, />Collaborators<|Institutions and companies with which/);
  assert.doesNotMatch(html, /기계학습 기반 의사결정 지원 기술/);
  assert.match(html, /University of Illinois Urbana-Champaign/);
  assert.match(html, /We structure and continually refine knowledge to help people find relevant information and discover what matters to them/);
  for (const topic of [
    "Agentic Search",
    "Graph RAG",
    "Ontology Construction",
    "User Simulation",
    "Personalization",
    "Multimodal Knowledge",
    "Multimodal Retrieval",
    "Multimodal Recommendation",
  ]) {
    assert.match(html, new RegExp(topic));
  }
  assert.match(html, new RegExp(escapedPath("/media/collaborators/postech.jpg")));
  assert.match(html, new RegExp(escapedPath("/media/collaborators/kt.png")));
  assert.match(html, new RegExp(escapedPath("/media/collaborators/samsung-electronics.svg")));
  assert.match(html, new RegExp(escapedPath("/media/collaborators/mbzuai.png")));
});

test("keeps event captions matched to the verified local photographs", async () => {
  const response = await render("/events");
  const html = await response.text();
  const expectedPairs = [
    ["2026-11-cikm-profiling-poster.jpg", "CIKM 2026 · 2026.11"],
    ["2026-11-cikm-multibehavior-presentation.jpg", "CIKM 2026 · 2026.11"],
    ["2026-11-cikm-scord-presentation.jpg", "CIKM 2026 · 2026.11"],
    ["2026-12-naver-invited-talk-sanggyu-han.jpg", "Invited talk by a NAVER tech leader (Sanggyu Han)"],
    ["2026-08-joint-workshop.jpg", "Joint workshop · 2026.08"],
    ["2026-sigir-conference.jpg", "SIGIR 2026"],
    ["2026-dasfaa-photo-booth.jpg", "DASFAA 2026"],
    ["2026-04-itrc-exhibition.jpg", "ITRC Talent Development Exhibition"],
    ["2026-03-group-dinner.jpg", "Group dinner"],
    ["2026-02-joint-workshop.jpg", "Joint workshop"],
    ["2025-12-naver-invited-talk.jpg", "Invited talk by a NAVER tech leader (Keunchan Park)"],
    ["2025-cikm-tutorial.jpg", "CIKM 2025 · Tutorial"],
    ["2025-cikm-dinner.jpg", "CIKM 2025"],
  ];

  for (const [image, title] of expectedPairs) {
    const escapedTitle = title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    assert.match(html, new RegExp(`${image}[^<]*[^]*?${escapedTitle}`), `${image} should render with ${title}`);
  }

  assert.match(html, /DASFAA 2026/);
  assert.match(html, /CIKM 2025/);
  assert.match(html, /IDEA × DAIS Joint Workshop/);
  assert.match(html, /August 28, 2026/);
  assert.match(html, new RegExp(`${escapedPath("/events/joint-workshop")}#workshop-2026-08`));
  assert.match(html, /Tutorials &amp; Workshops/);
  assert.match(html, />Gallery</);
  assert.ok(html.indexOf(">Gallery<") < html.indexOf("Tutorials &amp; Workshops"), "Gallery should appear before tutorials and workshops");
  assert.ok(html.indexOf('class="gallery-year-heading">2026') < html.indexOf('class="gallery-year-heading">2025'), "Gallery years should be newest first");
  assert.match(html, /DASFAA 2026 Tutorial[^]*?2026-04-27[^]*?Continual Recommender Systems: A Focus on LLMs and Evolving Trends/);
  assert.match(html, new RegExp(escapedPath("/media/publications/2026/2026-dasfaa-tutorial.png")));
  assert.match(html, new RegExp(escapedPath("/media/publications/2025/2025-cikm-tutorial.png")));
  assert.match(html, new RegExp(escapedPath("/media/brand/korea-university-logo.png")));
  assert.doesNotMatch(html, /<figure[^>]*class="wide"/);
  assert.doesNotMatch(html, /Invited talk at UIUC/);
  assert.doesNotMatch(html, /DAIS Lab @ Korea University/);

  const workshopResponse = await render("/events/joint-workshop");
  const workshopHtml = await workshopResponse.text();
  assert.match(workshopHtml, /26\.08\.28 · IDEA × DAIS Joint Workshop/);
  assert.match(workshopHtml, /김윤서 — Recent work on Graph RAG/);
  assert.match(workshopHtml, /황도준 — Recent work on LLM-based Recommendation/);
  assert.match(workshopHtml, /강동혁 — Recent work on Multimodal Personalization/);
  assert.match(workshopHtml, /이승한 — Recent work on Multimodal Recommendation/);
  assert.match(workshopHtml, /이성은 — Recent work on Scientific Document Retrieval/);
  assert.match(workshopHtml, /백승현 — Recent work on Session-based Recommendation/);
  assert.doesNotMatch(workshopHtml, /Recent work on (추천 시스템|멀티모달|과학 논문|세션 기반)/);
  assert.match(workshopHtml, /Structure Shapes the Future of Data × LLM Systems/);
  assert.match(workshopHtml, /15:00–16:00 · Invited talk[^]*?<strong>Speaker:<\/strong>[^]*?권원빈 교수님 \(성균관대학교\)[^]*?<strong>Title:<\/strong>/);
  assert.match(workshopHtml, /16:00–17:30 · IDEA × DAIS × MIND LAB research sharing and discussion[^]*?<ul class="workshop-sublist">[^]*?이제윤 — Recent work on Scientific RAG/);
  assert.doesNotMatch(workshopHtml, /목표:|안내 사항|안내사항/);

  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.detail-page\{[^}]*max-width:none/);
  assert.match(css, /\.detail-page \.workshop-sublist li\{[^}]*color:inherit/);
  assert.match(css, /\.detail-page \.workshop-sublist strong\{[^}]*color:inherit/);
});

test("restores teaching years, course pages, embeds, and archive links", async () => {
  const teachingResponse = await render("/teaching");
  const teachingHtml = await teachingResponse.text();
  assert.match(teachingHtml, />2026</);
  assert.match(teachingHtml, />2025</);
  assert.match(teachingHtml, /AAI112/);
  assert.match(teachingHtml, new RegExp(escapedPath("/teaching/aai112-natural-language-processing")));
  assert.doesNotMatch(teachingHtml, /Teaching philosophy|Understand the foundations/);

  const courseChecks = [
    ["/teaching/cose361-artificial-intelligence", "1bm0oxt1Nl86ZwyuzjfpQzLhugG6ZOT6vbVt28KQZwTI", "15xjHH5Z6uTp7tyi5zwjG0GKvxEEK06e3"],
    ["/teaching/data304-bigdata-analysis", "1CXKAnsssss9O5C0SDDXdy7tiMbZHFB6fO8uhWiy7OH8", "1B-zQeTbjYU3OwjJ-KYkm8rEEpW5z9ADv"],
    ["/teaching/aai114-text-mining", "1GkP2mwVJvbws56CyoB1GSVN1LHLZxKwdcQg8P4leFi0", "2025 Fall"],
  ];

  for (const [path, embedId, linkedContent] of courseChecks) {
    const response = await render(path);
    const html = await response.text();
    assert.match(html, new RegExp(embedId), path);
    assert.match(html, new RegExp(linkedContent), path);
  }

  const data304Response = await render("/teaching/data304-bigdata-analysis");
  const data304Html = await data304Response.text();
  assert.match(data304Html, /2PACX-1vSlXLl2tBjqCMPqy2uSqaNclrII9dSEJfOv_jsMYN3NB-t6IPL1zq67gue6YUkusg/);
  assert.match(data304Html, new RegExp(escapedPath("/teaching/data304_fall_2025")));

  const reviewChecks = [
    ["/teaching/cose361_spring_2026", 78, /This was my favorite class this semster/],
    ["/teaching/cose361_spring_2025", 89, /AI is a rapidly growing field/],
    ["/teaching/data304_fall_2025", 82, /The course extremely well planned and executed/],
  ];
  for (const [path, count, excerpt] of reviewChecks) {
    const response = await render(path);
    const html = await response.text();
    assert.equal((html.match(/class="student-review"/g) ?? []).length, count, path);
    assert.match(html, excerpt, path);
    assert.doesNotMatch(html, /<iframe/i, path);
  }
});

test("restores complete tutorial content and preserves public route aliases", async () => {
  const dasfaaResponse = await render("/research/dasfaa26-tutorial-continual-recommender-systems");
  const dasfaaHtml = await dasfaaResponse.text();
  assert.match(dasfaaHtml, /A Focus on LLMs and Evolving Trends/);
  assert.match(dasfaaHtml, /Expected audience/);
  assert.match(dasfaaHtml, /Part V: Open Challenges and Future Directions/);
  assert.match(dasfaaHtml, /Seunghan Lee/);
  assert.match(dasfaaHtml, /Continual low-rank adapters/);
  assert.match(dasfaaHtml, /16(?:<!-- -->)? works/);

  const cikmResponse = await render("/research/cikm25-tutorial-continual-recommender-systems");
  const cikmHtml = await cikmResponse.text();
  assert.match(cikmHtml, /Hanghang Tong/);
  assert.match(cikmHtml, /1bzkX5wuiQe5hh5RmBdHKKEbRFbD0bjvV/);
  assert.match(cikmHtml, /1Ki2arohAZ9JZUBLa1Hf5_W5vROW0_bER/);
  assert.match(cikmHtml, /13(?:<!-- -->)? works/);

  const aliases = [
    ["/events/dasfaa26-tutorial-continual-recommender-systems", /DASFAA 2026/],
    ["/events/cikm25-tutorial-continual-recommender-systems", /CIKM 2025/],
    ["/research/tutorial-continual-recommender-systems", /CIKM 2025/],
  ];
  for (const [path, expected] of aliases) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    assert.match(await response.text(), expected, path);
  }
});

test("keeps the Join us page faithful to the public admission notice and FAQ", async () => {
  const response = await render("/join");
  const html = await response.text();
  assert.match(html, /2027학년도 대학원생 모집은 마감되었습니다\./);
  assert.match(html, /최대 지도 가능 인원에 도달하여, SW·AI융합대학원 논문 지도 요청은 더 이상 받고 있지 않습니다\./);
  assert.doesNotMatch(html, /id="admission-status-heading">모집 안내/);
  assert.match(html, /Please send \(1\) a self-introduction, \(2\) CV, and \(3\) your academic transcript to[^]*?seongkukang@korea\.ac\.kr/);
  assert.doesNotMatch(html, /Graduate students &amp; undergraduate research interns/);
  const applicationInstructions = html.match(/<p class="application-instructions">([^]*?)<\/p>/)?.[1] ?? "";
  assert.doesNotMatch(applicationInstructions, /<a\b|mailto:/);
  assert.match(html, /Do I need to have any qualifications to join your research group\?/);
  assert.match(html, /with a particular emphasis on large language models \(LLMs\) as reasoning agents/);
  assert.match(html, /Data Mining \(KDD, WWW, CIKM\), Information Retrieval \(SIGIR, WSDM\)/);
  assert.match(html, /<strong>Sufficient English proficiency<\/strong> to read and understand research papers/);
  assert.match(html, /<strong>How to apply<\/strong>: Please email/);
  assert.equal((html.match(/class="faq-requirements"/g) ?? []).length, 2);
  assert.match(html, /Internships begin during the summer and winter breaks/);
  assert.match(html, /class="application-instructions"/);
  assert.equal((html.match(/class="faq-item"/g) ?? []).length, 4);
  assert.doesNotMatch(html, /<section class="faq"[^]*?<details/);
  assert.doesNotMatch(html, /class="application-email"|class="apply-mail"|class="apply shell"/);
  assert.doesNotMatch(html, /Do meaningful work with people who care|Start with a thoughtful introduction/);
});
