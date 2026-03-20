// Masjid Events - Fetch from API, render cards with image slideshow + modal
document.addEventListener('DOMContentLoaded', function () {
    fetchAndRenderEvents();
});

// Store all event data globally for modal access
var allEventsData = [];

function getImageSrc(imgData) {
    if (!imgData) return '';
    if (imgData.indexOf('data:') === 0 || imgData.indexOf('http') === 0) return imgData;
    return 'data:image/jpeg;base64,' + imgData;
}

function preloadImages(images) {
    images.forEach(function (img) {
        var preload = new Image();
        preload.src = getImageSrc(img.image_data);
    });
}

function formatEventDate(dateStr) {
    if (!dateStr) return '';
    try {
        var d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) {
        return dateStr;
    }
}

function escapeHtml(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}



// ===================== BUILD CARD =====================

function buildEventCard(event, eventIndex) {
    var imageHtml = '';
    var images = event.images || [];

    if (images.length > 0) {
        var firstSrc = getImageSrc(images[0].image_data);
        var alt = images[0].image_name || event.event_name;
        imageHtml = '<div class="event-card-image" data-event-index="' + eventIndex + '">' +
            '<img src="' + escapeHtml(firstSrc) + '" alt="' + escapeHtml(alt) + '" loading="lazy">' +
            '</div>';
    } else {
        imageHtml = '<div class="event-card-image event-card-no-image" data-event-index="' + eventIndex + '">' +
            '<i class="fa fa-calendar" aria-hidden="true"></i>' +
            '</div>';
    }

    var dateStr = formatEventDate(event.event_date);
    var desc = event.event_description || '';

    return imageHtml +
        '<div class="event-card-body" data-event-index="' + eventIndex + '">' +
            '<div class="event-card-date"><i class="fa fa-calendar-o"></i> ' + escapeHtml(dateStr) + '</div>' +
            '<h5 class="event-card-title">' + escapeHtml(event.event_name) + '</h5>' +
            '<p class="event-card-desc">' + escapeHtml(desc) + '</p>' +
            '<span class="event-card-view-more">View Details <i class="fa fa-arrow-right"></i></span>' +
        '</div>';
}

// ===================== MODAL =====================

var modalSlideTimer = null;
var modalCurrentIndex = 0;
var modalPaused = false;

function openEventModal(eventIndex) {
    var event = allEventsData[eventIndex];
    if (!event) return;

    var modal = document.getElementById('event-modal');
    var images = event.images || [];
    var dateStr = formatEventDate(event.event_date);

    // Build images area
    var imagesHtml = '';
    if (images.length > 0) {
        var firstSrc = getImageSrc(images[0].image_data);
        imagesHtml = '<div class="modal-slideshow">' +
            '<img id="modal-main-image" class="modal-main-img" src="' + escapeHtml(firstSrc) + '" alt="' + escapeHtml(images[0].image_name || event.event_name) + '">' +
            '<div class="modal-img-counter" id="modal-img-counter">1 / ' + images.length + '</div>' +
            '</div>';

        // Thumbnail strip
        if (images.length > 1) {
            imagesHtml += '<div class="modal-thumbnails">';
            images.forEach(function (img, i) {
                var src = getImageSrc(img.image_data);
                imagesHtml += '<img class="modal-thumb' + (i === 0 ? ' active' : '') + '" src="' + escapeHtml(src) + '" alt="' + escapeHtml(img.image_name || '') + '" data-index="' + i + '">';
            });
            imagesHtml += '</div>';
        }
    } else {
        imagesHtml = '<div class="modal-slideshow modal-no-image"><i class="fa fa-calendar" style="font-size:64px;color:rgba(255,255,255,0.3);"></i></div>';
    }

    var content = document.getElementById('event-modal-content');
    content.innerHTML =
        '<button class="modal-close-btn" aria-label="Close modal">&times;</button>' +
        '<div class="modal-layout">' +
            '<div class="modal-images-col">' + imagesHtml + '</div>' +
            '<div class="modal-details-col">' +
                '<div class="modal-event-date"><i class="fa fa-calendar-o"></i> ' + escapeHtml(dateStr) + '</div>' +
                '<h2 class="modal-event-title">' + escapeHtml(event.event_name) + '</h2>' +
                '<p class="modal-event-desc">' + escapeHtml(event.event_description || '') + '</p>' +
            '</div>' +
        '</div>';

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Close button
    content.querySelector('.modal-close-btn').addEventListener('click', closeEventModal);

    // Thumbnail clicks — pause slideshow, show clicked image
    var thumbs = content.querySelectorAll('.modal-thumb');
    thumbs.forEach(function (thumb) {
        thumb.addEventListener('click', function () {
            var idx = parseInt(this.getAttribute('data-index'), 10);
            modalPaused = true;
            showModalImage(images, idx, thumbs);
        });
    });

    // Click on main image to resume slideshow
    var mainImg = document.getElementById('modal-main-image');
    if (mainImg) {
        mainImg.addEventListener('click', function () {
            if (modalPaused) {
                modalPaused = false;
                startModalSlideshow(images, thumbs);
            }
        });
    }

    // Start slideshow if multiple images
    modalCurrentIndex = 0;
    modalPaused = false;
    if (images.length > 1) {
        startModalSlideshow(images, thumbs);
    }
}

