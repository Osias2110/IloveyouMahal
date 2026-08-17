const MOMENTS = [
  { src: "img1.jpg", caption: "The day it all began", date: "07.17.2026" },
  { src: "img2.jpg", caption: "Still can't stop smiling here", date: "" },
  { src: "img3.jpg", caption: "We're so cute here", date: "" },
  { src: "img4.jpg", caption: "Best part of my day", date: "" },
  { src: "img5.jpg", caption: "Us being us", date: "" },
  { src: "img6.jpg", caption: "Can't live without you", date: "" },
  { src: "img7.jpg", caption: "I love you so much", date: "" },
  { src: "img8.jpg", caption: "To many more of these", date: "" },
];

const START_DATE = new Date("2026-07-18T23:27:00");
let backgroundAudio = null;
let backgroundPlaylist = ["crazier.mp3", "mahal_ko.mp3"]; // first and second tracks (place files in project root)
let backgroundIndex = 0;
let wasMusicPlaying = false;

document.addEventListener("DOMContentLoaded", () => {
  initProgressBar();
  initEnvelope();
  initMoments();
  initCounter();
  initPockets();
  initVideoOverlay();
  initLightbox();
  initGalleryModal();
  initGalleries();
});

/* ---------------- progress bar ---------------- */
function initProgressBar() {
  const bar = document.getElementById("progress-bar");
  const update = () => {
    const h = document.documentElement;
    const scrolled = h.scrollTop || document.body.scrollTop;
    const max = (h.scrollHeight || document.body.scrollHeight) - h.clientHeight;
    const pct = max > 0 ? (scrolled / max) * 100 : 0;
    bar.style.width = pct + "%";
  };
  document.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

/* ---------------- envelope + letter intro ---------------- */
function initEnvelope() {
  const overlay = document.getElementById("introOverlay");
  const envelopeStage = document.getElementById("envelopeStage");
  const envelopeButton = document.getElementById("envelopeButton");
  const letterStage = document.getElementById("letterStage");
  const letterScroll = document.getElementById("letterScroll");
  const continueBtn = document.getElementById("continueBtn");
  const scrollCue = document.getElementById("scrollCue");
  const mainSite = document.getElementById("mainSite");
  const reopenHeart = document.getElementById("reopenHeart");
  // initialize background audio playlist (two songs loop)
  if (!backgroundAudio) {
    backgroundAudio = new Audio();
    backgroundAudio.preload = "auto";
    // when a track ends, advance to the next and play
    backgroundAudio.addEventListener('ended', () => {
      backgroundIndex = (backgroundIndex + 1) % backgroundPlaylist.length;
      backgroundAudio.src = backgroundPlaylist[backgroundIndex];
      backgroundAudio.play().catch(() => {});
    });
  }

  const stopMusic = () => {
    if (!backgroundAudio) return;
    backgroundAudio.pause();
    try { backgroundAudio.currentTime = 0; } catch (e) {}
    wasMusicPlaying = false;
  };

  const startMusic = () => {
    if (!backgroundAudio) return;
    // ensure source is set to the current index
    backgroundAudio.src = backgroundPlaylist[backgroundIndex];
    backgroundAudio.play().catch(() => {});
    wasMusicPlaying = true;
  };

  const setActiveStage = (stage) => {
    const isEnvelope = stage === "envelope";
    envelopeStage.classList.toggle("is-active", isEnvelope);
    envelopeStage.setAttribute("aria-hidden", String(!isEnvelope));
    letterStage.classList.toggle("is-active", !isEnvelope);
    letterStage.setAttribute("aria-hidden", String(isEnvelope));
  };

  const openLetter = () => {
    setActiveStage("letter");
    letterStage.focus?.();
    letterScroll.scrollTop = 0;
    continueBtn.disabled = true;
    scrollCue.textContent = "keep scrolling, mahal ↓";
    scrollCue.classList.remove("is-unlocked");
    startMusic();
  };

  envelopeButton.addEventListener("click", openLetter);
  reopenHeart.addEventListener("click", () => {
    overlay.style.display = "flex";
    overlay.classList.remove("is-closing");
    overlay.style.opacity = "1";
    overlay.style.visibility = "visible";
    setActiveStage("envelope");
    stopMusic();
    document.body.style.overflow = "hidden";
    mainSite.setAttribute("aria-hidden", "true");
    mainSite.classList.remove("is-visible");
    continueBtn.disabled = true;
    scrollCue.textContent = "keep scrolling, mahal ↓";
    scrollCue.classList.remove("is-unlocked");
  });

  setActiveStage("envelope");

  const checkScrollUnlock = () => {
    const { scrollTop, scrollHeight, clientHeight } = letterScroll;
    const nearBottom = scrollTop + clientHeight >= scrollHeight - 24;
    if (nearBottom) {
      continueBtn.disabled = false;
      scrollCue.textContent = "you may continue ↓";
      scrollCue.classList.add("is-unlocked");
    }
  };
  letterScroll.addEventListener("scroll", checkScrollUnlock, { passive: true });
  // In case the letter fits without scrolling on a tall screen:
  window.addEventListener("load", () => {
    if (letterScroll.scrollHeight <= letterScroll.clientHeight + 4) checkScrollUnlock();
  });

  continueBtn.addEventListener("click", () => {
    if (continueBtn.disabled) return;
    overlay.classList.add("is-closing");
    document.body.style.overflow = "";
    mainSite.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => mainSite.classList.add("is-visible"));
    setTimeout(() => { overlay.style.display = "none"; }, 950);
  });

  // Lock background scroll while intro is showing.
  document.body.style.overflow = "hidden";
}

