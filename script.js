// Check if browser supports notifications
if (!('Notification' in window)) {
    alert('This browser does not support desktop notifications');
}

// Request notification permission on page load
document.addEventListener('DOMContentLoaded', () => {
    if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
        Notification.requestPermission();
    }
    
    // Initialize the app
    initApp();
});

// Initialize the application
function initApp() {
    // Set up tab navigation
    setupTabs();
    
    // Set up reminder tabs in view section
    setupReminderTabs();
    
    // Set up form submissions
    document.getElementById('medicine-form').addEventListener('submit', addMedicineReminder);
    document.getElementById('test-form').addEventListener('submit', addTestReminder);
    
    // Load saved reminders from localStorage
    loadReminders();
    
    // Set up notification checking (check every minute)
    setInterval(checkReminders, 60000);
    
    // Check immediately on load
    checkReminders();
    
    // Add sound settings to both forms
    addSoundSettings();
    
    // Preload the notification sound
    preloadNotificationSound();
}

// Preload the notification sound
function preloadNotificationSound() {
    const sound = document.getElementById('notification-sound');
    
    // Add event listeners to monitor loading state
    sound.addEventListener('canplaythrough', () => {
        console.log('Notification sound loaded successfully');
    });
    
    sound.addEventListener('error', (e) => {
        console.error('Error loading notification sound:', e);
        alert('There was an issue loading the notification sound. Please check your internet connection.');
    });
    
    // Force the browser to load the audio file
    sound.load();
}

// Add sound settings to the forms
function addSoundSettings() {
    // Get saved sound settings from localStorage
    const soundEnabled = localStorage.getItem('soundEnabled') !== 'false'; // Default to true
    const soundVolume = localStorage.getItem('soundVolume') || 0.7; // Default to 70%
    
    // Create sound settings for medicine form
    const medicineSoundSettings = document.createElement('div');
    medicineSoundSettings.className = 'sound-settings';
    medicineSoundSettings.innerHTML = `
        <h3>Sound Notification Settings</h3>
        <div class="sound-toggle">
            <input type="checkbox" id="medicine-sound-enabled" ${soundEnabled ? 'checked' : ''}>
            <label for="medicine-sound-enabled">Enable sound notification</label>
        </div>
        <div class="volume-control">
            <label for="medicine-sound-volume">Volume:</label>
            <input type="range" id="medicine-sound-volume" min="0" max="1" step="0.1" value="${soundVolume}">
            <button id="medicine-test-sound" class="btn-primary">Test Sound</button>
        </div>
    `;
    
    // Create sound settings for test form
    const testSoundSettings = document.createElement('div');
    testSoundSettings.className = 'sound-settings';
    testSoundSettings.innerHTML = `
        <h3>Sound Notification Settings</h3>
        <div class="sound-toggle">
            <input type="checkbox" id="test-sound-enabled" ${soundEnabled ? 'checked' : ''}>
            <label for="test-sound-enabled">Enable sound notification</label>
        </div>
        <div class="volume-control">
            <label for="test-sound-volume">Volume:</label>
            <input type="range" id="test-sound-volume" min="0" max="1" step="0.1" value="${soundVolume}">
            <button id="test-test-sound" class="btn-primary">Test Sound</button>
        </div>
    `;
    
    // Append sound settings to forms
    document.getElementById('medicine-form').appendChild(medicineSoundSettings);
    document.getElementById('test-form').appendChild(testSoundSettings);
    
    // Add event listeners for sound settings
    document.getElementById('medicine-sound-enabled').addEventListener('change', updateSoundSettings);
    document.getElementById('medicine-sound-volume').addEventListener('change', updateSoundSettings);
    document.getElementById('test-sound-enabled').addEventListener('change', updateSoundSettings);
    document.getElementById('test-sound-volume').addEventListener('change', updateSoundSettings);
    
    // Add event listeners for test sound buttons
    document.getElementById('medicine-test-sound').addEventListener('click', testSound);
    document.getElementById('test-test-sound').addEventListener('click', testSound);
}