function showModalImage(images, index, thumbs) {
    var mainImg = document.getElementById('modal-main-image');
    var counter = document.getElementById('modal-img-counter');
    if (!mainImg) return;

    mainImg.style.opacity = '0';
    setTimeout(function () {
        mainImg.src = getImageSrc(images[index].image_data);
        mainImg.alt = images[index].image_name || '';
        mainImg.style.opacity = '1';
    }, 250);

    if (counter) counter.textContent = (index + 1) + ' / ' + images.length;
    modalCurrentIndex = index;

    thumbs.forEach(function (t, i) {
        t.classList.toggle('active', i === index);
    });
}

function startModalSlideshow(images, thumbs) {
    clearInterval(modalSlideTimer);
    modalSlideTimer = setInterval(function () {
        if (modalPaused) return;
        var next = (modalCurrentIndex + 1) % images.length;
        showModalImage(images, next, thumbs);
    }, 10000);
}

function closeEventModal() {
    var modal = document.getElementById('event-modal');
    modal.classList.remove('open');
    document.body.style.overflow = '';
    clearInterval(modalSlideTimer);
    modalPaused = false;
}

// ===================== FETCH & RENDER =====================

function parseEventsPayload(data) {
    if (data && Array.isArray(data.events)) {
        return data.events;
    }
    if (Array.isArray(data)) {
        return data;
    }
    return [];
}

function getEventsApiUrl() {
    var apiBaseMeta = document.querySelector('meta[name="events-api-base"]');
    var configuredBase = apiBaseMeta && apiBaseMeta.content
        ? apiBaseMeta.content.trim()
        : '';

    if (configuredBase) {
        return configuredBase.replace(/\/$/, '') + '/api/events';
    }

    return '/api/events';
}

function fetchJsonSafe(url) {
    return fetch(url).then(function (res) {
        if (!res.ok) {
            throw new Error('Request failed: ' + url + ' (' + res.status + ')');
        }
        var contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (!contentType.includes('application/json')) {
            return res.text().then(function (body) {
                throw new Error('Non-JSON response from ' + url + ': ' + body.slice(0, 180));
            });
        }
        return res.json();
    });
}

function fetchEventsData() {
    var apiUrl = getEventsApiUrl();
    return fetchJsonSafe(apiUrl)
        .then(function (data) {
            var apiEvents = parseEventsPayload(data);
            if (apiEvents.length > 0) {
                return apiEvents;
            }
            console.warn('Events API returned empty payload. Falling back to local JSON.');
            return fetchJsonSafe('./assets/data/events.json').then(parseEventsPayload);
        })
        .catch(function (error) {
            console.warn('Events API fetch failed. Falling back to local JSON.', error);
            return fetchJsonSafe('./assets/data/events.json').then(parseEventsPayload);
        });
}

