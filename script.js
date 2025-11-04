document.addEventListener('DOMContentLoaded', function() {
    const feedbackForm = document.getElementById('feedback-form');
    const emailInput = document.getElementById('email');
    const feedbackTextarea = document.getElementById('feedback-text');
    const emailError = document.getElementById('email-error');
    const feedbackError = document.getElementById('feedback-error');
    const themeToggle = document.getElementById('theme-toggle');

    // Theme functionality
    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }

    function getTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            return savedTheme;
        }
        return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    }

    // Initialize theme
    setTheme(getTheme());

    // Theme toggle event listener
    themeToggle.addEventListener('click', toggleTheme);

    function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function showError(element, message) {
        element.textContent = message;
        const input = element.parentElement.querySelector('input, textarea');
        input.style.borderColor = getComputedStyle(document.documentElement).getPropertyValue('--error-color');
    }

    function clearError(element) {
        element.textContent = '';
        const input = element.parentElement.querySelector('input, textarea');
        input.style.borderColor = getComputedStyle(document.documentElement).getPropertyValue('--input-border');
    }

    emailInput.addEventListener('blur', function() {
        const email = this.value.trim();
        if (email && !validateEmail(email)) {
            showError(emailError, 'Please enter a valid email address');
        } else {
            clearError(emailError);
        }
    });

    emailInput.addEventListener('input', function() {
        if (emailError.textContent) {
            const email = this.value.trim();
            if (validateEmail(email)) {
                clearError(emailError);
            }
        }
    });

    feedbackTextarea.addEventListener('blur', function() {
        const feedback = this.value.trim();
        if (!feedback) {
            showError(feedbackError, 'Please provide your feedback');
        } else {
            clearError(feedbackError);
        }
    });

    feedbackForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const email = emailInput.value.trim();
        const feedback = feedbackTextarea.value.trim();
        let isValid = true;

        clearError(emailError);
        clearError(feedbackError);

        if (!email) {
            showError(emailError, 'Email address is required');
            isValid = false;
        } else if (!validateEmail(email)) {
            showError(emailError, 'Please enter a valid email address');
            isValid = false;
        }

        if (!feedback) {
            showError(feedbackError, 'Feedback is required');
            isValid = false;
        }

        if (isValid) {
            alert('Thank you for your feedback! Your message has been received.');
            feedbackForm.reset();
        }
    });

    // Enhanced scroll animations
    const sections = document.querySelectorAll('.section');
    const hobbyItems = document.querySelectorAll('.hobby-item');

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Observe sections
    sections.forEach(section => {
        observer.observe(section);
    });

    // Stagger animation for hobby items
    hobbyItems.forEach((item, index) => {
        item.style.animationDelay = `${index * 0.2}s`;
    });

    // Smooth header background on scroll
    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
        const header = document.querySelector('header');
        const currentScrollY = window.scrollY;

        if (currentScrollY > 100) {
            header.style.background = header.style.background.replace('0.8', '0.95');
        } else {
            header.style.background = header.style.background.replace('0.95', '0.8');
        }

        lastScrollY = currentScrollY;
    });

    // Playlist functionality
    const PLAYLIST_PASSWORD = 'WebsiteNgani';
    const addSongBtn = document.getElementById('add-song-btn');
    const modal = document.getElementById('add-song-modal');
    const closeModal = document.querySelector('.close-modal');
    const cancelBtn = document.querySelector('.cancel-btn');
    const addSongForm = document.getElementById('add-song-form');
    const playlistContainer = document.getElementById('playlist-container');
    const iframeInput = document.getElementById('song-iframe');
    const passwordInput = document.getElementById('song-password');
    const iframeError = document.getElementById('iframe-error');
    const passwordError = document.getElementById('password-error');

    // Default songs that persist when hosting
    const defaultSongs = [
        // Add your favorite songs here by pasting Spotify embed iframes
        // Example:
        // {
        //     iframe: '<iframe style="border-radius:12px" src="https://open.spotify.com/embed/track/4iV5W9uYEdYUVa79Axb7Rh?utm_source=generator" width="100%" height="152" frameBorder="0" allowfullscreen="" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>',
        //     id: Date.now()
        // }
    ];

    // Load songs from multiple sources
    function loadPlaylist() {
        try {
            // Try to load from localStorage first
            const localSongs = JSON.parse(localStorage.getItem('playlist-songs') || '[]');

            // Combine default songs with local songs, avoiding duplicates
            const allSongs = [...defaultSongs];

            // Add local songs that aren't already in defaults
            localSongs.forEach(localSong => {
                const exists = allSongs.some(song => song.iframe === localSong.iframe);
                if (!exists) {
                    allSongs.push(localSong);
                }
            });

            renderPlaylist(allSongs);
        } catch (error) {
            console.warn('Error loading playlist, using default songs:', error);
            renderPlaylist(defaultSongs);
        }
    }

    // Save songs to localStorage and sync with defaults
    function savePlaylist(songs) {
        try {
            // Filter out default songs to only save user-added ones
            const userSongs = songs.filter(song => {
                return !defaultSongs.some(defaultSong => defaultSong.iframe === song.iframe);
            });

            localStorage.setItem('playlist-songs', JSON.stringify(userSongs));
        } catch (error) {
            console.warn('Error saving playlist:', error);
        }
    }

    // Get current playlist (combination of default + user songs)
    function getCurrentPlaylist() {
        try {
            const localSongs = JSON.parse(localStorage.getItem('playlist-songs') || '[]');
            const allSongs = [...defaultSongs];

            localSongs.forEach(localSong => {
                const exists = allSongs.some(song => song.iframe === localSong.iframe);
                if (!exists) {
                    allSongs.push(localSong);
                }
            });

            return allSongs;
        } catch (error) {
            return defaultSongs;
        }
    }

    // Render playlist
    function renderPlaylist(songs) {
        if (songs.length === 0) {
            playlistContainer.innerHTML = '<p class="empty-playlist">No songs added yet. Click "Add Song" to get started!</p>';
            return;
        }

        playlistContainer.innerHTML = songs.map((song, index) => `
            <div class="song-embed" data-index="${index}">
                ${song.iframe}
                <div class="song-controls">
                    <button class="remove-song-btn" onclick="removeSong(${index})">🗑️ Remove</button>
                </div>
            </div>
        `).join('');
    }

    // Show modal
    function showModal() {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    // Hide modal
    function hideModal() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        addSongForm.reset();
        clearError(iframeError);
        clearError(passwordError);
    }

    // Validate iframe
    function validateIframe(iframe) {
        const iframeRegex = /<iframe[^>]*src\s*=\s*["']https:\/\/open\.spotify\.com\/embed\/[^"']*["'][^>]*><\/iframe>/i;
        return iframeRegex.test(iframe.trim());
    }

    // Add song
    function addSong(iframe) {
        const currentSongs = getCurrentPlaylist();
        const newSong = { iframe: iframe.trim(), id: Date.now() };

        // Check if song already exists
        const exists = currentSongs.some(song => song.iframe === newSong.iframe);
        if (exists) {
            alert('This song is already in your playlist!');
            return;
        }

        currentSongs.push(newSong);
        savePlaylist(currentSongs);
        renderPlaylist(currentSongs);
    }

    // Remove song (global function for onclick)
    window.removeSong = function(index) {
        if (confirm('Are you sure you want to remove this song?')) {
            const currentSongs = getCurrentPlaylist();
            const songToRemove = currentSongs[index];

            // Check if it's a default song (can't be removed)
            const isDefaultSong = defaultSongs.some(defaultSong =>
                defaultSong.iframe === songToRemove.iframe
            );

            if (isDefaultSong) {
                alert('Default songs cannot be removed from the playlist.');
                return;
            }

            currentSongs.splice(index, 1);
            savePlaylist(currentSongs);
            renderPlaylist(currentSongs);
        }
    };

    // Event listeners
    addSongBtn.addEventListener('click', showModal);
    closeModal.addEventListener('click', hideModal);
    cancelBtn.addEventListener('click', hideModal);

    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            hideModal();
        }
    });

    // Form submission
    addSongForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const iframe = iframeInput.value.trim();
        const password = passwordInput.value.trim();
        let isValid = true;

        clearError(iframeError);
        clearError(passwordError);

        // Validate iframe
        if (!iframe) {
            showError(iframeError, 'Spotify embed code is required');
            isValid = false;
        } else if (!validateIframe(iframe)) {
            showError(iframeError, 'Please enter a valid Spotify iframe embed code');
            isValid = false;
        }

        // Validate password
        if (!password) {
            showError(passwordError, 'Password is required');
            isValid = false;
        } else if (password !== PLAYLIST_PASSWORD) {
            showError(passwordError, 'Incorrect password');
            isValid = false;
        }

        if (isValid) {
            addSong(iframe);
            hideModal();
            // Show success message
            const successMsg = document.createElement('div');
            successMsg.textContent = '✨ Song added successfully!';
            successMsg.style.cssText = `
                position: fixed; top: 20px; right: 20px;
                background: var(--accent-color); color: white;
                padding: 1rem 2rem; border: 2px solid var(--accent-color);
                box-shadow: 0 0 20px var(--accent-color); z-index: 1001;
                font-family: 'Orbitron', monospace; font-weight: 700;
            `;
            document.body.appendChild(successMsg);
            setTimeout(() => successMsg.remove(), 3000);
        }
    });

    // Load playlist on page load
    loadPlaylist();

    // Image Modal functionality
    const imageModal = document.getElementById('image-modal');
    const modalImage = document.getElementById('modal-image');
    const closeImageModal = document.querySelector('.close-image-modal');

    // Open image modal function (global for onclick)
    window.openImageModal = function(imgElement) {
        imageModal.style.display = 'block';
        modalImage.src = imgElement.src;
        modalImage.alt = imgElement.alt;
        document.body.style.overflow = 'hidden';
    };

    // Close image modal
    function closeImageModalFunction() {
        imageModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // Event listeners for image modal
    closeImageModal.addEventListener('click', closeImageModalFunction);

    // Close modal when clicking outside the image
    imageModal.addEventListener('click', function(event) {
        if (event.target === imageModal) {
            closeImageModalFunction();
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && imageModal.style.display === 'block') {
            closeImageModalFunction();
        }
    });

    // Hobby Modal functionality
    const hobbyModal = document.getElementById('hobby-modal');
    const hobbyModalTitle = document.getElementById('hobby-modal-title');
    const hobbyModalImage = document.getElementById('hobby-modal-image');
    const hobbyModalDescription = document.getElementById('hobby-modal-description');
    const closeHobbyModal = document.querySelector('.close-hobby-modal');

    // Hobby data with enhanced details
    const hobbies = {
        fitness: {
            title: 'Fitness & Wellness',
            icon: '💪',
            image: 'images/fitness.jpg',
            description: "I'm passionate about staying fit and healthy through regular gym workouts. I enjoy strength training, cardio exercises, and maintaining a consistent fitness routine that keeps me energized and motivated throughout the day.",
            highlights: [
                'Strength Training',
                'Cardio Workouts',
                'Healthy Lifestyle',
                'Personal Growth'
            ]
        },
        movies: {
            title: 'Cinema & Storytelling',
            icon: '🎬',
            image: 'images/movies.jpg',
            description: "I love exploring different genres of films, from thrilling action movies to thought-provoking dramas and captivating sci-fi adventures. There's nothing quite like getting immersed in a great story and experiencing the artistry of cinematography and storytelling.",
            highlights: [
                'Action & Adventure',
                'Drama & Character Study',
                'Sci-Fi & Fantasy',
                'Cinematography Art'
            ]
        }
    };

    // Open hobby modal function (global for onclick)
    window.openHobbyModal = function(hobbyKey) {
        const hobby = hobbies[hobbyKey];
        if (hobby) {
            // Add icon to title
            hobbyModalTitle.innerHTML = `${hobby.icon} ${hobby.title}`;
            hobbyModalImage.src = hobby.image;
            hobbyModalImage.alt = hobby.title;

            // Enhanced description with highlights
            const highlightsHtml = hobby.highlights.map(highlight =>
                `<span class="highlight-tag">${highlight}</span>`
            ).join('');

            hobbyModalDescription.innerHTML = `
                <div class="hobby-description-text">${hobby.description}</div>
                <div class="hobby-highlights">
                    <div class="highlights-label">Key Interests:</div>
                    <div class="highlights-container">${highlightsHtml}</div>
                </div>
            `;

            hobbyModal.style.display = 'block';
            document.body.style.overflow = 'hidden';

            // Add entrance animation
            const modalContent = hobbyModal.querySelector('.modal-content');
            modalContent.style.animation = 'modalSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        }
    };

    // Close hobby modal
    function closeHobbyModalFunction() {
        hobbyModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // Event listeners for hobby modal
    closeHobbyModal.addEventListener('click', closeHobbyModalFunction);

    // Close modal when clicking outside
    hobbyModal.addEventListener('click', function(event) {
        if (event.target === hobbyModal) {
            closeHobbyModalFunction();
        }
    });

    // Close hobby modal with Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && hobbyModal.style.display === 'block') {
            closeHobbyModalFunction();
        }
    });
});