// Update sound settings in localStorage
function updateSoundSettings() {
    // Get values from medicine form (both forms are synced)
    const soundEnabled = document.getElementById('medicine-sound-enabled').checked;
    const soundVolume = document.getElementById('medicine-sound-volume').value;
    
    // Save to localStorage
    localStorage.setItem('soundEnabled', soundEnabled);
    localStorage.setItem('soundVolume', soundVolume);
    
    // Sync the other form's settings
    document.getElementById('test-sound-enabled').checked = soundEnabled;
    document.getElementById('test-sound-volume').value = soundVolume;
}

// Test the notification sound
function testSound(e) {
    e.preventDefault();
    
    // Get the notification sound element
    const sound = document.getElementById('notification-sound');
    
    // Set volume based on current setting
    sound.volume = document.getElementById('medicine-sound-volume').value;
    
    // Add error handling for sound playback
    try {
        // Play the sound
        sound.currentTime = 0; // Reset to start
        
        // Create a promise to play the sound
        const playPromise = sound.play();
        
        // Handle the promise
        if (playPromise !== undefined) {
            playPromise.then(_ => {
                // Playback started successfully
                console.log('Sound playing successfully');
            })
            .catch(error => {
                // Auto-play was prevented or there was an error
                console.error('Error playing sound:', error);
                alert('Sound playback failed. Please ensure your browser allows audio playback.');
            });
        }
    } catch (error) {
        console.error('Error with sound playback:', error);
        alert('There was an issue with sound playback. Please check your browser settings.');
    }
}

// Set up main navigation tabs
function setupTabs() {
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-tab');
            
            // Remove active class from all tabs and contents
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            tab.classList.add('active');
            document.getElementById(target).classList.add('active');
        });
    });
}

// Function to activate a specific tab programmatically
function activateTab(tabId) {
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Find the tab with the matching data-tab attribute
    const targetTab = Array.from(tabs).find(tab => tab.getAttribute('data-tab') === tabId);
    
    if (targetTab) {
        // Remove active class from all tabs and contents
        tabs.forEach(t => t.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));
        
        // Add active class to target tab and corresponding content
        targetTab.classList.add('active');
        document.getElementById(tabId).classList.add('active');
    }
}

// Set up reminder tabs in view section
function setupReminderTabs() {
    const reminderTabs = document.querySelectorAll('.reminder-tab');
    const reminderContents = document.querySelectorAll('.reminder-content');
    
    reminderTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-reminder-tab');
            
            // Remove active class from all tabs and contents
            reminderTabs.forEach(t => t.classList.remove('active'));
            reminderContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            tab.classList.add('active');
            document.getElementById(`${target}-list`).classList.add('active');
        });
    });
}

// Add medicine reminder
function addMedicineReminder(e) {
    e.preventDefault();
    
    const medicineName = document.getElementById('medicine-name').value;
    const times = [];
    
    // Check which time slots are selected
    if (document.getElementById('morning').checked) {
        times.push(document.getElementById('morning-time').value);
    }
    
    if (document.getElementById('afternoon').checked) {
        times.push(document.getElementById('afternoon-time').value);
    }
    
    if (document.getElementById('evening').checked) {
        times.push(document.getElementById('evening-time').value);
    }
    
    if (document.getElementById('custom').checked) {
        times.push(document.getElementById('custom-time').value);
    }
    
    if (times.length === 0) {
        alert('Please select at least one time for the reminder');
        return;
    }
    
    // Create reminder object
    const reminder = {
        id: Date.now(), // Unique ID based on timestamp
        name: medicineName,
        times: times,
        type: 'medicine',
        status: {}, // To track taken status for each day
    };
    
    // Save to localStorage
    saveReminder(reminder);
    
    // Reset form
    document.getElementById('medicine-form').reset();
    
    // Show success message
    alert(`Medicine reminder for ${medicineName} has been added!`);
    
    // Refresh the reminders display
    loadReminders();
    
    // Switch to view tab
    activateTab('view');
}