/* ---------------- photo timeline ---------------- */
function initMoments() {
  const list = document.getElementById("momentsList");
  const threadPath = document.getElementById("threadPath");

  MOMENTS.forEach((m, i) => {
    const wrap = document.createElement("div");
    wrap.className = "moment";

    const card = document.createElement("div");
    card.className = "moment-card";
    card.setAttribute("data-index", i);

    const img = document.createElement("img");
    img.className = "moment-photo";
    img.loading = "lazy";
    img.alt = m.caption;
    img.src = m.src;
    img.addEventListener("error", () => {
      img.replaceWith(buildPlaceholder(i));
    });

    const captionRow = document.createElement("div");
    captionRow.className = "moment-caption";
    const captionText = document.createElement("span");
    captionText.className = "moment-caption__text";
    captionText.textContent = m.caption;
    captionRow.appendChild(captionText);
    if (m.date) {
      const dateEl = document.createElement("span");
      dateEl.className = "moment-caption__date";
      dateEl.textContent = m.date;
      captionRow.appendChild(dateEl);
    }

    card.appendChild(img);
    card.appendChild(captionRow);
    card.addEventListener("click", () => openLightbox(i));

    wrap.appendChild(card);
    list.appendChild(wrap);
  });

  // Reveal on scroll.
  const cards = list.querySelectorAll(".moment-card");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25, rootMargin: "0px 0px -8% 0px" }
  );
  cards.forEach((c) => io.observe(c));

  // Draw the connecting thread as the timeline section scrolls into view.
  const timelineSection = document.getElementById("timeline");
  const drawThread = () => {
    const rect = timelineSection.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = rect.height + vh;
    const seen = Math.min(Math.max(vh - rect.top, 0), total);
    const pct = Math.min(seen / total, 1);
    const len = 1000;
    threadPath.style.strokeDashoffset = String(len * (1 - pct));
  };
  document.addEventListener("scroll", drawThread, { passive: true });
  window.addEventListener("resize", drawThread);
  drawThread();
}

function buildPlaceholder(index) {
  const div = document.createElement("div");
  div.className = "moment-photo";
  div.style.display = "flex";
  div.style.flexDirection = "column";
  div.style.alignItems = "center";
  div.style.justifyContent = "center";
  div.style.gap = "0.6rem";
  div.style.color = "#b5726a";
  div.style.fontFamily = "'Jost', sans-serif";
  div.style.fontSize = "0.72rem";
  div.style.letterSpacing = "0.08em";
  div.style.textTransform = "uppercase";
  div.style.textAlign = "center";
  div.style.padding = "1rem";
  div.innerHTML =
    '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#cf9a92" stroke-width="1.6"><path d="M12 21s-7.5-4.6-10-9.2C.4 8 2 4 6 4c2.1 0 3.6 1.2 6 3.6C14.4 5.2 15.9 4 18 4c4 0 5.6 4 4 7.8-2.5 4.6-10 9.2-10 9.2z"/></svg>' +
    `<span>Photo ${index + 1}<br>add photo${index + 1}.jpg</span>`;
  return div;
}

