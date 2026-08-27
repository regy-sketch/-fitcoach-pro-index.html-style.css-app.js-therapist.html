// Random Joke Generator Application

class JokeGenerator {
    constructor() {
        this.jokes = [];
        this.currentJoke = null;
        this.jokeCount = 0;
        this.apiBaseUrl = 'https://official-joke-api.appspot.com/jokes';
        
        this.initElements();
        this.loadFromStorage();
        this.setupEventListeners();
    }

    initElements() {
        this.generateBtn = document.getElementById('generateBtn');
        this.jokeContent = document.getElementById('jokeContent');
        this.jokeType = document.getElementById('jokeType');
        this.copyBtn = document.getElementById('copyBtn');
        this.shareBtn = document.getElementById('shareBtn');
        this.historyList = document.getElementById('historyList');
        this.clearHistoryBtn = document.getElementById('clearHistoryBtn');
        this.loading = document.getElementById('loading');
        this.jokeCountDisplay = document.getElementById('jokeCount');
    }

    setupEventListeners() {
        this.generateBtn.addEventListener('click', () => this.generateJoke());
        this.copyBtn.addEventListener('click', () => this.copyJoke());
        this.shareBtn.addEventListener('click', () => this.shareJoke());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
        
        // Allow Enter key to generate joke
        this.jokeType.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.generateJoke();
        });
    }

    async generateJoke() {
        this.generateBtn.disabled = true;
        this.loading.style.display = 'block';
        this.jokeContent.innerHTML = '';

        try {
            const type = this.jokeType.value;
            let url;

            if (type === 'knock-knock') {
                url = `${this.apiBaseUrl}/knock-knock/random`;
            } else if (type === 'programming') {
                url = `${this.apiBaseUrl}/programming/random`;
            } else {
                url = `${this.apiBaseUrl}/random`;
            }

            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            this.currentJoke = data;
            this.jokeCount++;
            this.updateJokeCount();
            this.displayJoke(data);
            this.addToHistory(data);
            this.saveToStorage();

        } catch (error) {
            console.error('Error fetching joke:', error);
            this.showError('Failed to load joke. Please try again!');
        } finally {
            this.generateBtn.disabled = false;
            this.loading.style.display = 'none';
        }
    }

    displayJoke(joke) {
        const jokeDiv = document.createElement('div');
        jokeDiv.className = 'joke-content';

        if (joke.setup && joke.delivery) {
            // Two-part joke
            jokeDiv.innerHTML = `
                <p class="setup">${this.escapeHtml(joke.setup)}</p>
                <p class="delivery">${this.escapeHtml(joke.delivery)}</p>
            `;
        } else if (joke.joke) {
            // Single-part joke
            jokeDiv.innerHTML = `<p>${this.escapeHtml(joke.joke)}</p>`;
        }

        this.jokeContent.innerHTML = jokeDiv.innerHTML;
        this.copyBtn.style.display = 'inline-block';
        this.shareBtn.style.display = 'inline-block';
    }

    addToHistory(joke) {
        const jokeText = joke.setup 
            ? `${joke.setup} ${joke.delivery}` 
            : joke.joke;

        // Add to beginning of array
        this.jokes.unshift({
            text: jokeText,
            type: this.jokeType.value,
            timestamp: new Date().toLocaleTimeString()
        });

        // Keep only last 10 jokes
        if (this.jokes.length > 10) {
            this.jokes.pop();
        }

        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        if (this.jokes.length === 0) {
            this.historyList.innerHTML = '<p class="history-placeholder">Your jokes will appear here</p>';
            this.clearHistoryBtn.style.display = 'none';
            return;
        }

        this.historyList.innerHTML = this.jokes
            .map((joke, index) => `
                <div class="history-item" onclick="jg.displayFromHistory(${index})">
                    <small style="color: #999;">${joke.timestamp} - ${joke.type}</small>
                    <p>${this.truncate(joke.text, 100)}</p>
                </div>
            `).join('');

        this.clearHistoryBtn.style.display = 'block';
    }

    displayFromHistory(index) {
        const joke = this.jokes[index];
        const jokeDiv = document.createElement('div');
        jokeDiv.className = 'joke-content';
        jokeDiv.innerHTML = `<p>${this.escapeHtml(joke.text)}</p>`;
        this.jokeContent.innerHTML = jokeDiv.innerHTML;
        this.currentJoke = { joke: joke.text };
        this.copyBtn.style.display = 'inline-block';
        this.shareBtn.style.display = 'inline-block';
    }

    copyJoke() {
        if (!this.currentJoke) return;

        const jokeText = this.currentJoke.setup 
            ? `${this.currentJoke.setup}\n\n${this.currentJoke.delivery}` 
            : this.currentJoke.joke;

        navigator.clipboard.writeText(jokeText).then(() => {
            this.showNotification('Joke copied to clipboard! 📋');
        }).catch(() => {
            this.showError('Failed to copy joke');
        });
    }

    shareJoke() {
        if (!this.currentJoke) return;

        const jokeText = this.currentJoke.setup 
            ? `${this.currentJoke.setup}\n\n${this.currentJoke.delivery}` 
            : this.currentJoke.joke;

        const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(jokeText + '\n\n😂 Generated by Random Joke Generator')}`;
        
        if (navigator.share) {
            navigator.share({
                title: 'Check out this joke!',
                text: jokeText
            }).catch(err => console.log('Share cancelled'));
        } else {
            window.open(shareUrl, '_blank');
            this.showNotification('Shared via Twitter! 🔗');
        }
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear the history?')) {
            this.jokes = [];
            this.updateHistoryDisplay();
            this.saveToStorage();
            this.showNotification('History cleared!');
        }
    }

    updateJokeCount() {
        this.jokeCountDisplay.textContent = this.jokeCount;
    }

    saveToStorage() {
        const data = {
            jokes: this.jokes,
            jokeCount: this.jokeCount
        };
        localStorage.setItem('jokeGeneratorData', JSON.stringify(data));
    }

    loadFromStorage() {
        const data = localStorage.getItem('jokeGeneratorData');
        if (data) {
            const parsed = JSON.parse(data);
            this.jokes = parsed.jokes || [];
            this.jokeCount = parsed.jokeCount || 0;
            this.updateJokeCount();
            this.updateHistoryDisplay();
        }
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 2000);
    }

    showError(message) {
        const errorNotification = document.createElement('div');
        errorNotification.className = 'notification';
        errorNotification.style.background = '#ff6b6b';
        errorNotification.textContent = message;
        document.body.appendChild(errorNotification);

        setTimeout(() => {
            errorNotification.remove();
        }, 3000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    truncate(text, length) {
        return text.length > length ? text.substring(0, length) + '...' : text;
    }
}

// Initialize on page load
let jg;
document.addEventListener('DOMContentLoaded', () => {
    jg = new JokeGenerator();
});

// Export for external use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = JokeGenerator;
}