// Add test reminder
function addTestReminder(e) {
    e.preventDefault();
    
    const testName = document.getElementById('test-name').value;
    const testDate = document.getElementById('test-date').value;
    const testTime = document.getElementById('test-time').value;
    
    // Create reminder object
    const reminder = {
        id: Date.now(), // Unique ID based on timestamp
        name: testName,
        date: testDate,
        time: testTime,
        type: 'test',
        recurring: true, // Monthly recurring
    };
    
    // Save to localStorage
    saveReminder(reminder);
    
    // Reset form
    document.getElementById('test-form').reset();
    
    // Show success message
    alert(`Test reminder for ${testName} has been added!`);
    
    // Refresh the reminders display
    loadReminders();
    
    // Switch to view tab
    activateTab('view');
}

// Save reminder to localStorage
function saveReminder(reminder) {
    let reminders = JSON.parse(localStorage.getItem('reminders')) || [];
    reminders.push(reminder);
    localStorage.setItem('reminders', JSON.stringify(reminders));
}

// Load reminders from localStorage and display them
function loadReminders() {
    const reminders = JSON.parse(localStorage.getItem('reminders')) || [];
    
    // Clear current displays
    document.getElementById('medicine-reminders').innerHTML = '';
    document.getElementById('test-reminders').innerHTML = '';
    
    // Filter and display medicine reminders
    const medicineReminders = reminders.filter(reminder => reminder.type === 'medicine');
    const medicineContainer = document.getElementById('medicine-reminders');
    
    if (medicineReminders.length === 0) {
        medicineContainer.innerHTML = '<p>No medicine reminders added yet.</p>';
    } else {
        medicineReminders.forEach(reminder => {
            const today = new Date().toISOString().split('T')[0];
            const isTakenToday = reminder.status && reminder.status[today];
            
            const reminderCard = document.createElement('div');
            reminderCard.className = `reminder-card ${isTakenToday ? 'taken' : ''}`;
            reminderCard.innerHTML = `
                <div class="reminder-info">
                    <h4>${reminder.name}</h4>
                    <p>Times: ${reminder.times.map(time => formatTime(time)).join(', ')}</p>
                </div>
                <div class="reminder-actions">
                    ${!isTakenToday ? `<button class="btn-taken" onclick="markMedicineTaken(${reminder.id})">Mark as Taken</button>` : ''}
                    <button onclick="deleteReminder(${reminder.id})">Delete</button>
                </div>
            `;
            medicineContainer.appendChild(reminderCard);
        });
    }
    
    // Filter and display test reminders
    const testReminders = reminders.filter(reminder => reminder.type === 'test');
    const testContainer = document.getElementById('test-reminders');
    
    if (testReminders.length === 0) {
        testContainer.innerHTML = '<p>No test reminders added yet.</p>';
    } else {
        testReminders.forEach(reminder => {
            const nextDate = getNextTestDate(reminder);
            
            const reminderCard = document.createElement('div');
            reminderCard.className = 'reminder-card';
            reminderCard.innerHTML = `
                <div class="reminder-info">
                    <h4>${reminder.name}</h4>
                    <p>Next Date: ${formatDate(nextDate)}</p>
                    <p>Time: ${formatTime(reminder.time)}</p>
                </div>
                <div class="reminder-actions">
                    <button onclick="deleteReminder(${reminder.id})">Delete</button>
                </div>
            `;
            testContainer.appendChild(reminderCard);
        });
    }
}