/* ---------------- live counter ---------------- */
function initCounter() {
  const numDays = document.getElementById("numDays");
  const numHours = document.getElementById("numHours");
  const numMinutes = document.getElementById("numMinutes");
  const numSeconds = document.getElementById("numSeconds");
  const caption = document.getElementById("counterCaption");

  const pad = (n) => String(n).padStart(2, "0");

  const tick = () => {
    const now = new Date();
    let diff = now - START_DATE;
    const isFuture = diff < 0;
    if (isFuture) diff = -diff;

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    numDays.textContent = days;
    numHours.textContent = pad(hours);
    numMinutes.textContent = pad(minutes);
    numSeconds.textContent = pad(seconds);

    caption.textContent = isFuture
      ? "until it officially begins."
      : "of loving you, and counting.";
  };

  tick();
  setInterval(tick, 1000);
}

/* ---------------- love pockets ---------------- */
let pocketAnimationFrame = null;

function initPockets() {
  const overlay = document.getElementById("pocketOverlay");
  const content = document.getElementById("pocketContent");
  const backButton = document.getElementById("pocketBack");

  document.querySelectorAll(".pocket-card").forEach((button) => {
    button.addEventListener("click", () => openPocketGame(button.dataset.pocket));
  });

  backButton.addEventListener("click", closePocketOverlay);

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closePocketOverlay();
  });

  document.addEventListener("keydown", (event) => {
    if (overlay.hidden) return;
    if (event.key === "Escape") closePocketOverlay();
  });

  function openPocketGame(type) {
    const overlay = document.getElementById("pocketOverlay");
    const content = document.getElementById("pocketContent");

    if (pocketAnimationFrame) {
      cancelAnimationFrame(pocketAnimationFrame);
      pocketAnimationFrame = null;
    }

    overlay.hidden = false;
    content.innerHTML = "";
    requestAnimationFrame(() => overlay.classList.add("is-open"));
    document.body.style.overflow = "hidden";

    if (type === "maze") {
      initMazeGame(content);
    } else if (type === "catch") {
      initCatchGame(content);
    } else if (type === "math") {
      initMathGame(content);
    }
  }

  function closePocketOverlay() {
    const overlay = document.getElementById("pocketOverlay");
    const content = document.getElementById("pocketContent");

    if (pocketAnimationFrame) {
      cancelAnimationFrame(pocketAnimationFrame);
      pocketAnimationFrame = null;
    }

    overlay.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(() => {
      overlay.hidden = true;
      content.innerHTML = "";
    }, 280);
  }

  function renderMessage(title, message) {
    content.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.className = "pocket-message";

    const heading = document.createElement("h3");
    heading.textContent = title;
    wrapper.appendChild(heading);

    const paragraphContainer = document.createElement("div");
    const paragraphs = message.split(/\n\s*\n/).filter((part) => part.trim());

    paragraphs.forEach((paragraph) => {
      const p = document.createElement("p");
      p.textContent = paragraph.trim();
      paragraphContainer.appendChild(p);
    });

    wrapper.appendChild(paragraphContainer);

    const button = document.createElement("button");
    button.className = "pocket-replay";
    button.type = "button";
    button.textContent = "Open another pocket";
    button.addEventListener("click", closePocketOverlay);
    wrapper.appendChild(button);

    content.appendChild(wrapper);
  }

  function initMazeGame(container) {
    container.innerHTML = `
      <div class="pocket-game">
        <h3 class="pocket-game__title">Maze Pocket</h3>
        <p class="pocket-game__desc">Use the arrows to guide the heart to the finish line.</p>
        <div class="maze-board" id="mazeBoard"></div>
        <div class="maze-controls">
          <button class="maze-btn" data-dir="up" type="button">↑</button>
          <button class="maze-btn" data-dir="left" type="button">←</button>
          <button class="maze-btn" data-dir="down" type="button">↓</button>
          <button class="maze-btn" data-dir="right" type="button">→</button>
        </div>
        <p class="pocket-status" id="mazeStatus">Find your way to the heart at the end.</p>
      </div>
    `;

    const board = document.getElementById("mazeBoard");
    const status = document.getElementById("mazeStatus");
    const size = 5;
    const walls = new Set(["1,0", "1,1", "1,2", "2,2", "3,2", "3,3"]);
    const player = { x: 0, y: 0 };
    const finish = { x: 4, y: 4 };

    const renderMaze = () => {
      board.innerHTML = "";
      for (let y = 0; y < size; y += 1) {
        for (let x = 0; x < size; x += 1) {
          const cell = document.createElement("div");
          cell.className = "maze-cell";
          if (walls.has(`${x},${y}`)) cell.classList.add("is-wall");
          if (player.x === x && player.y === y) {
            cell.classList.add("is-player");
            cell.innerHTML = `
              <div class="maze-boy">
                <span class="maze-boy__hair"></span>
                <span class="maze-boy__head"></span>
                <span class="maze-boy__body"></span>
                <span class="maze-boy__legs"></span>
              </div>
            `;
          }
          if (finish.x === x && finish.y === y) cell.classList.add("is-finish");
          board.appendChild(cell);
        }
      }
    };

    const movePlayer = (dx, dy) => {
      const nextX = player.x + dx;
      const nextY = player.y + dy;
      const blocked = nextX < 0 || nextY < 0 || nextX >= size || nextY >= size || walls.has(`${nextX},${nextY}`);
      if (blocked) {
        status.textContent = "That path is blocked. Try another way.";
        return;
      }

      player.x = nextX;
      player.y = nextY;
      renderMaze();

      if (player.x === finish.x && player.y === finish.y) {
        renderMessage("You made it through", `Do you still remember the time na kinausap mo ako sa messenger? Sasabihin ko sayo — wala akong balak makipag-usap sayo that time e HAHAHAHAHAH may crush kasi akong iba nun, alam mo naman yon. Pero sa dami ng nakikipag-chat sa'kin that time, ikaw yung biglang kinausap ko, hindi dahil interesado ako, kundi siguro sumagi sa isip ko na gusto ko lang ng kausap na stranger para ma-open up ako tungkol sa crush kong hindi ako binalikan ng feelings WAHHAHAHAHA sabi mo pa nakita mo ko sa gate, na-cute-an ka kuno, sa true baaaa? di akes naniwala, akala ko dumadamoves ka lang eh. Pero natuwa ako sayo kasi kahit alam mong ibang tao ang iniisip ko non, hindi ka umalis, kinakamusta mo parin ako, makulit lahi mo eh.

Days passed, 'di na tayo nagchat ulit non eh, siguro naumay ka na or narindi kaka-open about sa crush ko dati? HAHAHAH eme. Pero dumating yung araw din na bigla mo akong kinamusta ulit. And good thing, humupa na rin feelings ko sa crush ko non (crush lang naman din kita, di malalim). Then doon na tayo naging mas okay sa pag-uusap, hanggang sa nag-video call tayo, nakita ko pa OA sa kilig ang betlogs nyan HAHAHAHSHAH nakakita ng artista beh? Ako lang tohhh emeee HAHAHAHHSHASHA then ayun nag start tayo sa biruan, sinungitan naman kita, pero mas lalo ka lang lumalapit — parang gusto mo talaga ng maldita e no? HAHAHAHAH Tapos nung June 4, ayan na nag goodbye muna akes may hiwalayan muna tayo, pero kahit non, alam kong nandiyan ka pa rin, we end in good terms that time, feel ko presensya mo parin non e, lam mo kung bakit? Nag t-thirst trap ka kasi sa TikTok HAHSHWHSHAHAHAHAHA but I appreciate you so much na, ikaw pa rin palaging unang nag-uusisa sa'kin, nag-chat ikaw sa TikTok ulit, which is never ko in-expect talaga, and also sa notes ko sa IG. Nalilito ako non, hindi ko alam kung nilalaro mo lang ako o may nararamdaman ka pa rin — pero ngayon, alam ko na hehe

Tapos dumating yung Friday, nagkasundo tayo magkita tayo sa school. Nahihiya ka, halatang-halata, naalala ko nanaman yung nag U-turn ka ampotek HAHAHAHAHA nakita ka tuloy ng kaklase mo HHSSHAHAHAHA ayun nakita kita sa bench, pinuntahan kita kasi kabado ka e HAHAHAHA makikipag fist bump ka pa non, binaba ko kamay mo sabi ko “uy anuyan?” gurl kasi di naman tayo pang tropa e HAHAHAHAHAH jojowain kita ayyyy nadulas eme, kidding aside, ayun nga doon din, sa Cabs, habang magdamag tayong nag-usap tungkol sa kung ano-ano, doon ko naramdaman kung gaano ako ka-content sa simpleng pag-uusap lang natin — dahil yun talaga ang love language ko, ang random na kwentuhan and tawanan, I don’t want to forget all of that kaya ko kine-kwento. Lalo na nung sa daan pauwi, nakatapak lang sa lilim ayun, may manunuka na, may ngusong lumalapit HAHAHAHAHAHAHA nagkiss tayo — walo sa labi, apat sa pisngi, lakas ng amats natin e, from hiyaan muna nung tanghali, may baon na kiss pag-uwi.

Kinabukasan, pumunta ako sa inyo non, dapat maaga yon kaya lang nasiraan ang vavae ng gulong potek HAHAHAHAHAHAH bibigat kasi ng pwet namin eh, tapos ayun kinabahan pa ako ng slight nung pumunta ako sainyo HAHAHAHAHHA basta alam mo na yun HAHSHAHAHAHAHAH Fast forward habang hinahatid mo ko sa kanto ng village niyo, naka ebike tayo, huminto muna tayo then tinanong ko kung "ano na tayo?" na offend kapa nung sinabi ko "fubu?" HAHAHAHAHA nagj-joke lang naman ako non eh paano ba naman nag takutan agad HAHSHAHAHAHAAH Sabi mo gusto mong ituloy, seryosohin. So ayun doon na — July 18, 2026, alas-11:27 ng gabi, official na tayo HAHAHAHAHAHAHA Dalawang araw lang mula nang magkita parang kala mo tumaya lang sa weteng, syete desi-otso HAHAHAHAHA amppp. Pero totoo ang nararamdaman natin hehe, totoo naffeel ko. Gusto ko lang i-kento ulit ito para hindi natin makalimutan ang kahit anong detalye paano naging tayo — simple lang ang simula natin, pero mahal na mahal ko meron satin ngayon, mahal na mahal kita.`);
      } else {
        status.textContent = "You’re getting closer. Keep going.";
      }
    };

    renderMaze();

    document.querySelectorAll(".maze-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const dir = button.dataset.dir;
        if (dir === "up") movePlayer(0, -1);
        if (dir === "down") movePlayer(0, 1);
        if (dir === "left") movePlayer(-1, 0);
        if (dir === "right") movePlayer(1, 0);
      });
    });
  }

  function initCatchGame(container) {
    container.innerHTML = `
      <div class="pocket-game">
        <h3 class="pocket-game__title">Catch Pocket</h3>
        <p class="pocket-game__desc">Swipe or drag left and right to move the basket and catch fifteen hearts.</p>
        <div class="heart-game" id="heartGame">
          <div class="basket" id="basket">🧺</div>
        </div>
        <p class="pocket-status" id="heartStatus">0 / 15 hearts caught</p>
      </div>
    `;

    const game = document.getElementById("heartGame");
    const basket = document.getElementById("basket");
    const status = document.getElementById("heartStatus");
    const state = { hearts: [], caught: 0, over: false };

    const moveBasket = (x) => {
      const rect = game.getBoundingClientRect();
      const clamped = Math.min(Math.max(x, 44), rect.width - 44);
      basket.style.left = `${clamped}px`;
    };

    game.addEventListener("pointermove", (event) => {
      if (state.over) return;
      moveBasket(event.clientX - game.getBoundingClientRect().left);
    });

    game.addEventListener("pointerdown", (event) => {
      if (state.over) return;
      moveBasket(event.clientX - game.getBoundingClientRect().left);
    });

    const spawnHeart = () => {
      const heart = document.createElement("div");
      heart.className = "falling-heart";
      heart.textContent = "♥";
      heart.style.left = `${Math.random() * 80 + 10}%`;
      heart.style.top = "-40px";
      game.appendChild(heart);
      state.hearts.push({ element: heart, y: 0 });
    };

    const tick = () => {
      if (state.over) return;

      if (state.hearts.length < 3) spawnHeart();

      state.hearts.forEach((heart, index) => {
        heart.y += 2.2;
        heart.element.style.top = `${heart.y}px`;

        const basketRect = basket.getBoundingClientRect();
        const heartRect = heart.element.getBoundingClientRect();
        const caught = heartRect.bottom >= basketRect.top && heartRect.left < basketRect.right && heartRect.right > basketRect.left;

        if (caught) {
          heart.element.remove();
          state.hearts.splice(index, 1);
          state.caught += 1;
          status.textContent = `${state.caught} / 10 hearts caught`;
          if (state.caught >= 15) {
            state.over = true;
            renderMessage("You caught every heart", `I'm genuinely happy with what we have. Wala akong hinahanap na iba, and I don't plan to. Naniniwala ako, ang matibay na relationship ay hindi dahil perfect ang dalawang tao, kundi dahil willing silang umintindi sa isa't isa kahit mahirap minsan. Magkakaroon tayo ng misunderstanding, magkakaroon tayo ng bad days, normal lang 'yon. But real love means choosing to fix things instead of walking away when it gets messy. Kaya ito ang pinapangako ko sa'yo: aalagaan kita, makikinig ako talaga kapag nagsasalita ka, and patuloy kong susubukang intindihin ka kahit hindi ko agad ma-gets minsan. Gusto ko tayong mag-date pa rin, mag-usap ng totoo, and kilalanin ka pa nang mas malalim habang tumatagal tayo — kasi hindi lang siya feeling, it's a choice na ginagawa natin araw-araw.

Kung tatanungin mo ako kung ano ba talaga ang love, hindi ko masasabing 'yun 'yung mga kilig sa umpisa lang, o 'yung mga sweet text na pinapadala natin. I think love is choosing someone even when you know they're not perfect, at pagpapaalala sa sarili mo araw-araw kung bakit siya worth it. It's patience kapag pagod ka na. It's honesty kahit mahirap sabihin ang totoo. It's effort kahit walang special occasion. Hindi 'to laging kilig — minsan it's just showing up, kahit mundane na 'yung araw, kasi gusto mong nandiyan ka pa rin.

More than anything, gusto kong maramdaman mong safe ka sa akin. Gusto kong maging 'yung taong tatakbuhan mo kapag mabigat na ang pakiramdam, kapag hindi ka okay, kapag sobra na — and gusto kong malaman mong nandito lang ako hanggang sa maramdaman mo ulit na okay ka na. I love you on your good days and on your hardest ones, at wala akong balak baguhin 'yon. Hindi ko kailangang parang love story ng iba ang atin para malaman kong special siya — feeling ko real at rare 'to, and worth protecting. Naging part ka na ng buhay ko, hindi lang basta taong mahal ko. I'm not going anywhere. Kung saan ka man, doon ako gustong mapunta.

I'm here for the hard days and the easy ones, sa hirap at ginhawa. Aayusin natin 'to together, and I truly believe magiging successful tayo — ikaw sa mga pangarap mo, ako sa akin, and tayo bilang isang team. Ang dami pang darating, and hangga't patuloy nating pipiliin ang isa't isa, alam kong magiging okay tayo. I love you now, and I will love you always.`);
          }
        } else if (heart.y > 300) {
          heart.element.remove();
          state.hearts.splice(index, 1);
        }
      });

      pocketAnimationFrame = requestAnimationFrame(tick);
    };

    pocketAnimationFrame = requestAnimationFrame(tick);
  }

  function initMathGame(container) {
    const rounds = [
      { prompt: "8 + 2 = ?", answer: 10 },
      { prompt: "12 - 3 = ?", answer: 9 },
      { prompt: "7 × 2 = ?", answer: 14 },
      { prompt: "9 ÷ 3 = ?", answer: 3 },
      { prompt: "3 + 4 = ?", answer: 7 }
    ];

    let roundIndex = 0;

    container.innerHTML = `
      <div class="pocket-game">
        <h3 class="pocket-game__title">Math Pocket</h3>
        <p class="pocket-game__desc">Solve five simple math rounds with one operation each.</p>
        <div class="math-card">
          <p class="math-prompt" id="mathPrompt"></p>
          <input class="math-input" id="mathInput" type="number" inputmode="numeric" placeholder="Type your answer" />
          <button class="math-submit" id="mathSubmit" type="button">Check</button>
          <p class="pocket-status" id="mathStatus">Round 1 of 5</p>
        </div>
      </div>
    `;

    const prompt = document.getElementById("mathPrompt");
    const input = document.getElementById("mathInput");
    const status = document.getElementById("mathStatus");
    const button = document.getElementById("mathSubmit");

    const renderRound = () => {
      const round = rounds[roundIndex];
      prompt.textContent = round.prompt;
      input.value = "";
      input.focus();
      status.textContent = `Round ${roundIndex + 1} of ${rounds.length}`;
    };

    const submit = () => {
      const round = rounds[roundIndex];
      const answer = Number(input.value);

      if (Number.isNaN(answer)) {
        status.textContent = "Please enter a number.";
        return;
      }

      if (answer === round.answer) {
        roundIndex += 1;
        if (roundIndex >= rounds.length) {
          renderMessage("For my this message", "What I love about you is pretty simple: your smile always makes my day better. You're hardworking, and I really respect how much effort you put into the things that matter to you. You're mature too — you handle things the right way, and that makes me feel safe with you. You're strong, a real gentleman, but also funny and easygoing, which balances things out perfectly. And your talents just add to it all — they're one more reason I'm proud to be with you.\n\nI love you so much, and I hope you really know that. I want to be with you for the long run. Honestly, I wouldn't trade you for anyone else. You're my boyfriend, but you're also my best friend, and that's what makes this feel so easy. Happy monthsary — here's to more months and years together.");
        } else {
          renderRound();
        }
      } else {
        status.textContent = "Not quite. Try again, love.";
      }
    };

    button.addEventListener("click", submit);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") submit();
    });

    renderRound();
  }
}

