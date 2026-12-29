
/* ==========================================
   ARIKAL — INTERACTION ENGINE
   ========================================== */

/* ---------- CONFIGURATION ---------- */

const ARIKAL_CONFIG = {
  company: "Arikal",
  event: "Debateable Uncut",

  // Update these values when your payment setup changes.
  payment: {
    bkash: {
      number: "01884358775",
      label: "bKash"
    },
    nagad: {
      number: "01884358775",
      label: "Nagad"
    }
  },

  tickets: {
    earlyBird: 300,
    regular: 400,
    maxQuantity: 10
  },

  // The FormSubmit endpoint is configured in index.html.
  // Verify your email with FormSubmit before accepting requests.
  email: "faidthegamer67@gmail.com"
};


/* ---------- ICONS ---------- */

if (window.lucide) {
  lucide.createIcons();
}


/* ---------- PAGE LOADER ---------- */

window.addEventListener("load", () => {
  const loader = document.getElementById("loader");

  setTimeout(() => {
    loader.style.transition = "opacity .7s ease, visibility .7s ease";
    loader.style.opacity = "0";
    loader.style.visibility = "hidden";

    setTimeout(() => loader.remove(), 800);

    if (window.gsap) {
      gsap.from(".hero-content > *", {
        y: 35,
        opacity: 0,
        duration: 1,
        stagger: .15,
        ease: "power3.out",
        delay: .1
      });
    }
  }, 1200);
});


/* ---------- THREE.JS HERO ---------- */

(function initThree() {
  const canvas = document.getElementById("hero-canvas");

  if (!canvas || !window.THREE) return;

  let scene, camera, renderer, orb, particles;
  let animationFrame;

  try {
    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );

    camera.position.z = 7;

    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const geometry = new THREE.IcosahedronGeometry(1.65, 5);

    const material = new THREE.MeshPhysicalMaterial({
      color: 0x8d61cf,
      metalness: .38,
      roughness: .19,
      transmission: .3,
      thickness: 1.5,
      clearcoat: 1,
      clearcoatRoughness: .1,
      transparent: true,
      opacity: .95
    });

    orb = new THREE.Mesh(geometry, material);
    orb.position.set(1.9, 0, 0);
    scene.add(orb);

    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.72, 2),
      new THREE.MeshBasicMaterial({
        color: 0xc3a4ff,
        wireframe: true,
        transparent: true,
        opacity: .13
      })
    );

    orb.add(wire);

    const ambient = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambient);

    const lightOne = new THREE.PointLight(0xd1b4ff, 45);
    lightOne.position.set(3, 3, 4);
    scene.add(lightOne);

    const lightTwo = new THREE.PointLight(0x6237ad, 30);
    lightTwo.position.set(-3, -2, 2);
    scene.add(lightTwo);

    // Floating particles.
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 650;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - .5) * 15;
      positions[i * 3 + 1] = (Math.random() - .5) * 10;
      positions[i * 3 + 2] = (Math.random() - .5) * 8;
    }

    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0xc8aaff,
        size: .018,
        transparent: true,
        opacity: .65
      })
    );

    scene.add(particles);

    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    window.addEventListener("pointermove", (e) => {
      mouseX = (e.clientX / window.innerWidth - .5) * 2;
      mouseY = (e.clientY / window.innerHeight - .5) * 2;
    });

    const clock = new THREE.Clock();

    function animate() {
      animationFrame = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      targetX += (mouseX * .22 - targetX) * .025;
      targetY += (mouseY * .18 - targetY) * .025;

      orb.rotation.y = elapsed * .12 + targetX;
      orb.rotation.x = Math.sin(elapsed * .25) * .15 + targetY;

      orb.position.y = Math.sin(elapsed * .5) * .12;

      particles.rotation.y = elapsed * .008;
      particles.rotation.x = elapsed * .005;

      renderer.render(scene, camera);
    }

    animate();

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(animationFrame);
      } else {
        animate();
      }
    });

  } catch (error) {
    console.warn("3D scene unavailable:", error);
  }
})();


/* ---------- NAVIGATION ---------- */

const navbar = document.getElementById("navbar");

window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 50);
}, { passive: true });

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
  });
});


