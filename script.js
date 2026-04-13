document.addEventListener('DOMContentLoaded', async () => {
    const lockScreen = document.getElementById('lockScreen');
    const mainContainer = document.getElementById('mainContainer');
    const passwordInput = document.getElementById('passwordInput');
    const unlockBtn = document.getElementById('unlockBtn');
    const cancelUnlockBtn = document.getElementById('cancelUnlockBtn');
    const lockError = document.getElementById('lockError');
    const editModeBtn = document.getElementById('editModeBtn');
    const datePicker = document.getElementById('datePicker');
    const textareas = document.querySelectorAll('textarea');
    const fileInputs = document.querySelectorAll('input[type="file"]');
    const saveIndicator = document.getElementById('saveIndicator');

    const LOGIN_PASSWORD = "jigar";
    const EDIT_PASSWORD = "jigar";

    let isEditMode = false;

    // --- Login Logic ---
    const loginScreen = document.getElementById('loginScreen');
    const loginPasswordInput = document.getElementById('loginPasswordInput');
    const loginBtn = document.getElementById('loginBtn');
    const loginError = document.getElementById('loginError');

    function checkLogin() {
        if (!loginPasswordInput) return;
        if (loginPasswordInput.value === LOGIN_PASSWORD) {
            sessionStorage.setItem('isLoggedIn', 'true');
            if (loginScreen) loginScreen.style.display = 'none';
            if (mainContainer) mainContainer.style.display = 'flex';
        } else {
            loginError.classList.add('show');
            setTimeout(() => loginError.classList.remove('show'), 2000);
            loginPasswordInput.value = '';
        }
    }

    if (sessionStorage.getItem('isLoggedIn') === 'true') {
        if (loginScreen) loginScreen.style.display = 'none';
        if (mainContainer) mainContainer.style.display = 'flex';
    } else {
        if (mainContainer) mainContainer.style.display = 'none';
        if (loginScreen) loginScreen.style.display = 'flex';
        if (loginBtn) loginBtn.addEventListener('click', checkLogin);
        if (loginPasswordInput) {
            loginPasswordInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') checkLogin();
            });
        }
    }

    // --- Edit Mode Logic ---
    function applyEditModeState() {
        if (isEditMode) {
            document.body.classList.add('edit-mode');
            textareas.forEach(ta => ta.readOnly = false);
            if (editModeBtn) {
                editModeBtn.innerHTML = '🔓 Editing';
                editModeBtn.classList.add('unlocked');
            }
        } else {
            document.body.classList.remove('edit-mode');
            textareas.forEach(ta => ta.readOnly = true);
            if (editModeBtn) {
                editModeBtn.innerHTML = '🔒 View Only';
                editModeBtn.classList.remove('unlocked');
            }
        }
    }

    function checkPassword() {
        if (!passwordInput) return;
        if (passwordInput.value === EDIT_PASSWORD) {
            sessionStorage.setItem('isUnlocked', 'true');
            isEditMode = true;
            if (lockScreen) lockScreen.style.display = 'none';
            applyEditModeState();
            passwordInput.value = '';
        } else {
            lockError.classList.add('show');
            setTimeout(() => lockError.classList.remove('show'), 2000);
            passwordInput.value = '';
        }
    }

    // Initialize Edit Mode State
    if (sessionStorage.getItem('isUnlocked') === 'true') {
        isEditMode = true;
    }
    applyEditModeState();

    if (editModeBtn) {
        editModeBtn.addEventListener('click', () => {
            if (isEditMode) {
                // Toggle back to view only mode
                sessionStorage.removeItem('isUnlocked');
                isEditMode = false;
                applyEditModeState();
            } else {
                // Show modal to prompt
                lockScreen.style.display = 'flex';
                setTimeout(() => passwordInput.focus(), 100);
            }
        });
    }

    if (cancelUnlockBtn) {
        cancelUnlockBtn.addEventListener('click', () => {
            lockScreen.style.display = 'none';
            passwordInput.value = '';
        });
    }

    if (unlockBtn) unlockBtn.addEventListener('click', checkPassword);
    if (passwordInput) {
        passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') checkPassword();
        });
    }

    // ----------------------------------------------------
    // Awesome Background Canvas Animation
    // ----------------------------------------------------
    function initBackgroundAnimation() {
        const canvas = document.getElementById('bg-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let width, height, particles;

        function resize() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        }

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 0.4;
                this.vy = (Math.random() - 0.5) * 0.4;
                this.size = Math.random() * 2.5 + 0.5;
                const colors = ['rgba(139, 92, 246,', 'rgba(96, 165, 250,', 'rgba(192, 132, 252,'];
                this.baseColor = colors[Math.floor(Math.random() * colors.length)];
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                if (this.x < 0 || this.x > width) this.vx *= -1;
                if (this.y < 0 || this.y > height) this.vy *= -1;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = this.baseColor + ' 0.6)';
                ctx.fill();
            }
        }

        function init() {
            resize();
            particles = [];
            const count = Math.min(window.innerWidth / 15, 100);
            for (let i = 0; i < count; i++) {
                particles.push(new Particle());
            }
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();

                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 150) {
                        ctx.beginPath();
                        ctx.strokeStyle = particles[i].baseColor + ` ${1 - dist / 150})`;
                        ctx.lineWidth = 0.5;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animate);
        }

        window.addEventListener('resize', init);
        init();
        animate();
    }

    // Kick off background animation
    initBackgroundAnimation();

    // ----------------------------------------------------
    // IndexedDB Setup for Handling Large Files (PDF/Images)
    // ----------------------------------------------------
    const DB_NAME = 'LectureTrackerDB';
    const DB_VERSION = 1;
    const STORE_NAME = 'lectures';
    let db;

    const initDB = () => new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = (e) => {
            db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        };
        request.onsuccess = (e) => {
            db = e.target.result;
            resolve(db);
        };
        request.onerror = (e) => reject(e.target.error);
    });

    const saveToDB = (key, data) => new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        store.put(data, key);
        transaction.oncomplete = () => resolve();
        transaction.onerror = (e) => reject(e.target.error);
    });

    const getFromDB = (key) => new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(key);
        request.onsuccess = () => resolve(request.result);
        request.onerror = (e) => reject(e.target.error);
    });

    const deleteFromDB = (key) => new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        store.delete(key);
        transaction.oncomplete = () => resolve();
        transaction.onerror = (e) => reject(e.target.error);
    });

    try {
        await initDB();
    } catch (e) {
        console.error("Database initialization failed", e);
    }

    // ----------------------------------------------------
    // Application Logic & Dynamic Timetable Feature
    // ----------------------------------------------------

    function updateScheduleUI(dateString) {
        const [y, m, d] = dateString.split('-');
        const selectedDateObj = new Date(y, m - 1, d);
        const dayOfWeek = selectedDateObj.getDay(); // 0 = Sunday, 1 = Monday, ...

        // Full Names based on provided Timetable mapping
        const schedule = {
            1: ['Library', 'Intro to Statistics', 'Advanced Digital Literacy', 'Advanced Digital Literacy', 'Database Management', 'Emotional Intelligence'],
            2: ['Object Oriented Programming', 'Advanced Web Design', 'Database Management', 'Object Oriented Programming', 'Advanced Web Design', 'Library'],
            3: ['Intro to Statistics', 'Advanced Web Design', 'Advanced Digital Literacy', 'Advanced Digital Literacy', 'OOP - Lab', 'OOP - Lab'],
            4: ['Intro to Statistics', 'Emotional Intelligence', 'Database Management', 'Communication Skills - II', 'Database - Lab', 'Database - Lab'],
            5: ['Object Oriented Programming', 'Intro to Statistics', 'Communication Skills - II', 'Library', 'AWD - Lab', 'AWD - Lab']
        };

        // Fallback for weekends
        const dailySchedule = schedule[dayOfWeek] || [
            "Self Study 1", "Self Study 2", "Self Study 3", "Self Study 4", "Self Study 5", "Self Study 6"
        ];

        // Apply names to cards dynamically
        const cards = document.querySelectorAll('.lecture-card');
        cards.forEach((card, index) => {
            const h2 = card.querySelector('h2');
            if (h2 && dailySchedule[index]) {
                h2.textContent = dailySchedule[index];
            }
        });
    }

    let currentDateData = {};

    let defaultDateObj = new Date();
    // If today is a weekend, default to Friday
    if (defaultDateObj.getDay() === 0) defaultDateObj.setDate(defaultDateObj.getDate() - 2);
    else if (defaultDateObj.getDay() === 6) defaultDateObj.setDate(defaultDateObj.getDate() - 1);

    const year = defaultDateObj.getFullYear();
    const month = String(defaultDateObj.getMonth() + 1).padStart(2, '0');
    const day = String(defaultDateObj.getDate()).padStart(2, '0');
    datePicker.value = `${year}-${month}-${day}`;

    // Initially setup UI and load
    updateScheduleUI(datePicker.value);
    await loadData(datePicker.value);

    datePicker.addEventListener('change', async (e) => {
        const selectedDate = e.target.value;
        if (selectedDate) {
            const [y, m, d] = selectedDate.split('-');
            const dateObj = new Date(y, m - 1, d);
            const dayOfWeek = dateObj.getDay();

            // Prevent weekends from being selected
            if (dayOfWeek === 0 || dayOfWeek === 6) {
                alert("Saturdays and Sundays are off! Please select a weekday.");

                // Revert to a valid default date (today or last friday)
                let fallbackObj = new Date();
                if (fallbackObj.getDay() === 0) fallbackObj.setDate(fallbackObj.getDate() - 2);
                else if (fallbackObj.getDay() === 6) fallbackObj.setDate(fallbackObj.getDate() - 1);

                const fy = fallbackObj.getFullYear();
                const fm = String(fallbackObj.getMonth() + 1).padStart(2, '0');
                const fd = String(fallbackObj.getDate()).padStart(2, '0');

                e.target.value = `${fy}-${fm}-${fd}`;
                e.target.dispatchEvent(new Event('change'));
                return;
            }

            updateScheduleUI(selectedDate);
            await loadData(selectedDate);

            // Re-trigger the enter animation for cards so it feels fresh!
            document.querySelectorAll('.lecture-card').forEach(card => {
                card.style.animation = 'none';
                card.offsetHeight; // trigger reflow
                card.style.animation = null;
            });
        }
    });

    let saveTimeout;

    textareas.forEach(textarea => {
        textarea.addEventListener('input', (e) => {
            const lectId = e.target.id;
            clearTimeout(saveTimeout);

            if (!currentDateData[lectId]) {
                currentDateData[lectId] = { text: '', files: [] };
            }
            currentDateData[lectId].text = e.target.value;

            // wait for the user to stop typing slightly
            saveTimeout = setTimeout(async () => {
                await flushSave(datePicker.value);
            }, 600);
        });
    });

    fileInputs.forEach(input => {
        input.addEventListener('change', async (e) => {
            const lectId = e.target.id.replace('file_', '');
            const files = Array.from(e.target.files);
            if (files.length === 0) return;

            saveIndicator.textContent = "⚙️ Uploading & Saving...";
            saveIndicator.classList.add('show');

            const newAttachments = await Promise.all(files.map(file => {
                return new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = (re) => {
                        resolve({
                            name: file.name,
                            type: file.type,
                            data: re.target.result,
                            id: Date.now().toString() + Math.random().toString(36).substr(2, 5)
                        });
                    };
                    reader.readAsDataURL(file);
                });
            }));

            if (!currentDateData[lectId]) {
                currentDateData[lectId] = { text: document.getElementById(lectId).value, files: [] };
            }
            if (!currentDateData[lectId].files) {
                currentDateData[lectId].files = [];
            }

            currentDateData[lectId].files.push(...newAttachments);
            e.target.value = '';

            await flushSave(datePicker.value);
            renderAttachments(lectId);

            setTimeout(() => {
                saveIndicator.textContent = "✨ All changes saved locally";
            }, 2000);
        });
    });

    document.querySelectorAll('.attachments-list').forEach(list => {
        list.addEventListener('click', async (e) => {
            if (e.target.classList.contains('delete-btn')) {
                const fileId = e.target.dataset.fileId;
                const lectId = e.target.dataset.lectId;

                if (currentDateData[lectId] && currentDateData[lectId].files) {
                    currentDateData[lectId].files = currentDateData[lectId].files.filter(f => f.id !== fileId);
                    await flushSave(datePicker.value);
                    renderAttachments(lectId);
                }
            }
        });
    });

    async function loadData(date) {
        const data = await getFromDB(date);
        currentDateData = data || {};

        for (let i = 1; i <= 6; i++) {
            const lectId = `lect${i}`;
            const textarea = document.getElementById(lectId);

            if (currentDateData[lectId]) {
                textarea.value = currentDateData[lectId].text || '';
            } else {
                textarea.value = '';
            }

            renderAttachments(lectId);
        }
    }

    async function flushSave(date) {
        const dataToSave = {};
        let hasContent = false;

        for (const [lectId, data] of Object.entries(currentDateData)) {
            if ((data.text && data.text.trim() !== '') || (data.files && data.files.length > 0)) {
                dataToSave[lectId] = data;
                hasContent = true;
            }
        }

        if (hasContent) {
            await saveToDB(date, dataToSave);
        } else {
            await deleteFromDB(date);
        }

        triggerSaveIndicator();
    }

    function renderAttachments(lectId) {
        const listDiv = document.getElementById(`attachments_${lectId}`);
        listDiv.innerHTML = '';

        if (currentDateData[lectId] && currentDateData[lectId].files) {
            currentDateData[lectId].files.forEach(file => {
                const item = document.createElement('div');
                item.className = 'attachment-item';

                let icon = '📎';
                if (file.type.startsWith('image/')) icon = '🖼️';
                else if (file.type === 'application/pdf') icon = '📕';

                item.innerHTML = `
                    <a href="${file.data}" download="${file.name}" class="file-link" title="Download ${file.name}">
                        <span class="file-icon">${icon}</span>
                        <span class="file-name">${file.name}</span>
                    </a>
                    <button class="delete-btn" data-file-id="${file.id}" data-lect-id="${lectId}" title="Remove file">×</button>
                `;
                listDiv.appendChild(item);
            });
        }
    }

    function triggerSaveIndicator() {
        saveIndicator.classList.remove('show');
        setTimeout(() => {
            saveIndicator.classList.add('show');
            setTimeout(() => {
                saveIndicator.classList.remove('show');
            }, 2000);
        }, 50);
    }
});