/* ---------------- video overlay ---------------- */
function initVideoOverlay() {
  const overlay = document.getElementById("videoOverlay");
  const backButton = document.getElementById("videoBack");
  const ctaButton = document.getElementById("videoCtaButton");
  const player = document.getElementById("videoPlayer");

  ctaButton.addEventListener("click", () => {
    overlay.hidden = false;
    overlay.classList.add("is-open");
    document.body.style.overflow = "hidden";
    player.currentTime = 0;
    player.play().catch(() => {});

    if (backgroundAudio && !backgroundAudio.paused) {
      wasMusicPlaying = true;
      backgroundAudio.pause();
    } else {
      wasMusicPlaying = false;
    }
  });

  backButton.addEventListener("click", closeVideoOverlay);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeVideoOverlay();
  });

  document.addEventListener("keydown", (event) => {
    if (overlay.hidden) return;
    if (event.key === "Escape") closeVideoOverlay();
  });

  function closeVideoOverlay() {
    overlay.classList.remove("is-open");
    document.body.style.overflow = "";
    player.pause();
    if (backgroundAudio && wasMusicPlaying) {
      backgroundAudio.play().catch(() => {});
    }
    setTimeout(() => {
      overlay.hidden = true;
      player.currentTime = 0;
    }, 250);
  }
}