/* ---------- CUSTOM CURSOR ---------- */

const cursorDot = document.querySelector(".cursor-dot");
const cursorOutline = document.querySelector(".cursor-outline");

if (window.matchMedia("(pointer:fine)").matches) {
  let mx = 0, my = 0, ox = 0, oy = 0;

  window.addEventListener("pointermove", (e) => {
    mx = e.clientX;
    my = e.clientY;

    cursorDot.style.left = mx + "px";
    cursorDot.style.top = my + "px";
  });

  function cursorLoop() {
    ox += (mx - ox) * .16;
    oy += (my - oy) * .16;

    cursorOutline.style.left = ox + "px";
    cursorOutline.style.top = oy + "px";

    requestAnimationFrame(cursorLoop);
  }

  cursorLoop();

  document.querySelectorAll("a,button,.segment,.ticket-option").forEach(el => {
    el.addEventListener("mouseenter", () => {
      cursorOutline.style.width = "55px";
      cursorOutline.style.height = "55px";
    });

    el.addEventListener("mouseleave", () => {
      cursorOutline.style.width = "32px";
      cursorOutline.style.height = "32px";
    });
  });
}


/* ---------- MAGNETIC BUTTONS ---------- */

if (window.matchMedia("(pointer:fine)").matches) {
  document.querySelectorAll(".magnetic").forEach(button => {
    button.addEventListener("pointermove", e => {
      const rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      button.style.transform = `translate(${x * .12}px,${y * .12}px)`;
    });

    button.addEventListener("pointerleave", () => {
      button.style.transform = "";
    });
  });
}


/* ---------- GSAP SCROLL ANIMATIONS ---------- */

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  gsap.utils.toArray(".reveal").forEach(element => {
    gsap.from(element, {
      opacity: 0,
      y: 55,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: element,
        start: "top 88%",
        once: true
      }
    });
  });

  gsap.from(".segment", {
    opacity: 0,
    y: 35,
    stagger: .09,
    duration: .8,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".segments",
      start: "top 85%",
      once: true
    }
  });

  gsap.from(".event-art", {
    opacity: 0,
    x: -60,
    duration: 1.2,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".event-feature",
      start: "top 80%",
      once: true
    }
  });

  gsap.from(".event-info", {
    opacity: 0,
    x: 50,
    duration: 1.2,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".event-feature",
      start: "top 80%",
      once: true
    }
  });

  gsap.from(".about-bottom div", {
    opacity: 0,
    y: 25,
    stagger: .15,
    duration: .8,
    scrollTrigger: {
      trigger: ".about-bottom",
      start: "top 90%",
      once: true
    }
  });
}


/* ==========================================
   TICKET SYSTEM
   ========================================== */

const modal = document.getElementById("ticketModal");
const ticketOpen = document.getElementById("ticketOpen");
const modalClose = document.getElementById("modalClose");
const successClose = document.getElementById("successClose");

const ticketForm = document.getElementById("ticketForm");
const quantityInput = document.getElementById("quantity");
const totalPrice = document.getElementById("totalPrice");
const formTotal = document.getElementById("formTotal");
const formPayment = document.getElementById("formPayment");

const instructions = document.getElementById("paymentInstructions");
const checkoutBtn = document.getElementById("checkoutBtn");

let quantity = 1;
let currentPrice = ARIKAL_CONFIG.tickets.earlyBird;

function openModal() {
  modal.classList.add("active");
  document.body.classList.add("modal-open");
}

function closeModal() {
  modal.classList.remove("active");
  document.body.classList.remove("modal-open");
  function closeModal() {
  modal.classList.remove("active");
  document.body.classList.remove("modal-open");

  ticketForm.reset();
  ticketForm.style.display = "block";

  document.getElementById("successState").classList.remove("visible");

  quantity = 1;
  currentPrice = ARIKAL_CONFIG.tickets.earlyBird;

  document.querySelectorAll(".ticket-option").forEach((option, i) => {
    option.classList.toggle("selected", i === 0);
  });

  document.querySelectorAll(".payment-choice input").forEach(input => {
    input.checked = false;
  });

  instructions.textContent = "Select a payment method to view payment instructions.";
  formPayment.value = "";

  checkoutBtn.disabled = false;
  checkoutBtn.innerHTML = 'Submit ticket request <i data-lucide="arrow-up-right"></i>';

  updateTotal();

  if (window.lucide) lucide.createIcons();
}
}

