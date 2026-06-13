(function() {
  var menuButton = document.getElementById("menu-toggle");
  var navLinks = document.getElementById("nav-links");

  if (menuButton && navLinks) {
    menuButton.addEventListener("click", function() {
      navLinks.classList.toggle("is-open");
    });
  }

  var slider = document.getElementById("hero-slider");

  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(slider.querySelectorAll("[data-hero-dot]"));
    var nextButton = slider.querySelector("[data-hero-next]");
    var prevButton = slider.querySelector("[data-hero-prev]");
    var active = 0;
    var timer = null;

    function showSlide(index) {
      if (!slides.length) {
        return;
      }

      active = (index + slides.length) % slides.length;
      slides.forEach(function(slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === active);
      });
      dots.forEach(function(dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === active);
      });
    }

    function startTimer() {
      clearInterval(timer);
      timer = setInterval(function() {
        showSlide(active + 1);
      }, 5000);
    }

    if (nextButton) {
      nextButton.addEventListener("click", function() {
        showSlide(active + 1);
        startTimer();
      });
    }

    if (prevButton) {
      prevButton.addEventListener("click", function() {
        showSlide(active - 1);
        startTimer();
      });
    }

    dots.forEach(function(dot, index) {
      dot.addEventListener("click", function() {
        showSlide(index);
        startTimer();
      });
    });

    startTimer();
  }

  var controlGroup = document.querySelector("[data-catalog-controls]");
  var list = document.querySelector("[data-catalog-list]");

  if (controlGroup && list) {
    var keywordInput = controlGroup.querySelector("[data-filter-keyword]");
    var regionSelect = controlGroup.querySelector("[data-filter-region]");
    var typeSelect = controlGroup.querySelector("[data-filter-type]");
    var genreSelect = controlGroup.querySelector("[data-filter-genre]");
    var cards = Array.prototype.slice.call(list.querySelectorAll(".movie-card"));
    var params = new URLSearchParams(window.location.search);
    var query = params.get("q") || "";

    if (keywordInput && query) {
      keywordInput.value = query;
    }

    function includesValue(source, value) {
      if (!value) {
        return true;
      }
      return String(source || "").toLowerCase().indexOf(String(value).toLowerCase()) !== -1;
    }

    function applyFilters() {
      var keyword = keywordInput ? keywordInput.value.trim().toLowerCase() : "";
      var region = regionSelect ? regionSelect.value : "";
      var type = typeSelect ? typeSelect.value : "";
      var genre = genreSelect ? genreSelect.value : "";

      cards.forEach(function(card) {
        var key = (card.getAttribute("data-key") || "").toLowerCase();
        var isVisible = true;
        isVisible = isVisible && (!keyword || key.indexOf(keyword) !== -1);
        isVisible = isVisible && includesValue(card.getAttribute("data-region"), region);
        isVisible = isVisible && includesValue(card.getAttribute("data-type"), type);
        isVisible = isVisible && includesValue(card.getAttribute("data-genre"), genre);
        card.classList.toggle("is-filtered-out", !isVisible);
      });
    }

    [keywordInput, regionSelect, typeSelect, genreSelect].forEach(function(element) {
      if (element) {
        element.addEventListener("input", applyFilters);
        element.addEventListener("change", applyFilters);
      }
    });

    applyFilters();
  }
}());
