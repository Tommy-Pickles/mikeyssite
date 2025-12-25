// Jingle Bells melody using Web Audio API
function playJingleBells() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // Note frequencies (in Hz)
    const notes = {
        'C4': 261.63,
        'D4': 293.66,
        'E4': 329.63,
        'F4': 349.23,
        'G4': 392.00,
        'A4': 440.00,
        'B4': 493.88,
        'C5': 523.25,
        'D5': 587.33,
        'E5': 659.25,
        'G5': 783.99
    };
    
    // Jingle Bells melody (simplified version)
    const melody = [
        ['E4', 0.3], ['E4', 0.3], ['E4', 0.6],
        ['E4', 0.3], ['E4', 0.3], ['E4', 0.6],
        ['E4', 0.3], ['G4', 0.3], ['C4', 0.3], ['D4', 0.3], ['E4', 0.8],
        ['F4', 0.3], ['F4', 0.3], ['F4', 0.3], ['F4', 0.3], ['F4', 0.3],
        ['E4', 0.3], ['E4', 0.3], ['E4', 0.3], ['E4', 0.3],
        ['D4', 0.3], ['D4', 0.3], ['E4', 0.3], ['D4', 0.6], ['G4', 0.8]
    ];
    
    let currentTime = audioContext.currentTime;
    
    function playNote(frequency, duration, startTime) {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';
        
        // Envelope for smoother sound
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + duration);
    }
    
    melody.forEach(([note, duration]) => {
        if (notes[note]) {
            playNote(notes[note], duration, currentTime);
            currentTime += duration + 0.05; // Small gap between notes
        }
    });
}

// View counter functionality
async function trackView() {
    const counterId = 'mikey-demo-family-memories';
    const viewCountElement = document.getElementById('viewCount');
    
    try {
        // Increment the view count using CountAPI (free service)
        const incrementResponse = await fetch(`https://api.countapi.xyz/hit/${counterId}`, {
            method: 'GET'
        });
        
        if (incrementResponse.ok) {
            const data = await incrementResponse.json();
            if (data.value !== undefined) {
                viewCountElement.textContent = data.value.toLocaleString();
                viewCountElement.style.opacity = '1';
            }
        } else {
            // Fallback: use localStorage if API fails
            let localCount = localStorage.getItem('viewCount') || '0';
            localCount = parseInt(localCount) + 1;
            localStorage.setItem('viewCount', localCount.toString());
            viewCountElement.textContent = localCount.toLocaleString();
            viewCountElement.style.opacity = '1';
        }
    } catch (error) {
        // Fallback: use localStorage if API fails
        let localCount = localStorage.getItem('viewCount') || '0';
        localCount = parseInt(localCount) + 1;
        localStorage.setItem('viewCount', localCount.toString());
        viewCountElement.textContent = localCount.toLocaleString();
        viewCountElement.style.opacity = '1';
    }
}

// Play Jingle Bells when page loads
window.addEventListener('load', function() {
    // Track the view
    trackView();
    
    // Small delay to ensure audio context is ready
    setTimeout(() => {
        playJingleBells();
    }, 500);
});

// Modal functionality for viewing images in full size
document.addEventListener('DOMContentLoaded', function() {
    const imageContainers = document.querySelectorAll('.image-container');
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <span class="close">&times;</span>
        <img class="modal-content" src="" alt="Full size image">
    `;
    document.body.appendChild(modal);

    const modalImg = modal.querySelector('.modal-content');
    const closeBtn = modal.querySelector('.close');

    // Open modal on image click
    imageContainers.forEach(container => {
        container.addEventListener('click', function() {
            const img = this.querySelector('img');
            modal.classList.add('active');
            modalImg.src = img.src;
            document.body.style.overflow = 'hidden';
        });
    });

    // Close modal
    closeBtn.addEventListener('click', function() {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    });

    // Close modal when clicking outside the image
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });

    // Smooth scroll reveal animation
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    imageContainers.forEach((container, index) => {
        container.style.opacity = '0';
        container.style.transform = 'translateY(30px)';
        container.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
        observer.observe(container);
    });
});