ticketOpen.addEventListener("click", openModal);
modalClose.addEventListener("click", closeModal);
successClose.addEventListener("click", closeModal);

modal.addEventListener("click", e => {
  if (e.target === modal) closeModal();
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
});


/* ---------- PRICE CALCULATION ---------- */

function updateTotal() {
  const total = quantity * currentPrice;

  quantityInput.value = quantity;
  totalPrice.textContent = "৳" + total.toLocaleString("en-BD");
  formTotal.value = total + " BDT";
}

document.getElementById("qtyMinus").addEventListener("click", () => {
  if (quantity > 1) quantity--;
  updateTotal();
});

document.getElementById("qtyPlus").addEventListener("click", () => {
  if (quantity < ARIKAL_CONFIG.tickets.maxQuantity) quantity++;
  updateTotal();
});


/* ---------- TICKET TYPE ---------- */

document.querySelectorAll('input[name="Ticket Type"]').forEach(input => {
  input.addEventListener("change", () => {
    currentPrice = Number(input.dataset.price);

    document.querySelectorAll(".ticket-option").forEach(option => {
      option.classList.remove("selected");
    });

    input.closest(".ticket-option").classList.add("selected");

    updateTotal();
  });
});


/* ---------- PAYMENT SELECTION ---------- */

document.querySelectorAll('input[name="paymentChoice"]').forEach(input => {
  input.addEventListener("change", () => {
    const method = input.value;
    const payment = method === "bKash"
      ? ARIKAL_CONFIG.payment.bkash
      : ARIKAL_CONFIG.payment.nagad;

    formPayment.value = method;

    instructions.innerHTML = `
      <strong>${method} payment instructions</strong><br>
      Send Money number: <strong>${payment.number}</strong><br>
      Amount: <strong>৳${(quantity * currentPrice).toLocaleString("en-BD")}</strong>
      <br><br>
      <button type="button" id="copyPaymentNumber" class="copy-number">
        Copy payment number
      </button>
      <br>
      Complete the payment through your payment provider.
      Include your name or order reference if requested.
      Your order will be verified separately.
    `;

    document.getElementById("copyPaymentNumber").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(payment.number);
        document.getElementById("copyPaymentNumber").textContent = "Copied!";
      } catch {
        document.getElementById("copyPaymentNumber").textContent =
          "Please copy: " + payment.number;
      }
    });
  });
});


/* ---------- EMAIL ORDER SUBMISSION ---------- */

ticketForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const selectedPayment = document.querySelector(
    'input[name="paymentChoice"]:checked'
  );

  if (!selectedPayment) {
    alert("Please select a payment method.");
    return;
  }

  updateTotal();

  formPayment.value = selectedPayment.value;

  const originalText = checkoutBtn.innerHTML;

  checkoutBtn.disabled = true;
  checkoutBtn.textContent = "Submitting request...";

  try {
    const formData = new FormData(ticketForm);

    const response = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(ARIKAL_CONFIG.email)}`,
      {
        method: "POST",
        headers: {
          Accept: "application/json"
        },
        body: formData
      }
    );

    const result = await response.json();

    if (!response.ok || result.success !== "true") {
      throw new Error(result.message || "Email submission failed");
    }

    ticketForm.style.display = "none";
    document.getElementById("successState").classList.add("visible");

    if (window.lucide) lucide.createIcons();

  } catch (error) {
    console.error("Ticket request error:", error);

    alert(
      "Your request could not be submitted. Please check your internet connection or try again later."
    );

    checkoutBtn.disabled = false;
    checkoutBtn.innerHTML = originalText;
  }
});


/* ---------- INITIALIZATION ---------- */

updateTotal();

console.log(
  "%c ARIKAL® ",
  "background:#6A3FB5;color:#EDE6FF;padding:8px 15px;font-weight:bold;font-size:15px"
);

console.log("Creative experiences. Extraordinary perspectives.");
console.log("Ticket engine initialized.");
