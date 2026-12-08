gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// 숫자는 모션 설정과 상관없이 최종값을 보여줘야 함
const counters = document.querySelectorAll("[data-count]");
if (reduce) {
  counters.forEach((el) => (el.textContent = el.dataset.count));
} else {
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => { e.preventDefault(); lenis.scrollTo(a.getAttribute("href")); })
  );

  // 1. 히어로: <br> 기준 줄을 감싸고 아래에서 올라오게
  document.querySelectorAll("[data-split]").forEach((el) => {
    el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i)
      .map((l) => `<span class="line"><span>${l}</span></span>`).join("");
  });
  gsap.from(".hero .line > span", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.08, delay: 0.15 });
  gsap.from(".hero__marquee", { y: 120, opacity: 0, duration: 1.4, ease: "power3.out", delay: 0.3 });

  // 마퀴: 기본 속도 + 스크롤 속도/방향 반영
  const track = document.querySelector(".marquee__track");
  let x = 0, dir = -1, boost = 0;
  lenis.on("scroll", ({ velocity }) => { if (velocity) dir = velocity > 0 ? -1 : 1; boost = Math.min(Math.abs(velocity), 40); });
  gsap.ticker.add(() => {
    const half = track.scrollWidth / 2;
    x += dir * (1.2 + boost * 0.6);
    boost *= 0.92;
    if (x <= -half) x += half;
    if (x > 0) x -= half;
    track.style.transform = `translate3d(${x}px,0,0)`;
  });
  gsap.to(".hero__lead, .hero__meta", { yPercent: -60, opacity: 0, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // 2. 소개문: 단어 단위로 채워짐
  const fill = document.querySelector("[data-fill]");
  fill.innerHTML = fill.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
  gsap.to(fill.querySelectorAll(".w"), { opacity: 1, stagger: 0.1, ease: "none",
    scrollTrigger: { trigger: fill, start: "top 75%", end: "bottom 45%", scrub: true } });

  // 방식 항목: 화면 가운데 온 항목만 진하게
  gsap.utils.toArray(".sticky__right li").forEach((li) =>
    ScrollTrigger.create({ trigger: li, start: "top 60%", end: "bottom 40%", toggleClass: "is-on" })
  );

  // 3·7. 일반 등장
  gsap.utils.toArray("[data-reveal]").forEach((el) =>
    gsap.from(el, { y: 60, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } })
  );

  // 4. 카운트업
  counters.forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, { v: +el.dataset.count, duration: 1.8, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
      onUpdate: () => (el.textContent = Math.round(o.v)) });
  });

  // 5. 가로 스크롤
  const workTrack = document.querySelector(".work__track");
  const dist = () => workTrack.scrollWidth - innerWidth;
  const hTween = gsap.to(workTrack, { x: () => -dist(), ease: "none",
    scrollTrigger: { trigger: ".work", pin: ".work__pin", start: "top top", end: () => "+=" + dist(), scrub: 1, invalidateOnRefresh: true } });

  // 6. 스택 두 줄 반대 방향
  document.querySelectorAll(".stack__row").forEach((row) => {
    row.innerHTML += row.innerHTML;
    gsap.fromTo(row, { xPercent: row.dataset.dir > 0 ? -25 : 0 }, { xPercent: row.dataset.dir > 0 ? 0 : -25, ease: "none",
      scrollTrigger: { trigger: ".stack", start: "top bottom", end: "bottom top", scrub: true } });
  });

  // 7. 타임라인 선
  gsap.to(".timeline__line i", { scaleY: 1, ease: "none",
    scrollTrigger: { trigger: ".timeline__body", start: "top 70%", end: "bottom 70%", scrub: true } });

  // 8. 연락 섹션 진입 시 배경 반전
  ScrollTrigger.create({ trigger: ".contact", start: "top 60%", toggleClass: { targets: "body", className: "dark" } });

  // ── 다이나믹 효과 ──
  // 상단 진행 바
  gsap.to(".progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });

  // 히어로 이름이 커지며 위로 빠짐
  gsap.to(".hero__marquee", { scale: 1.45, yPercent: -35, transformOrigin: "50% 100%", ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // 미모지: 둥둥 떠 있다가 스크롤하면 굴러가며 빠짐
  gsap.from(".hero__face", { scale: 0, duration: 1.2, ease: "back.out(1.8)", delay: 0.5 });
  gsap.to(".hero__face", { yPercent: -12, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
  gsap.to(".hero__face", { x: () => innerWidth * 0.3, rotate: 220, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // 진한 작업 섹션이 둥근 창에서 화면 가득 펼쳐짐
  gsap.fromTo(".work", { clipPath: "inset(14% 10% 0% 10% round 48px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
    scrollTrigger: { trigger: ".work", start: "top bottom", end: "top top", scrub: true } });

  // 큰 제목: 글자 단위로 비틀며 올라옴
  document.querySelectorAll(".sticky__left h2, .work__title, .contact__big").forEach((el) => {
    el.innerHTML = el.innerHTML.split(/(<br\s*\/?>)/i)
      .map((p) => (/^<br/i.test(p) ? p : [...p].map((c) => (c === " " ? " " : `<span class="ch">${c}</span>`)).join("")))
      .join("");
    gsap.from(el.querySelectorAll(".ch"), { yPercent: 110, rotate: 14, opacity: 0, duration: 0.9, ease: "power4.out", stagger: 0.04,
      scrollTrigger: { trigger: el, start: "top 80%" } });
  });

  // 카드: 가로 이동 중 위아래로 엇갈려 흐름
  gsap.utils.toArray(".card").forEach((c, i) =>
    gsap.fromTo(c, { y: i % 2 ? 90 : -50 }, { y: i % 2 ? -90 : 50, ease: "none",
      scrollTrigger: { trigger: c, containerAnimation: hTween, start: "left right", end: "right left", scrub: true } })
  );

  // 스크롤 속도만큼 카드·스택 줄이 기울어짐
  const setSkew = gsap.quickTo(".card, .stack__row", "skewX", { duration: 0.5, ease: "power3" });
  lenis.on("scroll", ({ velocity }) => setSkew(gsap.utils.clamp(-12, 12, -velocity * 0.4)));

  // 연락 문구가 작게 시작해서 커짐
  gsap.from(".contact__big", { scale: 0.7, transformOrigin: "0% 100%", ease: "none",
    scrollTrigger: { trigger: ".contact", start: "top bottom", end: "top 15%", scrub: true } });
}
