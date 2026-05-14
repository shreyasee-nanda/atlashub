document.addEventListener("DOMContentLoaded", function () {
  const API_BASE = window.ATLAS_API_BASE;
  let autoAdvanceTimer = null;
  let currentSpotlightIndex = 0;
  let spotlightPaused = false;

  // Initialize and display analytics on page load
  initializeAnalytics();
  trackPageVisit();
  loadResourceSpotlight();

  async function trackPageVisit() {
    try {
      const response = await fetch(`${API_BASE}/analytics/visit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        }
      });

      if (response.ok) {
        updateStatsDisplay();
      }
    } catch (error) {
      console.error("Error tracking page visit:", error);
    }
  }

  async function initializeAnalytics() {
    try {
      await updateStatsDisplay();
    } catch (error) {
      console.error("Error initializing analytics:", error);
    }
  }

  async function updateStatsDisplay() {
    try {
      const response = await fetch(`${API_BASE}/analytics/stats`);
      if (!response.ok) throw new Error("Failed to fetch analytics");

      const data = await response.json();

      // Update visitor count
      const visitorCountEl = document.getElementById("visitorCount");
      if (visitorCountEl) {
        visitorCountEl.textContent = data.totalVisits.toLocaleString();
      }

      // Update resource usage count
      const resourceUsageEl = document.getElementById("resourceUsageCount");
      if (resourceUsageEl) {
        resourceUsageEl.textContent = data.totalResourceClicks.toLocaleString();
      }

      // Update donate click count
      const donateClickEl = document.getElementById("donateClickCount");
      if (donateClickEl) {
        donateClickEl.textContent = (data.totalDonateClicks || 0).toLocaleString();
      }
    } catch (error) {
      console.error("Error updating stats display:", error);
    }
  }

  async function loadResourceSpotlight() {
    try {
      const response = await fetch(`${API_BASE}/resources/approved`);
      if (!response.ok) {
        throw new Error("Failed to fetch resources");
      }

      const resources = await response.json();
      const section = document.querySelector(".resourceSpotlightSection");
      if (!Array.isArray(resources) || resources.length === 0) {
        if (section) {
          section.style.display = "none";
        }
        return;
      }

      const spotlightResources = getRandomItems(resources, 5);
      renderResourceSpotlight(spotlightResources);
    } catch (error) {
      console.error("Error loading resource spotlight:", error);
    }
  }

  function getRandomItems(array, count) {
    const clone = [...array];
    const result = [];
    while (result.length < count && clone.length) {
      const index = Math.floor(Math.random() * clone.length);
      result.push(clone.splice(index, 1)[0]);
    }
    return result;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderResourceSpotlight(resources) {
    const carousel = document.getElementById("resourceSpotlightCarousel");
    const indicatorContainer = document.getElementById("resourceCarouselIndicators");
    if (!carousel || !indicatorContainer) {
      return;
    }

    carousel.innerHTML = "";
    indicatorContainer.innerHTML = "";

    resources.forEach((resource, index) => {
      const card = document.createElement("article");
      card.className = "resource-carousel-card resourceCard";
      if (resource._id) {
        card.setAttribute("data-resource-id", resource._id);
      }

      const websiteUrl = resource.website ? resource.website.replace(/^(https?:\/\/)/i, "") : "";
      const displayUrl = resource.website ? resource.website.replace(/^(https?:\/\/)/i, "") : "";
      const href = resource.website && /^https?:\/\//i.test(resource.website)
        ? resource.website
        : resource.website
          ? `https://${resource.website}`
          : "./resources.html";

      card.innerHTML = `
        <h3>${escapeHtml(resource.orgName || "Resource")}</h3>
        <p>${escapeHtml(resource.description || "Find more support and services in the resource directory.")}</p>
        <div>
          <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">
            Visit resource
            <i class="bi bi-arrow-right"></i>
          </a>
        </div>
      `;

      carousel.appendChild(card);

      const indicator = document.createElement("button");
      indicator.type = "button";
      indicator.className = "resource-carousel-indicator";
      indicator.setAttribute("aria-label", `Show resource ${index + 1}`);
      indicator.addEventListener("click", () => {
        scrollCarouselToIndex(index);
      });
      indicatorContainer.appendChild(indicator);
    });

    if (resources.length) {
      const firstCard = carousel.children[0];
      if (firstCard) firstCard.classList.add("active-card");
      updateCarouselIndicators(0);
    }

    const prevButton = document.getElementById("resourceCarouselPrevBtn");
    const nextButton = document.getElementById("resourceCarouselNextBtn");

    if (prevButton && nextButton) {
      prevButton.addEventListener("click", () => {
        moveCarousel(-1, true);
        resetAutoAdvance();
      });
      nextButton.addEventListener("click", () => {
        moveCarousel(1, true);
        resetAutoAdvance();
      });
    }

    const carouselWrap = carousel.closest(".resource-carousel-wrap") || carousel;
    carouselWrap.addEventListener("mouseenter", () => {
      spotlightPaused = true;
      clearInterval(autoAdvanceTimer);
    });

    carouselWrap.addEventListener("mouseleave", () => {
      spotlightPaused = false;
      startAutoAdvance(resources.length);
    });

    startAutoAdvance(resources.length);
  }

  function startAutoAdvance(count) {
    clearInterval(autoAdvanceTimer);
    if (count < 2 || spotlightPaused) return;

    autoAdvanceTimer = setInterval(() => {
      moveCarousel(1, true);
    }, 4500);
  }

  function resetAutoAdvance() {
    const carousel = document.getElementById("resourceSpotlightCarousel");
    if (!carousel) return;
    startAutoAdvance(carousel.children.length);
  }

  function scrollCarouselToIndex(index) {
    const carousel = document.getElementById("resourceSpotlightCarousel");
    if (!carousel) return;

    const cards = Array.from(carousel.children);
    if (!cards.length) return;

    const safeIndex = Math.min(Math.max(index, 0), cards.length - 1);
    currentSpotlightIndex = safeIndex;

    cards.forEach((card, i) => {
      card.classList.toggle("active-card", i === safeIndex);
    });

    updateCarouselIndicators(safeIndex);
  }

  function moveCarousel(direction, wrap=false) {
    const carousel = document.getElementById("resourceSpotlightCarousel");
    if (!carousel) return;

    const cards = Array.from(carousel.children);
    if (!cards.length) return;

    let nextIndex = currentSpotlightIndex + direction;

    if (wrap) {
      if (nextIndex < 0) {
        nextIndex = cards.length - 1;
      } else if (nextIndex >= cards.length) {
        nextIndex = 0;
      }
    } else {
      nextIndex = Math.min(Math.max(nextIndex, 0), cards.length - 1);
    }

    scrollCarouselToIndex(nextIndex);
  }

  function updateCarouselIndicators(activeIndex) {
    const indicators = document.querySelectorAll(".resource-carousel-indicator");
    indicators.forEach((indicator, index) => {
      indicator.classList.toggle("active", index === activeIndex);
    });
  }

  // Function to track when a resource link is clicked
  window.trackResourceClick = function (resourceId) {
    fetch(`${API_BASE}/analytics/resource-click`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ resourceId: resourceId })
    })
      .then((response) => {
        if (response.ok) {
          updateStatsDisplay();
        }
      })
      .catch((error) => console.error("Error tracking resource click:", error));
  };

  // Attach click tracking to all resource links and buttons within resource cards
  function attachClickTracking() {
    const resourceCards = document.querySelectorAll(".resourceCard");
    resourceCards.forEach((card) => {
      // Get the resource ID from the card itself
      const resourceId = card.getAttribute("data-resource-id");
      
      if (!resourceId) return;

      // Track clicks on all interactive elements within the card
      // This includes links, phone buttons, etc.
      const interactiveElements = card.querySelectorAll("a, button");
      interactiveElements.forEach((element) => {
        // Skip if already has listener attached
        if (element.hasAttribute("data-tracking-attached")) return;
        
        element.addEventListener("click", function (e) {
          // Don't prevent default behavior, just track
          trackResourceClick(resourceId);
        });

        // Mark as having tracking attached
        element.setAttribute("data-tracking-attached", "true");
      });
    });
  }

  // Reattach click tracking after DOM updates
  const observer = new MutationObserver(function () {
    attachClickTracking();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Initial attachment
  attachClickTracking();
});

