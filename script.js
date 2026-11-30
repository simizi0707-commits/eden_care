// 연도 표시
document.getElementById("year").textContent = new Date().getFullYear();

// 헤더 스크롤 효과
const header = document.getElementById("header");
window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 10);
});

// 모바일 메뉴
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  })
);

// 스크롤 등장 효과
document.querySelectorAll(".card, .feature, .steps li, details, .two-col > *").forEach((el) => el.classList.add("reveal"));
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
  }),
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// 숫자 카운트 애니메이션
const counters = document.querySelectorAll("[data-count]");
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = +el.dataset.count;
    const start = performance.now();
    const duration = 1400;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3))).toLocaleString();
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    countIO.unobserve(el);
  });
}, { threshold: 0.6 });
counters.forEach((c) => countIO.observe(c));

// ===== 상담 폼 → 구글폼 전송 =====
// ▼ 아래 값을 본인의 구글폼 정보로 바꿔 주세요. (찾는 방법은 안내 참고)
const GOOGLE_FORM = {
  // 구글폼 제출 주소: .../viewform 을 .../formResponse 로 바꾼 주소
  action: "https://docs.google.com/forms/d/e/1FAIpQLSf2pYaqYNIaJcVVtyYCMlBd8nhX8KTXIcED24SWghTlrQnMqw/formResponse",
  // 각 질문의 entry 번호 (예: "entry.1234567890")
  fields: {
    name: "entry.305149285",     // 이름
    phone: "entry.823360314",    // 연락처
    type: "entry.1646149258",    // 문의 유형
    message: "entry.168496005"   // 문의 내용
  }
};

const form = document.getElementById("contactForm");
const msg = document.getElementById("formMsg");
const submitBtn = form.querySelector('button[type="submit"]');
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = form.elements.name;
  const phone = form.elements.phone;
  let ok = true;
  [name, phone].forEach((f) => f.classList.remove("invalid"));
  if (!name.value.trim()) { name.classList.add("invalid"); ok = false; }
  if (!/^[0-9\-\s+]{9,15}$/.test(phone.value.trim())) { phone.classList.add("invalid"); ok = false; }
  msg.classList.toggle("error", !ok);
  if (!ok) { msg.textContent = "이름과 올바른 연락처를 입력해 주세요."; return; }

  // 구글폼 주소 또는 entry 번호가 아직 설정되지 않은 경우
  const notSet = GOOGLE_FORM.action.includes("여기에_폼_ID") ||
    Object.values(GOOGLE_FORM.fields).some((v) => v.includes("entry.000000000"));
  if (notSet) {
    msg.classList.add("error");
    msg.textContent = "상담 신청 연결이 아직 설정되지 않았습니다. 전화 010-9235-7556 으로 문의해 주세요.";
    return;
  }

  const body = new URLSearchParams();
  body.append(GOOGLE_FORM.fields.name, name.value.trim());
  body.append(GOOGLE_FORM.fields.phone, phone.value.trim());
  body.append(GOOGLE_FORM.fields.type, form.elements.type.value);
  body.append(GOOGLE_FORM.fields.message, form.elements.message.value.trim());

  submitBtn.disabled = true;
  msg.classList.remove("error");
  msg.textContent = "전송 중입니다...";
  try {
    // 구글폼은 응답 내용을 읽을 수 없어(no-cors) 네트워크 오류만 감지할 수 있습니다.
    await fetch(GOOGLE_FORM.action, { method: "POST", mode: "no-cors", body });
    msg.textContent = `${name.value.trim()}님, 상담 신청이 접수되었습니다. 곧 연락드리겠습니다.`;
    form.reset();
  } catch (err) {
    msg.classList.add("error");
    msg.textContent = "전송에 실패했습니다. 잠시 후 다시 시도하거나 전화 010-9235-7556 으로 문의해 주세요.";
  } finally {
    submitBtn.disabled = false;
  }
});
