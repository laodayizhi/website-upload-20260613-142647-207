(function () {
  var menuButton = document.querySelector('[data-menu-button]');
  var mobileMenu = document.querySelector('[data-mobile-menu]');

  if (menuButton && mobileMenu) {
    menuButton.addEventListener('click', function () {
      mobileMenu.classList.toggle('is-open');
    });
  }

  var slider = document.querySelector('[data-hero-slider]');

  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(slider.querySelectorAll('[data-hero-dot]'));
    var current = 0;

    function showSlide(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === current);
      });
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        showSlide(index);
      });
    });

    if (slides.length > 1) {
      window.setInterval(function () {
        showSlide(current + 1);
      }, 5200);
    }
  }

  var filterRoot = document.querySelector('[data-card-filter]');
  var cardList = document.querySelector('[data-card-list]');

  if (filterRoot && cardList) {
    var input = filterRoot.querySelector('[data-filter-input]');
    var categorySelect = filterRoot.querySelector('[data-category-select]');
    var sortSelect = filterRoot.querySelector('[data-sort-select]');
    var cards = Array.prototype.slice.call(cardList.querySelectorAll('.movie-card'));
    var originalCards = cards.slice();
    var params = new URLSearchParams(window.location.search);
    var initialQuery = params.get('q');

    if (input && initialQuery) {
      input.value = initialQuery;
    }

    function textOf(card) {
      return [
        card.getAttribute('data-title') || '',
        card.getAttribute('data-category') || '',
        card.getAttribute('data-year') || '',
        card.getAttribute('data-tags') || '',
        card.textContent || ''
      ].join(' ').toLowerCase();
    }

    function applyFilter() {
      var query = input ? input.value.trim().toLowerCase() : '';
      var category = categorySelect ? categorySelect.value : 'all';
      var sort = sortSelect ? sortSelect.value : 'default';
      var activeCards = cards.filter(function (card) {
        var categoryMatches = category === 'all' || card.getAttribute('data-category') === category;
        var textMatches = query === '' || textOf(card).indexOf(query) !== -1;
        return categoryMatches && textMatches;
      });

      cards.forEach(function (card) {
        card.classList.toggle('is-hidden', activeCards.indexOf(card) === -1);
      });

      var sortedCards = activeCards.slice();
      if (sort === 'year-desc') {
        sortedCards.sort(function (a, b) {
          var yearA = parseInt(a.getAttribute('data-year'), 10) || 0;
          var yearB = parseInt(b.getAttribute('data-year'), 10) || 0;
          return yearB - yearA;
        });
      } else if (sort === 'title-asc') {
        sortedCards.sort(function (a, b) {
          return (a.getAttribute('data-title') || '').localeCompare(b.getAttribute('data-title') || '', 'zh-Hans-CN');
        });
      } else {
        sortedCards = originalCards.filter(function (card) {
          return activeCards.indexOf(card) !== -1;
        });
      }

      sortedCards.forEach(function (card) {
        cardList.appendChild(card);
      });
    }

    if (input) {
      input.addEventListener('input', applyFilter);
    }
    if (categorySelect) {
      categorySelect.addEventListener('change', applyFilter);
    }
    if (sortSelect) {
      sortSelect.addEventListener('change', applyFilter);
    }
    applyFilter();
  }

  var videoShell = document.querySelector('.video-shell');

  if (videoShell) {
    var video = videoShell.querySelector('video');
    var playButton = videoShell.querySelector('.play-overlay');
    var stream = videoShell.getAttribute('data-stream');
    var hlsInstance = null;
    var loaded = false;

    function bindVideo() {
      if (!video || !stream || loaded) {
        return;
      }
      loaded = true;
      if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hlsInstance.loadSource(stream);
        hlsInstance.attachMedia(video);
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = stream;
      } else {
        video.src = stream;
      }
    }

    function startVideo() {
      bindVideo();
      var playPromise = video.play();
      videoShell.classList.add('is-playing');
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          videoShell.classList.remove('is-playing');
        });
      }
    }

    if (playButton) {
      playButton.addEventListener('click', startVideo);
    }

    video.addEventListener('play', function () {
      videoShell.classList.add('is-playing');
    });

    video.addEventListener('pause', function () {
      if (video.currentTime === 0 || video.ended) {
        videoShell.classList.remove('is-playing');
      }
    });

    video.addEventListener('click', function () {
      bindVideo();
    });

    window.addEventListener('beforeunload', function () {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    });
  }
})();
