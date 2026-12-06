const dissertationTitle = document.title;
const chapters = new Map(chapterCatalog.map((chapter) => [chapter.id, chapter]));
const clips = new Map(videoCatalog.map((clip) => [clip.id, clip]));
const overviewClip = clips.get(chapters.get("8").featured);

const readingPath = [...chapterCatalog].reverse();

const overview = document.querySelector("#overview");
const chapterView = document.querySelector("#chapter-view");
const archive = document.querySelector("#archive");
const chapterTitle = document.querySelector("#chapter-title");
const chapterDetail = document.querySelector("#chapter-detail");
const playlist = document.querySelector("#chapter-playlist");
const videoSection = chapterView.querySelector(".chapter-videos");
const method = chapterView.querySelector(".chapter-method");
const player = document.querySelector("#reproductor");
const overviewPlayer = document.querySelector("#overview-player");
const chapterPlayer = document.querySelector("#chapter-player");
const video = document.querySelector("#clip-video");
const clipTitle = document.querySelector("#clip-title");
const duration = document.querySelector("#clip-duration");
const error = document.querySelector("#video-error");
const timeline = document.querySelector("#video-timeline");
const coordinationSteps = document.querySelector("#coordination-steps");
const momentButtons = [];
const status = document.querySelector("#view-status");
const tabs = document.querySelector(".site-nav");
let renderedChapter;
let visibleView;
let activeClip;

function poster(clip) {
  return `media/${clip.id}.${clip.poster || "jpg"}`;
}

function clock(seconds) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function momentButton(moment, includeDescription = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = includeDescription ? "step-button" : "timeline-button";
  const time = document.createElement("time");
  time.className = "moment-time";
  time.dateTime = `PT${moment.time}S`;
  const fraction = String(moment.time).split(".")[1];
  time.textContent = `${clock(moment.time)}${fraction ? "." + fraction : ""}`;

  const label = document.createElement("strong");
  label.textContent = moment.label;
  button.append(time, label);
  if (includeDescription) {
    const detail = document.createElement("span");
    detail.className = "step-description";
    detail.textContent = moment.description;
    button.append(detail);
  }
  button.addEventListener("click", () => {
    video.currentTime = moment.time;
    video.play().catch(() => {});
    if (includeDescription) video.scrollIntoView({ block: "nearest" });
  });
  return button;
}