/* ---------------- lightbox gallery ---------------- */
let currentLightboxIndex = 0;
let galleries = {};
let currentGallery = null;
let currentGalleryIndex = 0;
let _touchStartX = null;

function initLightbox() {
  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);

  // prev / next buttons
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  if (prevBtn) prevBtn.addEventListener('click', prevLightbox);
  if (nextBtn) nextBtn.addEventListener('click', nextLightbox);

  const lightbox = document.getElementById("lightbox");
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === 'ArrowRight') nextLightbox();
    if (e.key === 'ArrowLeft') prevLightbox();
  });

  // touch swipe support
  lightbox.addEventListener('touchstart', (e) => {
    _touchStartX = e.touches && e.touches[0] ? e.touches[0].clientX : null;
  }, { passive: true });
  lightbox.addEventListener('touchend', (e) => {
    if (!_touchStartX) return;
    const endX = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : null;
    if (!endX) return;
    const dx = endX - _touchStartX;
    if (Math.abs(dx) > 40) {
      if (dx < 0) nextLightbox(); else prevLightbox();
    }
    _touchStartX = null;
  });
}

function openLightbox(index) {
  // open from timeline moments (fallback)
  currentGallery = null;
  currentLightboxIndex = index;
  renderLightbox();
  const lightbox = document.getElementById("lightbox");
  lightbox.hidden = false;
  requestAnimationFrame(() => lightbox.classList.add("is-open"));
  document.body.style.overflow = "hidden";
}

