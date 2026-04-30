document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial Arrival Transition Release
    const arrivalOverlay = document.getElementById('page-arrival-overlay');
    if (arrivalOverlay) {
        // Disperse perfectly leaving the elements exactly where they spawned
        arrivalOverlay.style.opacity = '0';
        
        setTimeout(() => {
            arrivalOverlay.remove();
        }, 1200);   
    }

    // 2. Tab Navigation Interaction
    const tabs = document.querySelectorAll('.nav-tab');
    const floatingTabs = document.querySelectorAll('.portfolio-floating-nav .nav-item');
    const videoSubTabs = document.getElementById('video-sub-tabs');
    
    function updateVideoSubTabs(text) {
        if (videoSubTabs) {
            videoSubTabs.style.display = text.includes('Video') ? 'flex' : 'none';
        }
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            tabs.forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            updateVideoSubTabs(e.target.innerText);
        });
    });

    floatingTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            floatingTabs.forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            updateVideoSubTabs(e.target.innerText);
        });
    });

    // 3. Sub-Tab Selection
    const subTabs = document.querySelectorAll('.sub-tab');
    subTabs.forEach(sub => {
        sub.addEventListener('click', (e) => {
            subTabs.forEach(s => s.classList.remove('active'));
            e.target.classList.add('active');
            // Filtering logic for specific video types would go here
        });
    });
});