function fetchAndRenderEvents() {
    var loadingEl = document.getElementById('events-loading');
    var emptyEl = document.getElementById('events-empty');
    var wrapperEl = document.querySelector('.events-carousel-wrapper');
    var swiperWrapper = document.getElementById('events-swiper-wrapper');

    fetchEventsData()
        .then(function (events) {
            loadingEl.style.display = 'none';

            if (events.length === 0) {
                emptyEl.style.display = 'block';
                return;
            }

            allEventsData = events;

            // Preload all images
            events.forEach(function (ev) { preloadImages(ev.images || []); });

            // Build swiper slides
            swiperWrapper.innerHTML = '';
            events.forEach(function (event, idx) {
                var slide = document.createElement('div');
                slide.className = 'swiper-slide';
                slide.innerHTML = buildEventCard(event, idx);
                swiperWrapper.appendChild(slide);
            });

            wrapperEl.style.display = 'block';

            var needsSlider = events.length > 3;
            var isMobile = window.innerWidth < 768;

            // Initialize Swiper
            var eventsSwiper = new Swiper('.events-swiper', {
                direction: 'horizontal',
                loop: needsSlider,
                effect: 'slide',
                speed: isMobile ? 600 : 800,
                slidesPerView: 1,
                slidesPerGroup: 1,
                spaceBetween: 20,

                autoplay: needsSlider ? {
                    delay: 10000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: !isMobile
                } : false,

                navigation: needsSlider ? {
                    nextEl: '.events-carousel-wrapper .events-button-next',
                    prevEl: '.events-carousel-wrapper .events-button-prev',
                } : false,

                pagination: {
                    el: '.events-pagination',
                    clickable: true,
                    bulletClass: 'swiper-pagination-bullet',
                    bulletActiveClass: 'swiper-pagination-bullet-active',
                },

                breakpoints: {
                    320: {
                        slidesPerView: 1,
                        slidesPerGroup: 1,
                        spaceBetween: 12,
                    },
                    480: {
                        slidesPerView: 1,
                        slidesPerGroup: 1,
                        spaceBetween: 15,
                    },
                    576: {
                        slidesPerView: 2,
                        slidesPerGroup: 1,
                        spaceBetween: 16,
                    },
                    768: {
                        slidesPerView: 2,
                        slidesPerGroup: 1,
                        spaceBetween: 20,
                    },
                    992: {
                        slidesPerView: 3,
                        slidesPerGroup: 1,
                        spaceBetween: 25,
                    }
                },

                a11y: {
                    enabled: true,
                    prevSlideMessage: 'Previous events',
                    nextSlideMessage: 'Next events',
                },
                grabCursor: needsSlider,
                watchSlidesProgress: true,
            });

            // Hide nav arrows when 3 or fewer events
            if (!needsSlider) {
                var nextBtn = document.querySelector('.events-button-next');
                var prevBtn = document.querySelector('.events-button-prev');
                if (nextBtn) nextBtn.style.display = 'none';
                if (prevBtn) prevBtn.style.display = 'none';
            } else {
                var container = document.querySelector('.events-swiper');
                if (container && !isMobile) {
                    container.addEventListener('mouseenter', function () {
                        eventsSwiper.autoplay.stop();
                    });
                    container.addEventListener('mouseleave', function () {
                        eventsSwiper.autoplay.start();
                    });
                }
            }

            // Card click → open modal
            wrapperEl.addEventListener('click', function (e) {
                var target = e.target.closest('[data-event-index]');
                if (target) {
                    var idx = parseInt(target.getAttribute('data-event-index'), 10);
                    openEventModal(idx);
                }
            });

            // Refresh AOS if available
            if (typeof AOS !== 'undefined') {
                setTimeout(function () { AOS.refresh(); }, 200);
            }
        })
        .catch(function () {
            loadingEl.style.display = 'none';
            emptyEl.style.display = 'block';
        });
}

// Close modal on backdrop click or Escape key
document.addEventListener('click', function (e) {
    var modal = document.getElementById('event-modal');
    if (modal && modal.classList.contains('open') && e.target === modal) {
        closeEventModal();
    }
});
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeEventModal();
});