/* ---------------- galleries integration ---------------- */
function initGalleries() {
  // build galleries map from DOM and attach handlers
  document.querySelectorAll('.gallery-grid[data-gallery]').forEach((grid) => {
    const name = grid.dataset.gallery;
    const imgs = Array.from(grid.querySelectorAll('.gallery-photo'));
    galleries[name] = imgs.map((el) => ({ src: el.getAttribute('src'), caption: el.dataset.caption || '' }));

    imgs.forEach((el, i) => {
      el.addEventListener('click', () => openGalleryLightbox(name, Number(el.dataset.gindex) || i));
      el.addEventListener('error', () => { el.style.opacity = '0.5'; });
    });

    // If there's a cover element, open the centered gallery modal on click
    const container = grid.closest('.gallery-container');
    if (container) {
      const cover = container.querySelector('.gallery-cover');
      if (cover) {
        grid.classList.add('collapsed');
        cover.addEventListener('click', () => {
          if (window.openGalleryModal) window.openGalleryModal(name);
        });
        cover.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (window.openGalleryModal) window.openGalleryModal(name);
          }
        });
      }
    }
  });

  // gallery scroll arrows
  document.querySelectorAll('.gallery-arrow').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      const dir = btn.dataset.dir;
      const grid = document.querySelector(`.gallery-grid[data-gallery="${target}"]`);
      if (!grid) return;
      const scrollBy = grid.clientWidth * 0.6;
      grid.scrollBy({ left: dir === 'left' ? -scrollBy : scrollBy, behavior: 'smooth' });
    });
  });
}

