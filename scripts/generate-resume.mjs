import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "lib/content.json"), "utf8"));
const template = fs.readFileSync(path.join(root, "templates/index.template.html"), "utf8");
const { profile, resume, projects, operations, timeline, certs, military } = data;

function html(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function bullets(items = []) {
  return `<ul>${items.map((item) => `<li>${html(item)}</li>`).join("")}</ul>`;
}

function projectBlock(project, points) {
  return `
      <div class="proj">
        <div class="ph">
          <div class="pt">${html(project.title)}</div>
          <div class="pd">${html(project.period)} · ${html(project.team ?? "상시 담당")}</div>
        </div>
        <div class="pm">${html(resume.employer)} · ${html(project.role ?? "")} · ${html((project.stack ?? []).join(", "))}</div>
        ${bullets(points)}
      </div>`;
}

const companyTimeline = timeline[0];
const education = timeline.find((entry) => entry.title.includes("대학교")) ?? timeline.at(-1);
const internship = timeline.find((entry) => entry.title.includes("인턴"));

const projectHtml = projects
  .map((project) => projectBlock(project, resume.projectPoints[project.id] ?? project.points))
  .join("\n");
const operationsProject = {
  title: operations.title,
  period: operations.period,
  team: "상시 담당",
  role: "웹 개발·운영",
  stack: operations.stack,
};

const body = `
  <main class="page">
    <header>
      <div class="header-info">
        <div class="name">${html(profile.name)}</div>
        <div class="role">${html(resume.roleLine)}</div>
        <div class="role2">${html(resume.educationSummary)} · 총 경력 <span data-tenure="${html(resume.experienceStart)}">00년 00개월</span> · 웹 개발 <span data-tenure="${html(resume.developmentStart)}">00년 00개월</span></div>
        <div class="contact">
          <span>${html(profile.phone)}</span><span><a href="mailto:${html(profile.email)}">${html(profile.email)}</a></span><span><a href="${html(resume.github)}" target="_blank" rel="noopener">${html(resume.github.replace(/^https:\/\//, ""))}</a></span><br>
          <a class="portfolio-button" href="${html(resume.portfolioPdf)}" target="_blank" rel="noopener">포트폴리오 PDF 보기</a>
        </div>
      </div>
      <img class="photo" src="${html(resume.photo)}" alt="${html(profile.name)} 증명사진">
    </header>

    <section>
      <h2>소개</h2>
      <p>${html(profile.summary)}</p>
      <p>${html(profile.heroLead)}</p>
    </section>

    <section>
      <h2>기술</h2>
      <dl class="skills">
        ${resume.skillGroups.map(({ group, items }) => `<dt>${html(group)}</dt><dd>${html(items)}</dd>`).join("\n        ")}
      </dl>
    </section>

    <section>
      <h2>경력</h2>
      <div class="career">
        <div><b>${html(companyTimeline.title)}</b> · ${html(companyTimeline.org)}</div>
        <div class="pd">${html(companyTimeline.period)} · 총 <span data-tenure="${html(resume.experienceStart)}">00년 00개월</span></div>
      </div>
      <p class="pm" style="margin-top:3px">${html(resume.careerDetail)} (<span data-tenure="${html(resume.developmentStart)}">00년 00개월</span>)</p>
    </section>

    <section>
      <h2>프로젝트</h2>
      ${projectHtml}
      ${projectBlock(operationsProject, resume.projectPoints.operations ?? operations.points)}
    </section>

    <section>
      <h2>학력 · 자격</h2>
      <div class="row">
        <div><b>${html(education.title)}</b> · ${html(education.org)} · ${html(education.desc)}</div>
        <div class="pd">${html(education.period)}</div>
      </div>
      <div class="two" style="margin-top:4px">
        ${certs.map((certificate) => `<div class="row"><div>${html(certificate.name)} · ${html(certificate.org)}</div><div class="pd">${html(certificate.date)}</div></div>`).join("\n        ")}
      </div>
    </section>

    <section>
      <h2>기타</h2>
      ${internship ? `<div class="row"><div><b>${html(internship.title)}</b> · ${html(internship.org)} — ${html(internship.desc)}</div><div class="pd">${html(internship.period)}</div></div>` : ""}
      <div class="row"><div>병역 · ${html(military)}</div></div>
    </section>
  </main>
  <script>
    (() => {
      const today = new Date();
      document.querySelectorAll('[data-tenure]').forEach((element) => {
        const [year, month, day] = element.dataset.tenure.split('-').map(Number);
        let months = (today.getFullYear() - year) * 12 + (today.getMonth() + 1 - month);
        if (today.getDate() < day) months -= 1;
        months = Math.max(0, months);
        const years = Math.floor(months / 12);
        const remainingMonths = months % 12;
        element.textContent = \`\${years}년 \${String(remainingMonths).padStart(2, '0')}개월\`;
      });
    })();
  </script>`;

if (!template.includes("<body>") || !template.includes("</body>")) {
  throw new Error("Resume template must contain <body> and </body> tags.");
}

const output = template
  .replace("{{RESUME_TITLE}}", `${html(profile.name)} 이력서`)
  .replace("{{OG_SITE_NAME}}", html(profile.name))
  .replace("{{OG_TITLE}}", html(`${profile.name} | ${resume.roleLine}`))
  .replace("{{OG_DESCRIPTION}}", html(profile.summary))
  .replaceAll("{{OG_IMAGE}}", html(resume.ogImage))
  .replace("{{OG_IMAGE_ALT}}", html(`${profile.name} 포트폴리오 대표 이미지`))
  .replace(/<body>[\s\S]*<\/body>/, `<body>${body}\n</body>`);

fs.writeFileSync(path.join(root, "index.html"), output, "utf8");
console.log("Generated index.html from lib/content.json");