// Format time for display (convert 24h to 12h format)
function formatTime(time) {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// Calculate the next test date based on monthly recurrence
function getNextTestDate(reminder) {
    const today = new Date();
    let nextDate = new Date(reminder.date);
    
    // If the date has passed, move to next month
    while (nextDate < today) {
        nextDate.setMonth(nextDate.getMonth() + 1);
    }
    
    return nextDate.toISOString().split('T')[0];
}

// Mark medicine as taken for today
function markMedicineTaken(id) {
    const reminders = JSON.parse(localStorage.getItem('reminders')) || [];
    const today = new Date().toISOString().split('T')[0];
    
    // Find the reminder and update its status
    const updatedReminders = reminders.map(reminder => {
        if (reminder.id === id) {
            if (!reminder.status) {
                reminder.status = {};
            }
            reminder.status[today] = true;
        }
        return reminder;
    });
    
    // Save updated reminders
    localStorage.setItem('reminders', JSON.stringify(updatedReminders));
    
    // Refresh the display
    loadReminders();
}

// Delete a reminder
function deleteReminder(id) {
    if (confirm('Are you sure you want to delete this reminder?')) {
        const reminders = JSON.parse(localStorage.getItem('reminders')) || [];
        const updatedReminders = reminders.filter(reminder => reminder.id !== id);
        localStorage.setItem('reminders', JSON.stringify(updatedReminders));
        loadReminders();
    }
}

// Play notification sound
function playNotificationSound() {
    // Check if sound is enabled
    const soundEnabled = localStorage.getItem('soundEnabled') !== 'false';
    if (!soundEnabled) return;
    
    // Get the notification sound element
    const sound = document.getElementById('notification-sound');
    
    // Set volume based on saved setting
    const soundVolume = localStorage.getItem('soundVolume') || 0.7;
    sound.volume = soundVolume;
    
    // Add error handling for sound playback
    try {
        // Play the sound
        sound.currentTime = 0; // Reset to start
        
        // Create a promise to play the sound
        const playPromise = sound.play();
        
        // Handle the promise
        if (playPromise !== undefined) {
            playPromise.then(_ => {
                // Playback started successfully
                console.log('Reminder sound playing successfully');
            })
            .catch(error => {
                // Auto-play was prevented or there was an error
                console.error('Error playing reminder sound:', error);
                // Don't show alert during automatic notifications to avoid disrupting the user
            });
        }
    } catch (error) {
        console.error('Error with reminder sound playback:', error);
    }
}

// Check for reminders that need notifications
function checkReminders() {
    if (Notification.permission !== 'granted') {
        return;
    }
    
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTime = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
    const today = now.toISOString().split('T')[0];
    
    const reminders = JSON.parse(localStorage.getItem('reminders')) || [];
    
    // Check medicine reminders
    reminders.filter(reminder => reminder.type === 'medicine').forEach(reminder => {
        // Check if the current time matches any of the reminder times
        reminder.times.forEach(time => {
            const [reminderHour, reminderMinute] = time.split(':');
            
            // Check if the time matches (within the same minute)
            if (parseInt(reminderHour) === currentHour && parseInt(reminderMinute) === currentMinute) {
                // Check if already taken today
                const isTakenToday = reminder.status && reminder.status[today];
                
                if (!isTakenToday) {
                    // Play notification sound
                    playNotificationSound();
                    
                    // Show notification
                    const notification = new Notification('Medicine Reminder', {
                        body: `Time to take ${reminder.name}`,
                        icon: 'https://cdn-icons-png.flaticon.com/512/3004/3004458.png'
                    });
                    
                    // Close notification after 10 seconds
                    setTimeout(() => notification.close(), 10000);
                    
                    // Add click event to notification
                    notification.onclick = function() {
                        window.focus();
                        activateTab('view');
                        this.close();
                    };
                }
            }
        });
    });
    
    // Check test reminders
    reminders.filter(reminder => reminder.type === 'test').forEach(reminder => {
        const nextTestDate = getNextTestDate(reminder);
        
        // Check if today is the test day
        if (nextTestDate === today) {
            const [reminderHour, reminderMinute] = reminder.time.split(':');
            
            // Check if the current time matches the reminder time
            if (parseInt(reminderHour) === currentHour && parseInt(reminderMinute) === currentMinute) {
                // Play notification sound
                playNotificationSound();
                
                // Show notification
                const notification = new Notification('Test Reminder', {
                    body: `Time for your ${reminder.name}`,
                    icon: 'https://cdn-icons-png.flaticon.com/512/2785/2785544.png'
                });
                
                // Close notification after 10 seconds
                setTimeout(() => notification.close(), 10000);
                
                // Add click event to notification
                notification.onclick = function() {
                    window.focus();
                    activateTab('view');
                    this.close();
                };
            }
        }
    });
}