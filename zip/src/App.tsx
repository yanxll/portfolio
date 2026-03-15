import { useEffect } from 'react';

export default function App() {
  useEffect(() => {
    const gsap = (window as any).gsap;
    const CustomEase = (window as any).CustomEase;

    // 1. Efeitos de Parallax Suave (LERP) para Hero e Text Reveal (Secoes 1 a 3)
    const portrait = document.getElementById('portrait-container');
    const marquee = document.getElementById('marquee-container');
    const manifestoHeadline = document.getElementById('manifesto-headline');
    let manifestoWords = manifestoHeadline ? manifestoHeadline.querySelectorAll('.word') : [];

    let targetScrollY = window.scrollY;
    let currentScrollY = window.scrollY;
    let animationFrameId: number;

    const handleScroll = () => {
        targetScrollY = window.scrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    function renderScrollEffects() {
        currentScrollY += (targetScrollY - currentScrollY) * 0.08;

        if (portrait) portrait.style.transform = `translate3d(0, ${currentScrollY * 0.4}px, 0)`;
        if (marquee) marquee.style.transform = `translate3d(-${currentScrollY * 0.6}px, 0, 0)`;

        if (manifestoHeadline && manifestoWords.length > 0) {
            const rect = manifestoHeadline.parentElement!.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            const startReveal = windowHeight * 0.75;
            const endReveal = windowHeight * 0.25;
            let progress = (startReveal - rect.top) / (startReveal - endReveal);
            progress = Math.max(0, Math.min(1, progress));
            const totalWords = manifestoWords.length;
            
            manifestoWords.forEach((word: any, index) => {
                const wordStart = index / totalWords;
                const wordEnd = (index + 1) / totalWords;
                let wordProgress = (progress - wordStart) / (wordEnd - wordStart);
                wordProgress = Math.max(0, Math.min(1, wordProgress));
                word.style.opacity = (0.15 + (0.85 * wordProgress)).toString();
            });
        }
        animationFrameId = requestAnimationFrame(renderScrollEffects);
    }
    renderScrollEffects();

    // Intersection Observers (Gerais)
    document.querySelectorAll('.text-animate-container').forEach(container => {
        const words = container.querySelectorAll('.word');
        words.forEach((word: any, index) => {
            if(container.id !== 'manifesto-headline') {
                word.style.transitionDelay = `${index * 0.05}s`;
            }
        });
    });

    const observerOptions = { root: null, rootMargin: '0px', threshold: 0.15 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            } else {
                entry.target.classList.remove('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.text-animate-container, .reveal-up, .reveal-trigger').forEach(el => {
        if (el.id !== 'manifesto-headline') observer.observe(el);
    });

    // Lógica Custom Cursor Principal
    let cursorAnimationFrameId: number;
    const cursor = document.getElementById('custom-cursor');
    const cursorIcon = cursor?.querySelector('.cursor-icon') as HTMLElement;
    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    let cursorX = mouseX, cursorY = mouseY;
    let lastMouseX = mouseX, lastMouseY = mouseY;
    let accumulatedAngle = 0, currentAngle = 0, targetScale = 1, currentScale = 1;

    const handleMouseMove = (e: MouseEvent) => { mouseX = e.clientX; mouseY = e.clientY; };

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && cursor && cursorIcon) {
        window.addEventListener('mousemove', handleMouseMove);

        document.querySelectorAll('a, button').forEach(el => {
            el.addEventListener('mouseenter', () => targetScale = 1.5);
            el.addEventListener('mouseleave', () => targetScale = 1);
        });

        document.querySelectorAll('.project-image').forEach(el => {
            el.addEventListener('mouseenter', () => { cursor.classList.add('view-mode'); targetScale = 1; });
            el.addEventListener('mouseleave', () => cursor.classList.remove('view-mode'));
        });

        function animateCursor() {
            cursorX += (mouseX - cursorX) * 0.15;
            cursorY += (mouseY - cursorY) * 0.15;
            const dx = mouseX - lastMouseX, dy = mouseY - lastMouseY;
            const speed = Math.sqrt(dx * dx + dy * dy);

            if (speed > 2) {
                const rawAngle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
                let angleDiff = rawAngle - (accumulatedAngle % 360);
                if (angleDiff > 180) angleDiff -= 360;
                if (angleDiff < -180) angleDiff += 360;
                accumulatedAngle += angleDiff;
            }
            currentAngle += (accumulatedAngle - currentAngle) * 0.2;
            currentScale += (targetScale - currentScale) * 0.2;

            cursor!.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
            const squeeze = speed > 15 ? 0.95 : 1;
            cursorIcon.style.transform = `translate(-50%, -50%) rotate(${currentAngle}deg) scale(${currentScale * squeeze})`;
            lastMouseX = mouseX; lastMouseY = mouseY;
            cursorAnimationFrameId = requestAnimationFrame(animateCursor);
        }
        animateCursor();
    }

    // =========================================================================
    // 4. LÓGICA DO SLIDESHOW "CONTEMPLATIVE SERIES" (Isolada e com Scroll Destravado)
    // =========================================================================
    const wrapper = document.querySelector('.slideshow-wrapper') as HTMLElement;
    let ssIndex = 0;
    let isAnim = false;
    let ssMouseX = 0;
    const NEXT = 1, PREV = -1, SLIDE_DURATION = 1.5;

    const handleMouseEnterWrapper = () => { if (cursor) cursor.style.display = 'none'; };
    const handleMouseLeaveWrapper = () => { if (cursor) cursor.style.display = 'flex'; };

    if (wrapper && gsap && CustomEase) {
        const slides = wrapper.querySelectorAll(".slide");
        const slideImages = wrapper.querySelectorAll(".slide__img");
        const counterStrip = wrapper.querySelector(".counter-strip");
        const ssCursor = wrapper.querySelector(".cursor") as HTMLElement;
        const slideInfo = wrapper.querySelector(".slide-info");
        const controlsText = wrapper.querySelector(".controls-text");
        const slideCounter = wrapper.querySelector(".slide-counter");
        const counterSeparator = wrapper.querySelector(".counter-separator");
        
        wrapper.addEventListener('mouseenter', handleMouseEnterWrapper);
        wrapper.addEventListener('mouseleave', handleMouseLeaveWrapper);

        gsap.registerPlugin(CustomEase);
        CustomEase.create("slideInOut", "0.25, 1, 0.5, 1");
        CustomEase.create("textReveal", "0.77, 0, 0.175, 1");
        CustomEase.create("imageWarp", "0.22, 1, 0.36, 1");

        function formatNum(num: number) { return num < 10 ? `0${num}` : `${num}`; }

        function initCounter() {
            if (counterStrip) {
                counterStrip.innerHTML = "";
                for (let i = 0; i < slides.length; i++) {
                    const numberDiv = document.createElement("div");
                    numberDiv.className = "counter-number";
                    numberDiv.textContent = formatNum(i + 1);
                    counterStrip.appendChild(numberDiv);
                }
                gsap.set(counterStrip, { y: 0 });
            }
        }
        initCounter();

        const firstText = slides[0].querySelectorAll(".slide__text-line");
        gsap.to(firstText, { y: 0, opacity: 1, duration: 1.2, stagger: 0.1, delay: 0.5, ease: "textReveal" });

        function animateCount(idx: number, dir: number, tl: any) {
            const targetY = -idx * 1.2;
            tl.to(counterStrip, { y: `${targetY}em`, duration: SLIDE_DURATION, ease: "slideInOut" }, 0.2);
        }

        function nav(dir: number) {
            if (isAnim) return;
            const prev = ssIndex;
            ssIndex = dir === NEXT ? (ssIndex < slides.length - 1 ? ssIndex + 1 : 0) : (ssIndex > 0 ? ssIndex - 1 : slides.length - 1);
            performNav(prev, ssIndex, dir);
        }

        function performNav(prev: number, next: number, dir: number) {
            isAnim = true;
            const cSlide = slides[prev], cImg = slideImages[prev], cText = cSlide.querySelectorAll(".slide__text-line");
            const nSlide = slides[next], nImg = slideImages[next], nText = nSlide.querySelectorAll(".slide__text-line");

            gsap.set(nSlide, { visibility: "visible", y: dir * 100 + "%" });
            gsap.set(nImg, { y: -dir * 40 + "%", scale: 1.4, scaleY: 1.8, rotation: -dir * 8, transformOrigin: dir === NEXT ? "0% 0%" : "100% 100%" });
            gsap.set(nText, { y: "100%", opacity: 0 });

            const tl = gsap.timeline({ defaults: { duration: SLIDE_DURATION, ease: "slideInOut" }, onComplete: () => {
                gsap.set(cSlide, { visibility: "hidden" });
                cSlide.classList.remove("active");
                nSlide.classList.add("active");
                isAnim = false;
            }});

            const isLight = (next === 1 || next === 3);
            const col = isLight ? "#000" : "#fff";
            const bCol = isLight ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.3)";

            tl.to([slideInfo, controlsText, slideCounter, ssCursor], { color: col }, 0);
            tl.to(counterSeparator, { backgroundColor: col }, 0);
            tl.to(ssCursor, { borderColor: bCol }, 0);
            animateCount(next, dir, tl);
            
            tl.to(cText, { y: "-80%", opacity: 0, duration: 0.7, stagger: 0.05, ease: "power2.in" }, 0);
            tl.to(cSlide, { y: -dir * 100 + "%" }, 0.2);
            tl.to(cImg, { y: dir * 40 + "%", scale: 1.4, scaleY: 1.8, rotation: dir * 8, ease: "imageWarp", transformOrigin: dir === NEXT ? "0% 100%" : "100% 0%" }, 0.2);
            tl.to(nSlide, { y: "0%" }, 0.2);
            tl.to(nImg, { y: "0%", scale: 1, scaleY: 1, rotation: 0, ease: "imageWarp" }, 0.2);
            tl.to(nText, { y: 0, opacity: 1, duration: 1, stagger: 0.1, ease: "textReveal", delay: 0.6 }, 0.9);
        }

        wrapper.addEventListener("mousemove", (e) => {
            const rect = wrapper.getBoundingClientRect();
            gsap.to(ssCursor, { left: e.clientX - rect.left, top: e.clientY - rect.top, duration: 0.1 });
            ssMouseX = e.clientX - rect.left;
            ssCursor.classList.add("active");
            if (e.clientX < window.innerWidth / 2) { ssCursor.classList.remove("next"); ssCursor.classList.add("prev"); } 
            else { ssCursor.classList.remove("prev"); ssCursor.classList.add("next"); }
            clearTimeout((wrapper as any).curTimeout);
            (wrapper as any).curTimeout = setTimeout(() => { ssCursor.classList.remove("active"); }, 2000);
        });
        wrapper.addEventListener("mouseleave", () => ssCursor.classList.remove("active"));
        
        wrapper.addEventListener("click", () => { if (ssMouseX < window.innerWidth / 2) nav(PREV); else nav(NEXT); });
        
        wrapper.addEventListener("wheel", (e) => {
            const rect = wrapper.getBoundingClientRect();
            
            if (e.deltaY > 0) { // Scroll para baixo
                if (rect.top > 5) return; 
                if (ssIndex < slides.length - 1) {
                    e.preventDefault();
                    window.scrollTo(0, wrapper.offsetTop);
                    if (!isAnim) nav(NEXT);
                }
            } else { // Scroll para cima
                if (rect.top < -5) return; 
                if (ssIndex > 0) {
                    e.preventDefault();
                    window.scrollTo(0, wrapper.offsetTop);
                    if (!isAnim) nav(PREV);
                }
            }
        }, { passive: false });

        let tStartY = 0;
        wrapper.addEventListener("touchstart", (e) => { tStartY = e.changedTouches[0].screenY; }, { passive: false });

        wrapper.addEventListener("touchmove", (e) => {
            const rect = wrapper.getBoundingClientRect();
            const tCurY = e.changedTouches[0].screenY;
            const deltaY = tStartY - tCurY; 
            if (deltaY > 0) { if (rect.top <= 5 && ssIndex < slides.length - 1) e.preventDefault(); } 
            else if (deltaY < 0) { if (rect.top >= -5 && ssIndex > 0) e.preventDefault(); }
        }, { passive: false });

        wrapper.addEventListener("touchend", (e) => {
            const tEndY = e.changedTouches[0].screenY;
            const rect = wrapper.getBoundingClientRect();
            if (tStartY > tEndY + 5) {
                if (rect.top <= 5 && ssIndex < slides.length - 1 && !isAnim) { window.scrollTo(0, wrapper.offsetTop); nav(NEXT); }
            } else if (tStartY < tEndY - 5) {
                if (rect.top >= -5 && ssIndex > 0 && !isAnim) { window.scrollTo(0, wrapper.offsetTop); nav(PREV); }
            }
        });

        document.addEventListener("keydown", (e) => {
            const rect = wrapper.getBoundingClientRect();
            if (rect.top >= -window.innerHeight && rect.bottom <= window.innerHeight * 2) {
                if (e.key === "ArrowDown" || e.key === "ArrowRight") nav(NEXT);
                else if (e.key === "ArrowUp" || e.key === "ArrowLeft") nav(PREV);
            }
        });
    }

    return () => {
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('mousemove', handleMouseMove);
        cancelAnimationFrame(animationFrameId);
        if (cursorAnimationFrameId) cancelAnimationFrame(cursorAnimationFrameId);
        observer.disconnect();
    };
  }, []);

  return (
    <>
      <div id="custom-cursor" className="custom-cursor">
          <div className="cursor-bg"></div>
          <span className="cursor-text">Ver</span>
          <svg className="cursor-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 1L2 22L12 17L22 22L12 1Z" fill="white"/>
          </svg>
      </div>

      <div className="page-loader">
          <span className="page-loader-text font-sans">reload</span>
      </div>

      <header className="relative w-full h-screen flex flex-col justify-between overflow-hidden z-10 bg-[#F9F9F9]">
          <nav className="relative w-full h-20 md:h-24 z-30 fade-in text-sm md:text-base font-medium">
              <div className="absolute top-6 md:top-8 left-6 md:left-8">
                  <span>© Yan Design & Strategy</span>
              </div>
              <div className="absolute top-6 md:top-8 left-[35%] lg:left-[38%]">
                  <a href="#projects" className="hover:opacity-60 transition-opacity">Projects</a>
              </div>
              <div className="absolute top-6 md:top-8 right-[35%] lg:right-[38%]">
                  <a href="#about" className="hover:opacity-60 transition-opacity">About</a>
              </div>
              <div className="absolute top-6 md:top-8 right-6 md:right-8">
                  <a href="#contact" className="hover:opacity-60 transition-opacity">Contact</a>
              </div>
          </nav>

          <div id="marquee-container" className="marquee-wrapper absolute bottom-[10%] left-0 w-full overflow-hidden z-20 select-none mix-blend-difference cursor-default marquee-reveal text-white">
              <div className="animate-marquee transition-all duration-300">
                  <div className="flex items-center text-white">
                      <span className="text-huge pr-16 text-white">Yan Assunção Santos<span className="text-white">.</span></span>
                      <span className="text-huge pr-16 text-white">Yan Assunção Santos<span className="text-white">.</span></span>
                      <span className="text-huge pr-16 text-white">Yan Assunção Santos<span className="text-white">.</span></span>
                      <span className="text-huge pr-16 text-white">Yan Assunção Santos<span className="text-white">.</span></span>
                  </div>
                  <div className="flex items-center text-white">
                      <span className="text-huge pr-16 text-white">Yan Assunção Santos<span className="text-white">.</span></span>
                      <span className="text-huge pr-16 text-white">Yan Assunção Santos<span className="text-white">.</span></span>
                      <span className="text-huge pr-16 text-white">Yan Assunção Santos<span className="text-white">.</span></span>
                      <span className="text-huge pr-16 text-white">Yan Assunção Santos<span className="text-white">.</span></span>
                  </div>
              </div>
          </div>

          <div id="portrait-container" className="absolute inset-0 w-full h-full z-10 pointer-events-none flex justify-center items-end will-change-transform">
              <img src="https://i.im.ge/2026/03/15/eZnpAq.Untitled-design-1.jpeg" alt="Yan Portrait" className="h-full w-full object-cover object-bottom drop-shadow-2xl image-reveal" fetchPriority="high" loading="eager" />
          </div>

          <footer className="relative w-full flex justify-between items-end p-6 md:p-8 z-30 fade-in delay-2">
              <ul className="flex flex-col gap-3 text-sm font-medium text-brand-muted">
                  <li><a href="#" className="flex items-center gap-2 hover:text-brand-text transition-colors"><i className="ph ph-linkedin-logo text-lg"></i>Linkedin</a></li>
                  <li><a href="#" className="flex items-center gap-2 hover:text-brand-text transition-colors"><i className="ph ph-twitter-logo text-lg"></i>Twitter</a></li>
                  <li><a href="#" className="flex items-center gap-2 hover:text-brand-text transition-colors"><i className="ph ph-instagram-logo text-lg"></i>Instagram</a></li>
              </ul>
              <div className="text-right">
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight text-brand-muted leading-tight">// Designer & Developer<br/>Art Director</h2>
              </div>
          </footer>
      </header>

      <section id="manifesto-section" className="relative z-40 w-full min-h-[90vh] bg-brand-dark text-white flex flex-col justify-center px-6 md:px-16 py-32 shadow-[0_-20px_50px_rgba(0,0,0,0.5)] border-t border-white/10">
          <div className="max-w-7xl mx-auto w-full">
              <p className="text-animate-container text-sm md:text-base font-bold tracking-wider uppercase mb-12 text-brand-orange">
                  <span className="word-wrap"><span className="word">//</span></span><span className="word-wrap"><span className="word">Intro</span></span>
              </p>
              <h2 id="manifesto-headline" className="text-animate-container text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight leading-[1.1] max-w-5xl text-left mb-20 md:mb-24">
                  <span className="word-wrap"><span className="word">Sou</span></span><span className="word-wrap"><span className="word">um</span></span><span className="word-wrap"><span className="word text-brand-orange">designer</span></span><span className="word-wrap"><span className="word text-brand-orange">versátil</span></span><br className="hidden md:block" />
                  <span className="word-wrap"><span className="word text-brand-orange">que</span></span><span className="word-wrap"><span className="word text-brand-orange">transforma</span></span><span className="word-wrap"><span className="word text-brand-orange">ideias</span></span><span className="word-wrap"><span className="word text-brand-orange">em</span></span><span className="word-wrap"><span className="word text-brand-orange">produtos</span></span><span className="word-wrap"><span className="word text-brand-orange">reais.</span></span><br className="hidden md:block" />
                  <span className="word-wrap"><span className="word">Interfaces</span></span><span className="word-wrap"><span className="word">claras</span></span><span className="word-wrap"><span className="word">e</span></span><span className="word-wrap"><span className="word">execução</span></span><span className="word-wrap"><span className="word">rápida.</span></span>
              </h2>
              <div className="flex flex-col items-end ml-auto max-w-md text-right">
                  <p className="text-base md:text-lg text-brand-muted mb-10 leading-relaxed reveal-up">Trago a sua visão para a realidade de forma eficiente. Branding, apps ou sites — entrego soluções fluidas do início ao fim.</p>
                  <a href="#projects-section" className="inline-flex items-center justify-center px-8 py-4 text-sm md:text-base font-medium text-white border border-white/20 rounded-full hover:bg-white hover:text-brand-dark transition-all duration-300 reveal-up delay-1">Ver meu Trabalho</a>
              </div>
          </div>
      </section>

      <section id="services-section" className="relative z-40 w-full bg-brand-dark text-white pb-32 pt-16 border-t border-white/10">
          <div className="max-w-7xl mx-auto w-full px-6 md:px-16">
              <p className="text-sm md:text-base font-bold tracking-wider uppercase mb-16 text-brand-orange reveal-up">// Serviços</p>
              <div className="flex flex-col">
                  <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-start reveal-up py-16 md:py-24 border-b border-white/10 relative">
                      <div className="md:w-1/3 md:sticky top-32"><span className="text-[8rem] md:text-[12rem] lg:text-[16rem] leading-[0.8] font-bold text-outline select-none">01</span></div>
                      <div className="w-full md:w-2/3 flex flex-col pt-4">
                          <h3 className="text-3xl md:text-5xl font-bold mb-4 tracking-tight">Design de Interfaces</h3>
                          <p className="text-brand-muted text-base md:text-lg mb-10 max-w-lg leading-relaxed">Sistemas de design lógicos e escaláveis, desenvolvidos com precisão cirúrgica para web e aplicativos.</p>
                          <div className="flex flex-col border-t border-white/10">
                              <a href="#" className="group flex justify-between items-center py-6 border-b border-white/10 hover:bg-white hover:text-brand-dark transition-colors duration-300 px-4 md:px-8 -mx-4 md:-mx-8"><span className="text-lg md:text-xl font-medium">Landing Pages</span><span className="text-sm font-mono opacity-50 group-hover:opacity-100">01</span></a>
                              <a href="#" className="group flex justify-between items-center py-6 border-b border-white/10 hover:bg-white hover:text-brand-dark transition-colors duration-300 px-4 md:px-8 -mx-4 md:-mx-8"><span className="text-lg md:text-xl font-medium">Sites Corporativos</span><span className="text-sm font-mono opacity-50 group-hover:opacity-100">02</span></a>
                              <a href="#" className="group flex justify-between items-center py-6 border-b border-white/10 hover:bg-white hover:text-brand-dark transition-colors duration-300 px-4 md:px-8 -mx-4 md:-mx-8"><span className="text-lg md:text-xl font-medium">Blogs</span><span className="text-sm font-mono opacity-50 group-hover:opacity-100">03</span></a>
                              <a href="#" className="group flex justify-between items-center py-6 border-b border-white/10 hover:bg-white hover:text-brand-dark transition-colors duration-300 px-4 md:px-8 -mx-4 md:-mx-8"><span className="text-lg md:text-xl font-medium">E-commerce</span><span className="text-sm font-mono opacity-50 group-hover:opacity-100">04</span></a>
                              <a href="#" className="group flex justify-between items-center py-6 border-b border-white/10 hover:bg-white hover:text-brand-dark transition-colors duration-300 px-4 md:px-8 -mx-4 md:-mx-8"><span className="text-lg md:text-xl font-medium">Sistemas Complexos</span><span className="text-sm font-mono opacity-50 group-hover:opacity-100">05</span></a>
                          </div>
                      </div>
                  </div>
                  <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-start reveal-up py-16 md:py-24 border-b border-white/10 relative">
                      <div className="md:w-1/3 md:sticky top-32"><span className="text-[8rem] md:text-[12rem] lg:text-[16rem] leading-[0.8] font-bold text-outline select-none">02</span></div>
                      <div className="w-full md:w-2/3 flex flex-col pt-4">
                          <h3 className="text-3xl md:text-5xl font-bold mb-4 tracking-tight">Identidade Visual</h3>
                          <p className="text-brand-muted text-base md:text-lg mb-10 max-w-lg leading-relaxed">Construção de marcas fortes e memoráveis através de logos, ícones, tipografia e diretrizes visuais completas.</p>
                          <div className="flex flex-col border-t border-white/10">
                              <a href="#" className="group flex justify-between items-center py-6 border-b border-white/10 hover:bg-white hover:text-brand-dark transition-colors duration-300 px-4 md:px-8 -mx-4 md:-mx-8"><span className="text-lg md:text-xl font-medium">Design de Logotipo</span><span className="text-sm font-mono opacity-50 group-hover:opacity-100">01</span></a>
                              <a href="#" className="group flex justify-between items-center py-6 border-b border-white/10 hover:bg-white hover:text-brand-dark transition-colors duration-300 px-4 md:px-8 -mx-4 md:-mx-8"><span className="text-lg md:text-xl font-medium">Criação de Ícones</span><span className="text-sm font-mono opacity-50 group-hover:opacity-100">02</span></a>
                              <a href="#" className="group flex justify-between items-center py-6 border-b border-white/10 hover:bg-white hover:text-brand-dark transition-colors duration-300 px-4 md:px-8 -mx-4 md:-mx-8"><span className="text-lg md:text-xl font-medium">Brandbook</span><span className="text-sm font-mono opacity-50 group-hover:opacity-100">03</span></a>
                          </div>
                      </div>
                  </div>
                  <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-start reveal-up py-16 md:py-24 relative">
                      <div className="md:w-1/3 md:sticky top-32"><span className="text-[8rem] md:text-[12rem] lg:text-[16rem] leading-[0.8] font-bold text-outline select-none">03</span></div>
                      <div className="w-full md:w-2/3 flex flex-col pt-4">
                          <h3 className="text-3xl md:text-5xl font-bold mb-4 tracking-tight">Design de Aplicativos</h3>
                          <p className="text-brand-muted text-base md:text-lg mb-10 max-w-lg leading-relaxed">Design centrado no usuário que maximiza a usabilidade, elimina atritos e incentiva a retenção.</p>
                          <div className="flex flex-col border-t border-white/10">
                              <a href="#" className="group flex justify-between items-center py-6 border-b border-white/10 hover:bg-white hover:text-brand-dark transition-colors duration-300 px-4 md:px-8 -mx-4 md:-mx-8"><span className="text-lg md:text-xl font-medium">Aplicativos Mobile</span><span className="text-sm font-mono opacity-50 group-hover:opacity-100">01</span></a>
                              <a href="#" className="group flex justify-between items-center py-6 border-b border-white/10 hover:bg-white hover:text-brand-dark transition-colors duration-300 px-4 md:px-8 -mx-4 md:-mx-8"><span className="text-lg md:text-xl font-medium">Aplicativos Desktop</span><span className="text-sm font-mono opacity-50 group-hover:opacity-100">02</span></a>
                              <a href="#" className="group flex justify-between items-center py-6 border-b border-white/10 hover:bg-white hover:text-brand-dark transition-colors duration-300 px-4 md:px-8 -mx-4 md:-mx-8"><span className="text-lg md:text-xl font-medium">Interfaces SaaS</span><span className="text-sm font-mono opacity-50 group-hover:opacity-100">03</span></a>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </section>

      <section className="slideshow-wrapper" id="projects-section">
          <div className="slideshow">
              <div className="slide active">
                  <div className="slide__img" style={{ backgroundImage: 'url(https://i.im.ge/2026/03/15/eZYFO9.Add-a-heading.jpeg)' }}></div>
                  <div className="slide__text">
                      <span className="slide__text-line">ORBITA MUSEO</span>
                      <span className="slide__text-line">TECNOLÓGICO</span>
                  </div>
              </div>

              <div className="slide">
                  <div className="slide__img slide__img--contain" style={{ backgroundImage: 'url(https://i.im.ge/2026/03/15/eZYkX8.Orbita-Apresentacao-1.jpeg)', backgroundColor: '#fff' }}></div>
                  <div className="slide__text">
                      <span className="slide__text-line" style={{ color: '#000' }}>ORBITA PAINEL</span>
                      <span className="slide__text-line" style={{ color: '#000' }}>SEMANTICO</span>
                  </div>
              </div>

              <div className="slide">
                  <div className="slide__img slide__img--no-overlay" style={{ backgroundImage: 'url(https://i.im.ge/2026/03/15/eZbS6L.Untitled-design-10.png)', filter: 'saturate(15%)' }}></div>
                  <div className="slide__text">
                      <span className="slide__text-line">SATÉLITE TEC.</span>
                      <span className="slide__text-line">ORBITA</span>
                  </div>
              </div>

              <div className="slide">
                  <div className="slide__img slide__img--no-overlay" style={{ backgroundImage: 'url(https://i.im.ge/2026/03/15/eZbtDY.image-10.png)', backgroundColor: '#fff' }}></div>
                  <div className="slide__text">
                      <span className="slide__text-line" style={{ color: '#000' }}>LABORATÓRIO TEC.</span>
                      <span className="slide__text-line" style={{ color: '#000' }}>ORBITA</span>
                  </div>
              </div>

              <div className="slide">
                  <div className="slide__img" style={{ backgroundImage: 'url(https://i.im.ge/2026/03/15/eZcQd6.Orbita-Apresentacao-2.jpeg)' }}></div>
                  <div className="slide__text">
                      <span className="slide__text-line">LOCAL CENTRO</span>
                      <span className="slide__text-line">ORBITA</span>
                  </div>
              </div>
          </div>

          <div className="controls">
              <div className="controls-text">scroll / drag</div>
          </div>

          <div className="slide-counter">
              <div className="counter-container">
                  <div className="counter-strip">
                      <div className="counter-number">01</div>
                  </div>
              </div>
              <div className="counter-separator"></div>
              <div className="counter-total">05</div>
          </div>

          <div className="slide-info">
              <div className="slide-info-title">Contemplative Series</div>
              <div className="slide-info-desc">Navigate through a visual journey exploring the boundaries between form and emptiness.</div>
          </div>

          <div className="cursor">
              <div className="cursor-arrow prev">←</div>
              <div className="cursor-arrow next">→</div>
          </div>
      </section>
    </>
  );
}