function updateMoments() {
  if (activeClip !== overviewClip.id) return;
  const selected = coordinationMoments.findLastIndex((moment) => video.currentTime >= moment.time);
  momentButtons.forEach((buttons, index) => {
    for (const button of buttons) {
      if (selected === index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    }
  });
}

function showClip(clip, isOverview) {
  const source = `media/${clip.id}.mp4`;
  const evidence = document.querySelector("#clip-evidence");
  evidence.hidden = isOverview;
  evidence.textContent = clip.evidence;
  document.querySelector("#clip-meta").textContent = `Chapter ${clip.chapter} · ${clip.format}`;
  document.querySelector("#clip-description").textContent = clip.description;
  clipTitle.textContent = clip.title;

  activeClip = clip.id;
  timeline.hidden = isOverview || clip !== overviewClip;
  updateMoments();
  if (video.getAttribute("src") !== source) {
    video.pause();
    error.hidden = true;
    duration.textContent = "";
    video.poster = poster(clip);
    video.src = source;
  }
  if (video.error) error.hidden = false;
  if (Number.isFinite(video.duration)) duration.textContent = clock(video.duration);

  for (const item of playlist.children) {
    if (item.dataset.clip === activeClip) {
      item.setAttribute("aria-current", "true");
    } else {
      item.removeAttribute("aria-current");
    }
  }
}

function openView(view, route) {
  if (visibleView !== view) {
    video.pause();
    overview.hidden = view !== "overview";
    chapterView.hidden = view !== "chapter";
    archive.hidden = view !== "archive";
    if (view === "overview") overviewPlayer.append(player);
    if (view === "chapter") chapterPlayer.append(player);
    visibleView = view;
  }
  for (const link of tabs.children) {
    if (link.getAttribute("href") === route) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function focusSection(target, moveFocus) {
  if (!target) return;
  target.scrollIntoView({ block: "start" });
  if (moveFocus) {
    const heading = target.matches("h1, h2") ? target : target.querySelector("h1, h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
}

function insertTemplate(container, id) {
  container.append(document.getElementById(id).content.cloneNode(true));
}

function drawPlaylist(chapter) {
  playlist.replaceChildren(...videoCatalog.filter((clip) => clip.chapter === chapter.id).map((clip) => {
    const link = document.createElement("a");
    link.href = `#video-${clip.id}`;
    link.className = "playlist-item";
    link.dataset.clip = clip.id;

    const image = document.createElement("img");
    image.src = poster(clip);
    image.alt = "";
    image.loading = "lazy";
    image.width = 128;
    image.height = 72;

    const copy = document.createElement("span");
    const title = document.createElement("strong");
    title.textContent = clip.title;
    const format = document.createElement("small");
    format.textContent = clip.format;
    copy.append(title, format);
    link.append(image, copy);
    return link;
  }));
}

function drawChapter(chapter) {
  chapterTitle.textContent = chapter.title;
  document.querySelector("#chapter-number").textContent = `Chapter ${chapter.id} · ${chapter.label}`;
  document.querySelector("#chapter-description").textContent = chapter.description;
  videoSection.id = `chapter-${chapter.id}-videos`;
  method.id = `chapter-${chapter.id}-method`;
  document.querySelector("#chapter-videos-link").href = `#${videoSection.id}`;
  document.querySelector("#chapter-method-link").href = `#${method.id}`;
  document.querySelector("#chapter-results-link").href = `#chapter-${chapter.id}-results`;
  const paperLink = document.querySelector("#chapter-paper-link");
  paperLink.hidden = !chapter.hasPublications;
  if (chapter.hasPublications) paperLink.href = `#chapter-${chapter.id}-publications`;

  drawPlaylist(chapter);
  document.querySelector("#method-steps").replaceChildren(...chapter.method.map(([label, text]) => {
    const item = document.createElement("li");
    const heading = document.createElement("h3");
    heading.textContent = label;
    const description = document.createElement("p");
    description.textContent = text;
    item.append(heading, description);
    return item;
  }));
  chapterDetail.replaceChildren();
  insertTemplate(chapterDetail, `results-${chapter.id}`);
  if (chapter.hasPublications) insertTemplate(chapterDetail, `publications-${chapter.id}`);

  document.querySelector("#coordination-planners").hidden = chapter.id !== "8";
  const index = readingPath.indexOf(chapter);
  const neighbors = document.querySelector("#chapter-neighbors");
  neighbors.replaceChildren();
  for (const nextIndex of [index - 1, index + 1]) {
    const neighbor = readingPath[nextIndex];
    if (!neighbor) continue;
    const link = document.createElement("a");
    link.href = `#chapter-${neighbor.id}`;
    const label = document.createElement("small");
    label.textContent = nextIndex < index ? "Toward coordination" : "Go deeper";
    link.append(label, `Chapter ${neighbor.id} · ${neighbor.label}`);
    neighbors.append(link);
  }
  renderedChapter = chapter.id;
}

function showArchive(kind) {
  openView("archive");
  const title = kind === "publications" ? "Associated publications" : "Dissertation results";
  document.querySelector("#archive-title").textContent = title;
  const content = document.querySelector("#archive-content");
  // Chapters and the legacy archive can display the same templates.
  chapterDetail.replaceChildren();
  renderedChapter = undefined;
  content.replaceChildren();
  for (const chapter of chapterCatalog) {
    if (kind === "results" || chapter.hasPublications) insertTemplate(content, `${kind}-${chapter.id}`);
  }
  document.title = `${title} · Learning Robotic Tasks`;
}

function navigate(moveFocus = false) {
  const path = location.hash.slice(1);
  if (path === "main" && visibleView) return;
  const clip = path.startsWith("video-") ? clips.get(path.slice(6)) : undefined;
  const match = /^chapter-([4-8])(?:-(videos|method|results|publications))?$/.exec(path);
  const chapter = chapters.get(clip?.chapter ?? match?.[1]);

  if (chapter) {
    document.querySelector("#archive-content").replaceChildren();
    openView("chapter", `#chapter-${chapter.id}`);
    if (renderedChapter !== chapter.id) drawChapter(chapter);
    const section = match?.[2];
    const current = clips.get(activeClip);
    const selected = clip || (section && current?.chapter === chapter.id ? current : clips.get(chapter.featured));
    showClip(selected, false);
    document.title = `Chapter ${chapter.id} · ${chapter.label} | Learning Robotic Tasks`;
    status.textContent = clip ? `Selected video, ${clip.title}.` : `Chapter ${chapter.id}, ${chapter.title}.`;
    const target = clip ? player : section ? document.getElementById(path) : chapterView;
    focusSection(target || chapterView, moveFocus);
    return;
  }

  if (path === "publications" || path === "resultados") {
    showArchive(path === "publications" ? "publications" : "results");
    focusSection(archive, moveFocus);
    return;
  }

  openView("overview", "#inicio");
  showClip(overviewClip, true);
  document.title = dissertationTitle;
  if (path === "agent-diagram" || path === "coordination-example") {
    focusSection(document.getElementById(path), moveFocus);
  } else if (path === "chapters" || path === "demostraciones") {
    focusSection(document.querySelector("#chapters"), moveFocus);
  } else if (path !== "main" && (moveFocus || path === "inicio")) {
    overview.scrollIntoView({ block: "start" });
    if (moveFocus) document.querySelector("#overview-title").focus({ preventScroll: true });
  }
}

for (const moment of coordinationMoments) {
  const step = document.createElement("li");
  const expanded = momentButton(moment, true);
  const compact = momentButton(moment);
  step.append(expanded);
  coordinationSteps.append(step);
  timeline.append(compact);
  momentButtons.push([expanded, compact]);
}

const depthTrack = document.querySelector("#depth-track");
for (const chapter of readingPath.slice(1)) {
  const link = document.createElement("a");
  link.href = `#chapter-${chapter.id}`;
  link.className = "depth-card";

  const image = document.createElement("img");
  image.src = poster(clips.get(chapter.featured));
  image.alt = "";
  image.loading = "lazy";
  image.width = 256;
  image.height = 144;

  const copy = document.createElement("div");
  copy.className = "depth-card-copy";
  const index = document.createElement("span");
  index.className = "kicker";
  index.textContent = `Chapter ${chapter.id} · ${chapter.label}`;
  const question = document.createElement("h3");
  question.textContent = chapter.question;
  const description = document.createElement("p");
  description.textContent = chapter.overview;
  copy.append(index, question, description);
  link.append(image, copy);
  depthTrack.append(link);
}

video.addEventListener("loadedmetadata", () => {
  error.hidden = true;
  if (Number.isFinite(video.duration)) duration.textContent = clock(video.duration);
});
video.addEventListener("timeupdate", updateMoments);
video.addEventListener("error", () => { error.hidden = false; });
video.addEventListener("contextmenu", (event) => event.preventDefault());
window.addEventListener("hashchange", () => navigate(true));
tabs.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (link?.getAttribute("href") === location.hash) navigate(true);
});
navigate();