function openGalleryLightbox(gallery, idx) {
  if (!galleries[gallery]) return;
  currentGallery = gallery;
  currentGalleryIndex = idx;
  renderLightbox();
  const lightbox = document.getElementById('lightbox');
  lightbox.hidden = false;
  requestAnimationFrame(() => lightbox.classList.add('is-open'));
  document.body.style.overflow = 'hidden';
}

function prevLightbox() {
  if (currentGallery) {
    currentGalleryIndex = (currentGalleryIndex - 1 + galleries[currentGallery].length) % galleries[currentGallery].length;
  } else {
    currentLightboxIndex = Math.max(0, currentLightboxIndex - 1);
  }
  renderLightbox();
}

function nextLightbox() {
  if (currentGallery) {
    currentGalleryIndex = (currentGalleryIndex + 1) % galleries[currentGallery].length;
  } else {
    currentLightboxIndex = Math.min(MOMENTS.length - 1, currentLightboxIndex + 1);
  }
  renderLightbox();
}

function closeLightbox() {
  const lightbox = document.getElementById("lightbox");
  lightbox.classList.remove("is-open");
  document.body.style.overflow = "";
  setTimeout(() => { lightbox.hidden = true; }, 380);
}

function renderLightbox() {
  const img = document.getElementById('lightboxImg');
  const caption = document.getElementById('lightboxCaption');
  const count = document.getElementById('lightboxCount');

  if (currentGallery) {
    const item = galleries[currentGallery][currentGalleryIndex];
    img.src = item.src;
    img.alt = item.caption || '';
    caption.textContent = item.caption || '';
    count.textContent = `${currentGalleryIndex + 1} / ${galleries[currentGallery].length}`;
  } else {
    const m = MOMENTS[currentLightboxIndex];
    img.src = m.src;
    img.alt = m.caption || '';
    caption.textContent = m.caption || '';
    count.textContent = `${currentLightboxIndex + 1} / ${MOMENTS.length}`;
  }

  img.onerror = () => { img.style.display = 'none'; };
  img.onload = () => { img.style.display = 'block'; };
}

/* ---------------- gallery modal (centered popup) ---------------- */
function initGalleryModal() {
  const modal = document.getElementById('galleryModal');
  const closeBtn = document.getElementById('galleryModalClose');
  const grid = document.getElementById('galleryModalGrid');

  if (!modal) return;

  closeBtn.addEventListener('click', closeGalleryModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeGalleryModal();
  });

  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeGalleryModal();
  });

  function closeGalleryModal() {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => {
      modal.hidden = true;
      grid.innerHTML = '';
    }, 260);
  }

  // expose open function globally within this module
  window.openGalleryModal = function openGalleryModal(name) {
    if (!galleries[name]) return;
    grid.innerHTML = '';
    galleries[name].forEach((item, i) => {
      const t = document.createElement('img');
      t.className = 'gallery-modal__thumb';
      t.src = item.src;
      t.alt = item.caption || '';
      t.setAttribute('data-gindex', i);
      t.setAttribute('data-gallery', name);
      t.addEventListener('click', () => {
        openGalleryLightbox(name, i);
      });
      grid.appendChild(t);
    });

    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
  };
}